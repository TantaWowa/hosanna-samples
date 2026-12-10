import assert from 'node:assert/strict';
import { execFile as execFileCallback } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import {
    chmod,
    mkdtemp,
    mkdir,
    readFile,
    rm,
    symlink,
    writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { promisify } from 'node:util';

import { validateCatalog } from './validate-catalog.mjs';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const actualSkillsRoot = path.resolve(scriptDirectory, '..', '..');
const actualStandardsRoot = path.join(
    actualSkillsRoot,
    'hosanna-ui-standards',
);

function findRepositoryRoot(startPath) {
    let candidate = path.resolve(startPath);
    while (true) {
        if (existsSync(path.join(candidate, '.git'))) {
            return candidate;
        }
        const parent = path.dirname(candidate);
        if (parent === candidate) {
            throw new Error(`Could not find repository root above ${startPath}`);
        }
        candidate = parent;
    }
}

const actualRepositoryRoot = findRepositoryRoot(scriptDirectory);
const execFile = promisify(execFileCallback);
const appExtensionPackMarker =
    '<!-- hosanna-rule-pack: app-extension -->';

function validRule(id = 'ARC-001') {
    return `# Rules

## ${id} — Choose The Supported Primitive

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** architecture, ownership
- **Applies when:** A Hosanna UI mechanism is selected.

**Rule**

Use the supported primitive.

**Rationale**

One owner keeps behavior coherent.

**Allowed exceptions**

None.

**Violation examples**

- Creating a duplicate primitive.

**Correct approach**

Use the public contract.

**Judge evidence**

Show the selected owner and public seam.
`;
}

function validIndex() {
    return `# Rule index

| Rule IDs | Tags | Reference |
|---|---|---|
| \`ARC-*\` | architecture | [rules-core.md](rules-core.md) |
`;
}

async function write(targetPath, content) {
    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, content, 'utf8');
}

async function linkDirectory(targetPath, linkPath) {
    await symlink(
        targetPath,
        linkPath,
        process.platform === 'win32' ? 'junction' : 'dir',
    );
}

async function replaceInFile(targetPath, before, after) {
    const current = await readFile(targetPath, 'utf8');
    assert.ok(current.includes(before), `Fixture does not include "${before}"`);
    await writeFile(targetPath, current.replace(before, after), 'utf8');
}

async function createFixture(t) {
    const root = await mkdtemp(path.join(tmpdir(), 'hosanna-catalog-'));
    t.after(async () => {
        await rm(root, { force: true, recursive: true });
    });
    const standardsRoot = path.join(root, 'skills', 'hosanna-ui-standards');
    const referencesRoot = path.join(standardsRoot, 'references');
    await write(
        path.join(standardsRoot, 'SKILL.md'),
        `---
name: hosanna-ui-standards
description: Test standards.
---

# Standards

Read the [rule index](references/rule-index.md) and
[workflow contract](references/workflow-contract.md).
`,
    );
    await write(path.join(referencesRoot, 'rule-index.md'), validIndex());
    await write(path.join(referencesRoot, 'rules-core.md'), validRule());
    await write(
        path.join(referencesRoot, 'workflow-contract.md'),
        '# Workflow\n\nApply `ARC-001`; a wildcard such as `SCOPE-*` is routing, not a citation.\n',
    );
    return {
        root,
        candidateRoot: root,
        standardsRoot,
        referencesRoot,
        rolesRoot: path.join(root, 'skills'),
    };
}

function errorCodes(result) {
    return result.errors.map((error) => error.code);
}

async function validateWhileUnreadable(filePath, options) {
    await chmod(filePath, 0o000);
    try {
        return await validateCatalog(options);
    } finally {
        await chmod(filePath, 0o600);
    }
}

function assertSingleUnreadableIssue(result, filePath) {
    const unreadableErrors = result.errors.filter(
        (error) =>
            error.code === 'MARKDOWN_TREE_UNREADABLE' &&
            error.file === path.resolve(filePath),
    );
    assert.equal(unreadableErrors.length, 1);
}

test('selected live catalog, roles, and optional consumer files pass', async () => {
    const options = {
        standardsRoot: actualStandardsRoot,
        rolesRoot: actualSkillsRoot,
    };
    const profilePath = path.join(
        actualRepositoryRoot,
        '.agents',
        'hosanna-app-profile.md',
    );
    const policyPath = path.join(
        actualRepositoryRoot,
        '.tawi',
        'policy.yaml',
    );
    if (existsSync(profilePath)) {
        options.profilePath = profilePath;
    }
    if (existsSync(policyPath)) {
        options.policyPath = policyPath;
    }

    const result = await validateCatalog(options);
    assert.deepEqual(result.errors, []);
    assert.ok(result.stats.rules > 0);
    assert.ok(result.stats.packs > 0);
});

test('candidate roots allow symlinked ancestors above the repository boundary', async (t) => {
    const fixture = await createFixture(t);
    const aliasRoot = await mkdtemp(
        path.join(tmpdir(), 'hosanna-candidate-alias-'),
    );
    t.after(async () => {
        await rm(aliasRoot, { force: true, recursive: true });
    });
    const linkedParent = path.join(aliasRoot, 'shared-parent');
    await linkDirectory(path.dirname(fixture.root), linkedParent);
    const aliasedCandidateRoot = path.join(
        linkedParent,
        path.basename(fixture.root),
    );

    const result = await validateCatalog({
        candidateRoot: fixture.root,
        standardsRoot: path.join(
            aliasedCandidateRoot,
            'skills',
            'hosanna-ui-standards',
        ),
        rolesRoot: path.join(aliasedCandidateRoot, 'skills'),
    });
    assert.deepEqual(result.errors, []);
});

test('policy and roles paths may use different aliases above the candidate boundary', async (t) => {
    for (const policyUsesAlias of [true, false]) {
        await t.test(
            policyUsesAlias ? 'policy path uses alias' : 'roles root uses alias',
            async (subtest) => {
                const fixture = await createPolicyFixture(subtest);
                const aliasRoot = await mkdtemp(
                    path.join(tmpdir(), 'hosanna-policy-alias-'),
                );
                subtest.after(async () => {
                    await rm(aliasRoot, { force: true, recursive: true });
                });
                const linkedParent = path.join(aliasRoot, 'shared-parent');
                await linkDirectory(path.dirname(fixture.root), linkedParent);
                const aliasedCandidateRoot = path.join(
                    linkedParent,
                    path.basename(fixture.root),
                );

                const result = await validateCatalog({
                    candidateRoot: fixture.root,
                    standardsRoot: fixture.standardsRoot,
                    policyPath: policyUsesAlias
                        ? path.join(aliasedCandidateRoot, '.tawi', 'policy.yaml')
                        : fixture.policyPath,
                    rolesRoot: policyUsesAlias
                        ? fixture.rolesRoot
                        : path.join(aliasedCandidateRoot, 'skills'),
                });
                assert.deepEqual(result.errors, []);
            },
        );
    }
});

test('one trusted candidate root rejects mixed repository authorities', async (t) => {
    const candidate = await createFixture(t);
    const otherCandidate = await createFixture(t);

    const result = await validateCatalog({
        ...candidate,
        rolesRoot: otherCandidate.rolesRoot,
    });
    assert.ok(errorCodes(result).includes('ROLES_ROOT_ESCAPE'));
});

test('candidate-local symlinks cannot hide behind nested repository markers', async (t) => {
    const fixture = await createFixture(t);
    const externalParent = await mkdtemp(
        path.join(tmpdir(), 'hosanna-nested-repository-'),
    );
    t.after(async () => {
        await rm(externalParent, { force: true, recursive: true });
    });
    const externalRepository = path.join(externalParent, 'external-repo');
    await write(path.join(externalRepository, '.git'), 'gitdir: external\n');
    await write(
        path.join(externalRepository, 'skills', 'role', 'SKILL.md'),
        '# External role\n',
    );
    const linkedParent = path.join(fixture.root, 'linked-parent');
    await linkDirectory(externalParent, linkedParent);

    const result = await validateCatalog({
        ...fixture,
        rolesRoot: path.join(linkedParent, 'external-repo', 'skills'),
    });
    assert.ok(errorCodes(result).includes('ROLES_ROOT_SYMLINK'));
});

test('candidate-local multi-level symlinks fail without repository markers', async (t) => {
    const fixture = await createFixture(t);
    const externalParent = await mkdtemp(
        path.join(tmpdir(), 'hosanna-no-repository-'),
    );
    t.after(async () => {
        await rm(externalParent, { force: true, recursive: true });
    });
    await write(
        path.join(externalParent, 'one', 'two', 'skills', 'role', 'SKILL.md'),
        '# External role\n',
    );
    const linkedParent = path.join(fixture.root, 'linked-parent');
    await linkDirectory(externalParent, linkedParent);

    const result = await validateCatalog({
        ...fixture,
        rolesRoot: path.join(linkedParent, 'one', 'two', 'skills'),
    });
    assert.ok(errorCodes(result).includes('ROLES_ROOT_SYMLINK'));
});

test('candidate-local loop-back aliases cannot hide above a matching root', async (t) => {
    const fixture = await createFixture(t);
    const linkedParent = path.join(fixture.root, 'linked-parent');
    await linkDirectory(path.dirname(fixture.root), linkedParent);

    const result = await validateCatalog({
        ...fixture,
        rolesRoot: path.join(
            linkedParent,
            path.basename(fixture.root),
            'skills',
        ),
    });
    assert.ok(errorCodes(result).includes('ROLES_ROOT_SYMLINK'));
});

test('CLI executes through a symlinked maintenance-skill path', async (t) => {
    const root = await mkdtemp(path.join(tmpdir(), 'hosanna-validator-link-'));
    t.after(async () => {
        await rm(root, { force: true, recursive: true });
    });
    const linkedSkill = path.join(root, 'maintain-hosanna-ui-standards');
    await linkDirectory(path.resolve(scriptDirectory, '..'), linkedSkill);
    const linkedScript = path.join(
        linkedSkill,
        'scripts',
        'validate-catalog.mjs',
    );

    const help = await execFile(process.execPath, [linkedScript, '--help']);
    assert.match(help.stdout, /Usage:/);

    const validationArguments = [
        linkedScript,
        '--standards-root',
        actualStandardsRoot,
        '--roles-root',
        actualSkillsRoot,
    ];
    const profilePath = path.join(
        actualRepositoryRoot,
        '.agents',
        'hosanna-app-profile.md',
    );
    const policyPath = path.join(
        actualRepositoryRoot,
        '.tawi',
        'policy.yaml',
    );
    if (existsSync(profilePath)) {
        validationArguments.push('--profile', profilePath);
    }
    if (existsSync(policyPath)) {
        validationArguments.push('--policy', policyPath);
    }

    const validation = await execFile(process.execPath, validationArguments);
    assert.match(
        validation.stdout,
        /Catalog validation passed: \d+ rules across \d+ packs\./,
    );
});

test('CLI accepts an explicit candidate root for a no-git consumer', async (t) => {
    const fixture = await createFixture(t);
    const validation = await execFile(process.execPath, [
        path.join(scriptDirectory, 'validate-catalog.mjs'),
        '--candidate-root',
        fixture.root,
        '--standards-root',
        fixture.standardsRoot,
        '--roles-root',
        fixture.rolesRoot,
    ]);
    assert.match(
        validation.stdout,
        /Catalog validation passed: 1 rules across 1 packs\./,
    );
});

test('duplicate IDs fail with both rule locations', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-second.md'),
        validRule('ARC-001'),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            '| `ARC-*` | architecture | [rules-second.md](rules-second.md) |',
        ].join('\n'),
    );
    const result = await validateCatalog(fixture);
    const duplicateErrors = result.errors.filter(
        (error) => error.code === 'RULE_ID_DUPLICATE',
    );
    assert.equal(duplicateErrors.length, 2);
    assert.match(duplicateErrors[0].message, /rules-(?:core|second)\.md/);
    assert.match(duplicateErrors[1].message, /rules-(?:core|second)\.md/);
});

test('malformed rule heading fails', async (t) => {
    const fixture = await createFixture(t);
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rules-core.md'),
        '## ARC-001 — Choose The Supported Primitive',
        '## ARC-1 - Choose The Supported Primitive',
    );
    const result = await validateCatalog(fixture);
    assert.ok(errorCodes(result).includes('RULE_HEADING_INVALID'));
});

test('CRLF rule packs are accepted', async (t) => {
    const fixture = await createFixture(t);
    const rulePath = path.join(fixture.referencesRoot, 'rules-core.md');
    const crlf = (await readFile(rulePath, 'utf8')).replaceAll('\n', '\r\n');
    await write(rulePath, crlf);
    const result = await validateCatalog(fixture);
    assert.deepEqual(result.errors, []);
});

test('fenced examples cannot duplicate or satisfy live rule schema', async (t) => {
    await t.test('fenced rule heading does not duplicate a live rule', async (subtest) => {
        const fixture = await createFixture(subtest);
        const rulePath = path.join(
            fixture.referencesRoot,
            'rules-core.md',
        );
        await write(
            rulePath,
            `# Rules

\`\`\`markdown
${validRule('ARC-001')}
\`\`\`

${validRule('ARC-001')}`,
        );

        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
        assert.equal(result.stats.rules, 1);
    });

    await t.test('fenced metadata and sections do not satisfy a live rule', async (subtest) => {
        const fixture = await createFixture(subtest);
        const completeRule = validRule('ARC-001');
        const fakeSchema = completeRule.slice(
            completeRule.indexOf('- **Classification:**'),
        );
        await write(
            path.join(fixture.referencesRoot, 'rules-core.md'),
            [
                '# Rules',
                '',
                '## ARC-001 — Choose The Supported Primitive',
                '',
                '```markdown',
                fakeSchema.trimEnd(),
                '```',
                '',
            ].join('\n'),
        );

        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('RULE_METADATA_COUNT'));
        assert.ok(errorCodes(result).includes('RULE_SECTION_COUNT'));
        assert.ok(!errorCodes(result).includes('RULE_ID_DUPLICATE'));
        assert.equal(result.stats.rules, 1);
    });
});

test('rule schema metadata and required sections are enforced', async (t) => {
    const cases = [
        {
            name: 'missing metadata',
            before: '- **Tags:** architecture, ownership\n',
            after: '',
            code: 'RULE_METADATA_COUNT',
        },
        {
            name: 'duplicate metadata',
            before: '- **Tags:** architecture, ownership',
            after:
                '- **Tags:** architecture, ownership\n- **Tags:** duplicate',
            code: 'RULE_METADATA_COUNT',
        },
        {
            name: 'missing required section',
            before: '**Judge evidence**\n',
            after: '',
            code: 'RULE_SECTION_COUNT',
        },
        {
            name: 'empty required section',
            before: '**Rule**\n\nUse the supported primitive.',
            after: '**Rule**',
            code: 'RULE_SECTION_EMPTY',
        },
        {
            name: 'empty tags',
            before: '- **Tags:** architecture, ownership',
            after: '- **Tags:**',
            code: 'RULE_METADATA_EMPTY',
        },
        {
            name: 'empty tag token',
            before: '- **Tags:** architecture, ownership',
            after: '- **Tags:** architecture, , ownership',
            code: 'RULE_TAG_INVALID',
        },
        {
            name: 'malformed tag token with spaces',
            before: '- **Tags:** architecture, ownership',
            after: '- **Tags:** architecture, view ownership',
            code: 'RULE_TAG_INVALID',
        },
        {
            name: 'malformed tag token with punctuation',
            before: '- **Tags:** architecture, ownership',
            after: '- **Tags:** architecture, view_ownership',
            code: 'RULE_TAG_INVALID',
        },
        {
            name: 'empty applicability',
            before:
                '- **Applies when:** A Hosanna UI mechanism is selected.',
            after: '- **Applies when:**',
            code: 'RULE_METADATA_EMPTY',
        },
        {
            name: 'invalid classification',
            before: '- **Classification:** mandatory',
            after: '- **Classification:** sometimes',
            code: 'RULE_CLASSIFICATION_INVALID',
        },
        {
            name: 'invalid severity',
            before: '- **Default severity:** MAJOR',
            after: '- **Default severity:** URGENT',
            code: 'RULE_SEVERITY_INVALID',
        },
    ];

    for (const schemaCase of cases) {
        await t.test(schemaCase.name, async (subtest) => {
            const fixture = await createFixture(subtest);
            await replaceInFile(
                path.join(fixture.referencesRoot, 'rules-core.md'),
                schemaCase.before,
                schemaCase.after,
            );
            const result = await validateCatalog(fixture);
            assert.ok(
                errorCodes(result).includes(schemaCase.code),
                `Expected ${schemaCase.code}; received ${errorCodes(result).join(', ')}`,
            );
        });
    }
});

test('unrouted rule prefixes and empty routes fail', async (t) => {
    await t.test('new prefix is not silently accepted', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rules-core.md'),
            'ARC-001',
            'NEW-001',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('RULE_PREFIX_UNROUTED'));
        assert.ok(errorCodes(result).includes('INDEX_ROUTE_EMPTY'));
    });

    await t.test('route must resolve to a rule', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rule-index.md'),
            '`ARC-*`',
            '`ARC-*`, `EMPTY-*`',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('INDEX_ROUTE_EMPTY'));
    });

    await t.test('duplicate prefix routes are rejected', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rule-index.md'),
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            [
                '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
                '| `ARC-*` | repeated | [rules-core.md](rules-core.md) |',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('INDEX_ROUTE_DUPLICATE'));
    });
});

test('missing pack links fail', async (t) => {
    const fixture = await createFixture(t);
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '(rules-core.md)',
        '(rules-missing.md)',
    );
    const result = await validateCatalog(fixture);
    assert.ok(errorCodes(result).includes('INDEX_PACK_MISSING'));
});

test('symlinked rule packs are explicitly rejected', async (t) => {
    const fixture = await createFixture(t);
    const rulePath = path.join(fixture.referencesRoot, 'rules-core.md');
    const externalRulePath = path.join(fixture.root, 'external-rules.md');
    await write(externalRulePath, await readFile(rulePath, 'utf8'));
    await rm(rulePath);
    await symlink(externalRulePath, rulePath, 'file');

    const result = await validateCatalog(fixture);
    assert.ok(errorCodes(result).includes('MARKDOWN_TREE_SYMLINK'));
});

test('symlinked standards roots are explicitly rejected', async (t) => {
    const fixture = await createFixture(t);
    const linkedStandardsRoot = path.join(
        fixture.root,
        'linked-standards',
    );
    await linkDirectory(fixture.standardsRoot, linkedStandardsRoot);

    const result = await validateCatalog({
        ...fixture,
        standardsRoot: linkedStandardsRoot,
    });
    assert.ok(errorCodes(result).includes('STANDARDS_ROOT_SYMLINK'));
    assert.deepEqual(result.stats, { packs: 0, rules: 0 });
});

test('standards roots cannot cross a candidate-local ancestor symlink', async (t) => {
    const fixture = await createFixture(t);
    const linkedSkillsRoot = path.join(fixture.root, 'linked-skills');
    await linkDirectory(fixture.rolesRoot, linkedSkillsRoot);

    const result = await validateCatalog({
        ...fixture,
        standardsRoot: path.join(
            linkedSkillsRoot,
            'hosanna-ui-standards',
        ),
    });
    assert.ok(errorCodes(result).includes('STANDARDS_ROOT_SYMLINK'));
    assert.deepEqual(result.stats, { packs: 0, rules: 0 });
});

test('index prefixes must resolve inside their linked packs', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-collections.md'),
        validRule('COL-001'),
    );
    await write(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        `# Rule index

| Rule IDs | Tags | Reference |
|---|---|---|
| \`ARC-*\` | architecture | [rules-collections.md](rules-collections.md) |
| \`COL-*\` | collections | [rules-core.md](rules-core.md) |
`,
    );
    const result = await validateCatalog(fixture);
    assert.ok(errorCodes(result).includes('INDEX_ROUTE_PACK_MISMATCH'));
    assert.ok(errorCodes(result).includes('RULE_PREFIX_UNROUTED'));
});

test('rule-index routes inside fenced examples are ignored', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-collections.md'),
        validRule('COL-001'),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            '',
            '```markdown',
            '| `COL-*` | collections | [rules-collections.md](rules-collections.md) |',
            '```',
        ].join('\n'),
    );

    const result = await validateCatalog(fixture);
    assert.ok(errorCodes(result).includes('RULE_PREFIX_UNROUTED'));
    assert.ok(errorCodes(result).includes('RULE_PACK_UNROUTED'));
});

test('rule-index routes inside HTML comments are ignored', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-collections.md'),
        validRule('COL-001'),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            '',
            '<!--',
            '| `COL-*` | collections | [rules-collections.md](rules-collections.md) |',
            '-->',
        ].join('\n'),
    );

    const result = await validateCatalog(fixture);
    assert.ok(errorCodes(result).includes('RULE_PREFIX_UNROUTED'));
    assert.ok(errorCodes(result).includes('RULE_PACK_UNROUTED'));
});

test('indented HTML comments in the rule index are unsupported', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-collections.md'),
        validRule('COL-001'),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            ' <!--',
            '| `COL-*` | collections | [rules-collections.md](rules-collections.md) |',
            ' -->',
        ].join('\n'),
    );

    const result = await validateCatalog(fixture);
    assert.ok(
        errorCodes(result).includes('MARKDOWN_HTML_COMMENT_UNSUPPORTED'),
    );
});

test('the first HTML comment close leaves a following index route active', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-collections.md'),
        validRule('COL-001'),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            '<!-- ` -->',
            '| `COL-*` | collections | [rules-collections.md](rules-collections.md) |',
            '` -->',
        ].join('\n'),
    );

    const result = await validateCatalog(fixture);
    assert.deepEqual(result.errors, []);
});

test('rule-index links inside inline code cannot satisfy a route', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-collections.md'),
        validRule('COL-001'),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            '| `COL-*` | collections | `[rules-collections.md](rules-collections.md)` |',
        ].join('\n'),
    );

    const result = await validateCatalog(fixture);
    assert.ok(errorCodes(result).includes('INDEX_ROUTE_INVALID'));
    assert.ok(errorCodes(result).includes('RULE_PREFIX_UNROUTED'));
    assert.ok(errorCodes(result).includes('RULE_PACK_UNROUTED'));
});

test('multiline inline-code syntax in the rule index is unsupported', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-collections.md'),
        validRule('COL-001'),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            '``',
            '| `COL-*` | collections | [rules-collections.md](rules-collections.md) |',
            '``',
        ].join('\n'),
    );

    const result = await validateCatalog(fixture);
    assert.ok(
        errorCodes(result).includes('MARKDOWN_INLINE_CODE_UNSUPPORTED'),
    );
});

test('rule-index route destinations use Markdown link normalization', async (t) => {
    const supportedTargets = [
        '<rules-core.md> "Core rules"',
        'rules-core.md "Core rules"',
        'rules%2Dcore.md',
    ];
    for (const target of supportedTargets) {
        await t.test(target, async (subtest) => {
            const fixture = await createFixture(subtest);
            await replaceInFile(
                path.join(fixture.referencesRoot, 'rule-index.md'),
                '(rules-core.md)',
                `(${target})`,
            );
            const result = await validateCatalog(fixture);
            assert.deepEqual(result.errors, []);
        });
    }

    await t.test('malformed percent encoding is structured', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rule-index.md'),
            '(rules-core.md)',
            '(rules-%ZZ.md)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(
            errorCodes(result).includes('INDEX_ROUTE_TARGET_INVALID'),
        );
    });

    await t.test('an image cannot satisfy a route', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rule-index.md'),
            '[rules-core.md](rules-core.md)',
            '![rules-core.md](rules-core.md)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('INDEX_ROUTE_INVALID'));
        assert.ok(errorCodes(result).includes('RULE_PREFIX_UNROUTED'));
        assert.ok(errorCodes(result).includes('RULE_PACK_UNROUTED'));
    });

    await t.test('a real route label may contain a code span', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rule-index.md'),
            '[rules-core.md](rules-core.md)',
            '[rules `]` core](rules-core.md)',
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });
});

test('broken and escaping Markdown links fail', async (t) => {
    await t.test('broken link', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n[missing](references/missing.md)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_MISSING'));
    });

    await t.test('escaping link', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(path.join(fixture.root, 'outside.md'), '# Outside\n');
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n[outside](../../outside.md)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('reference-style definition is unsupported', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(path.join(fixture.root, 'outside.md'), '# Outside\n');
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '[outside][external-note]',
                '',
                '[external-note]: ../../outside.md "Outside"',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(
            errorCodes(result).includes('MARKDOWN_REFERENCE_UNSUPPORTED'),
        );
    });

    await t.test('reference definition continuation is unsupported', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(path.join(fixture.root, 'outside.md'), '# Outside\n');
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '[outside][external-note]',
                '',
                '[external-note]:',
                '        ../../outside.md',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(
            errorCodes(result).includes('MARKDOWN_REFERENCE_UNSUPPORTED'),
        );
    });

    await t.test('reference definition with an escaped label bracket is unsupported', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(path.join(fixture.root, 'outside.md'), '# Outside\n');
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '[outside][external\\]]',
                '',
                '[external\\]]: ../../outside.md',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(
            errorCodes(result).includes('MARKDOWN_REFERENCE_UNSUPPORTED'),
        );
    });

    await t.test('multiline reference label is unsupported', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '[',
                'external-note',
                ']: ../../outside.md',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(
            errorCodes(result).includes('MARKDOWN_REFERENCE_UNSUPPORTED'),
        );
    });

    await t.test('container reference definitions are unsupported', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '> [quoted]: ../../outside.md',
                '',
                '- [listed]: ../../outside.md',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        const unsupported = result.errors.filter(
            (error) => error.code === 'MARKDOWN_REFERENCE_UNSUPPORTED',
        );
        assert.equal(unsupported.length, 2);
    });

    await t.test('escaped reference-like literal is ordinary text', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n\\[literal\\]: explanatory prose.',
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });

    await t.test('escaping inline link with an escaped label bracket', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(path.join(fixture.root, 'outside.md'), '# Outside\n');
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n[outside\\]](../../outside.md)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('inline link with a code-span bracket still validates its destination', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n[foo `]` bar](../../outside.md)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('link-like text inside inline code is ignored', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '`[missing](references/missing.md)`',
                '`[outside]: ../../outside.md`',
                '`<file:///tmp/private.md>`',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });

    await t.test('inline-code comment text cannot hide a following link', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n`<!--` [missing](references/missing.md)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_MISSING'));
    });

    await t.test('the first HTML comment close leaves a following link active', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '<!-- ` -->',
                '[outside](../../outside.md)',
                '` -->',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('an HTML comment block interrupts stray backticks before an active link', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '`',
                '<!--',
                '-->',
                '[outside](../../outside.md)',
                '`',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('a blank line interrupts stray backticks before an active link', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '`',
                '',
                '[outside](../../outside.md)',
                '`',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    const blockInterruptions = [
        {
            name: 'ATX heading',
            lines: ['`', '# [outside](../../outside.md)', '`'],
        },
        {
            name: 'list item',
            lines: ['`', '- [outside](../../outside.md)', '`'],
        },
        {
            name: 'blockquoted HTML comment',
            lines: [
                '> `',
                '> <!--',
                '> -->',
                '> [outside](../../outside.md)',
                '> `',
            ],
        },
    ];
    for (const interruption of blockInterruptions) {
        await t.test(`${interruption.name} cannot be hidden by multiline backticks`, async (subtest) => {
            const fixture = await createFixture(subtest);
            await replaceInFile(
                path.join(fixture.standardsRoot, 'SKILL.md'),
                '# Standards',
                ['# Standards', '', ...interruption.lines].join('\n'),
            );
            const result = await validateCatalog(fixture);
            assert.ok(
                errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'),
            );
            assert.ok(
                errorCodes(result).includes(
                    'MARKDOWN_INLINE_CODE_UNSUPPORTED',
                ),
            );
        });
    }

    await t.test('a fenced block interrupts stray backticks before an active link', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '`',
                '```markdown',
                'example',
                '```',
                '[outside](../../outside.md)',
                '`',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('a fence opener inside an HTML comment cannot hide a following link', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '<!--',
                '```',
                '-->',
                '[outside](../../outside.md)',
                '```',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    for (const indentation of [' ', '  ', '   ', '    ', '\t']) {
        await t.test(`${JSON.stringify(indentation)} indented comment syntax cannot hide a following link`, async (subtest) => {
            const fixture = await createFixture(subtest);
            await replaceInFile(
                path.join(fixture.standardsRoot, 'SKILL.md'),
                '# Standards',
                [
                    '# Standards',
                    '',
                    `${indentation}<!--`,
                    '[outside](../../outside.md)',
                    '-->',
                ].join('\n'),
            );
            const result = await validateCatalog(fixture);
            assert.ok(
                errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'),
            );
            assert.ok(
                errorCodes(result).includes(
                    'MARKDOWN_HTML_COMMENT_UNSUPPORTED',
                ),
            );
        });
    }

    const containerComments = [
        {
            name: 'blockquote comment',
            lines: [
                '> <!--',
                '> [outside](../../outside.md)',
                '> -->',
            ],
        },
        {
            name: 'indented blockquote comment',
            lines: [
                '>     <!--',
                '> [outside](../../outside.md)',
                '> -->',
            ],
        },
        {
            name: 'list-container comment',
            lines: [
                '- <!--',
                '  [outside](../../outside.md)',
                '  -->',
            ],
        },
        {
            name: 'list-continuation comment',
            lines: [
                '- item',
                '  <!--',
                '  [outside](../../../outside.md)',
                '  -->',
            ],
        },
    ];
    for (const containerComment of containerComments) {
        await t.test(`${containerComment.name} remains visible to link validation`, async (subtest) => {
            const fixture = await createFixture(subtest);
            await replaceInFile(
                path.join(fixture.standardsRoot, 'SKILL.md'),
                '# Standards',
                ['# Standards', '', ...containerComment.lines].join('\n'),
            );
            const result = await validateCatalog(fixture);
            assert.ok(
                errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'),
            );
            assert.ok(
                errorCodes(result).includes(
                    'MARKDOWN_HTML_COMMENT_UNSUPPORTED',
                ),
            );
        });
    }

    await t.test('an HTML comment opener inside a fence cannot hide a following link', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '```markdown',
                '<!--',
                '```',
                '[outside](../../outside.md)',
                '-->',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('a destination backtick cannot hide the closing delimiter', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n[outside](../../outside`)`',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('escaped inline separator is ordinary text', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n\\](../../outside.md)',
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });

    await t.test('backslash-escaped destination is unsupported despite an in-root decoy', async (subtest) => {
        const fixture = await createFixture(subtest);
        const decoySegment = String.raw`\.\.`;
        const escapedTarget = String.raw`\.\./\.\./outside.md`;
        await write(
            path.join(
                fixture.standardsRoot,
                decoySegment,
                decoySegment,
                'outside.md',
            ),
            '# Decoy\n',
        );
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            `# Standards\n\n[outside](${escapedTarget})`,
        );
        const result = await validateCatalog(fixture);
        assert.ok(
            errorCodes(result).includes('MARKDOWN_LINK_UNSUPPORTED'),
        );
    });

    await t.test('entity-encoded destination is unsupported despite an in-root decoy', async (subtest) => {
        const fixture = await createFixture(subtest);
        const decoySegment = '&#46;&#46;';
        const encodedTarget = `${decoySegment}/${decoySegment}/outside.md`;
        await write(
            path.join(
                fixture.standardsRoot,
                decoySegment,
                decoySegment,
                'outside.md',
            ),
            '# Decoy\n',
        );
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            `# Standards\n\n[outside](${encodedTarget})`,
        );
        const result = await validateCatalog(fixture);
        assert.ok(
            errorCodes(result).includes('MARKDOWN_LINK_UNSUPPORTED'),
        );
    });

    await t.test('file URI is rejected as a local escape', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n[local file](file:///tmp/private.md)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('file URI autolink is rejected as a local escape', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n<file:///tmp/private.md>',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('backticks inside a file URI autolink cannot hide it', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n<file:///tmp/`private`.md>',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_ESCAPE'));
    });

    await t.test('escaped file URI autolink is ordinary text', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n\\<file:///tmp/private.md>',
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });

    await t.test('linked non-Markdown destination is rejected', async (subtest) => {
        const fixture = await createFixture(subtest);
        const externalData = path.join(fixture.root, 'outside.json');
        await write(externalData, '{}\n');
        const linkedData = path.join(
            fixture.standardsRoot,
            'references',
            'linked.json',
        );
        await symlink(externalData, linkedData, 'file');
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n[data](references/linked.json)',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('MARKDOWN_LINK_SYMLINK'));
    });

    await t.test('protocol-relative URL is external', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\n[external](//example.com/hosanna)',
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });

    await t.test('GFM footnote definitions are not links', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            '# Standards\n\nA note.[^1]\n\n[^1]: explanatory prose only.',
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });

    await t.test('broken and escaping links inside a fence are ignored', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.standardsRoot, 'SKILL.md'),
            '# Standards',
            [
                '# Standards',
                '',
                '```markdown',
                '[missing](references/missing.md)',
                '[outside](../../outside.md)',
                '[outside-reference]: ../../outside.md',
                '```',
            ].join('\n'),
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });

    await t.test('symlinked top-level role skill is rejected', async (subtest) => {
        const fixture = await createFixture(subtest);
        const roleRoot = path.join(fixture.rolesRoot, 'role');
        const linkedTarget = path.join(roleRoot, 'role.md');
        await write(linkedTarget, '[missing](missing.md) and `ARC-999`.\n');
        await symlink('role.md', path.join(roleRoot, 'SKILL.md'), 'file');
        const result = await validateCatalog({
            ...fixture,
            rolesRoot: fixture.rolesRoot,
        });
        assert.ok(
            errorCodes(result).includes('MARKDOWN_SKILL_ROOT_SYMLINK'),
        );
    });
});

test('invalid roles roots and nested Markdown symlinks return errors', async (t) => {
    await t.test('existing file cannot be a roles root', async (subtest) => {
        const fixture = await createFixture(subtest);
        const rolesFile = path.join(fixture.root, 'roles.md');
        await write(rolesFile, '# Not a roles directory\n');

        const result = await validateCatalog({
            ...fixture,
            rolesRoot: rolesFile,
        });
        assert.ok(errorCodes(result).includes('ROLES_ROOT_INVALID'));
    });

    await t.test('nested Markdown file symlink is rejected', async (subtest) => {
        const fixture = await createFixture(subtest);
        const roleRoot = path.join(fixture.rolesRoot, 'role');
        await write(path.join(roleRoot, 'SKILL.md'), '# Role\n');
        const externalMarkdown = path.join(fixture.root, 'external-note.md');
        await write(externalMarkdown, '# External note\n');
        await symlink(
            externalMarkdown,
            path.join(roleRoot, 'linked-note.md'),
            'file',
        );

        const result = await validateCatalog({
            ...fixture,
            rolesRoot: fixture.rolesRoot,
        });
        assert.ok(errorCodes(result).includes('MARKDOWN_TREE_SYMLINK'));
    });

    await t.test('nested Markdown directory symlink is rejected', async (subtest) => {
        const fixture = await createFixture(subtest);
        const roleRoot = path.join(fixture.rolesRoot, 'role');
        await write(path.join(roleRoot, 'SKILL.md'), '# Role\n');
        const externalDirectory = path.join(fixture.root, 'external-docs');
        await write(path.join(externalDirectory, 'note.md'), '# Note\n');
        await linkDirectory(
            externalDirectory,
            path.join(roleRoot, 'linked-docs'),
        );

        const result = await validateCatalog({
            ...fixture,
            rolesRoot: fixture.rolesRoot,
        });
        assert.ok(errorCodes(result).includes('MARKDOWN_TREE_SYMLINK'));
    });

    await t.test('top-level symlinked role directory is rejected once', async (subtest) => {
        const fixture = await createFixture(subtest);
        const externalRoleRoot = path.join(fixture.root, 'external-role');
        await write(
            path.join(externalRoleRoot, 'SKILL.md'),
            '# External role\n\nUse `ARC-999`.\n',
        );
        const linkedRoleRoot = path.join(
            fixture.rolesRoot,
            'linked-role',
        );
        await linkDirectory(externalRoleRoot, linkedRoleRoot);

        const result = await validateCatalog({
            ...fixture,
            rolesRoot: fixture.rolesRoot,
        });
        const symlinkErrors = result.errors.filter(
            (error) =>
                error.code === 'MARKDOWN_TREE_SYMLINK' &&
                error.file === path.resolve(linkedRoleRoot),
        );
        assert.equal(symlinkErrors.length, 1);
        assert.ok(!errorCodes(result).includes('RULE_CITATION_UNKNOWN'));
    });

    await t.test('roles root cannot cross a candidate-local ancestor symlink', async (subtest) => {
        const fixture = await createFixture(subtest);
        const externalParent = await mkdtemp(
            path.join(tmpdir(), 'hosanna-external-roles-'),
        );
        subtest.after(async () => {
            await rm(externalParent, { force: true, recursive: true });
        });
        await write(
            path.join(externalParent, 'skills', 'role', 'SKILL.md'),
            '# External role\n',
        );
        const linkedParent = path.join(fixture.root, 'linked-parent');
        await linkDirectory(externalParent, linkedParent);

        const result = await validateCatalog({
            ...fixture,
            rolesRoot: path.join(linkedParent, 'skills'),
        });
        assert.ok(errorCodes(result).includes('ROLES_ROOT_SYMLINK'));
    });

    await t.test(
        'roles root component inspection fails closed on unreadable ancestors',
        {
            skip:
                process.platform === 'win32' ||
                process.getuid?.() === 0,
        },
        async (subtest) => {
            const fixture = await createFixture(subtest);
            const protectedRoot = path.join(fixture.root, 'protected');
            const rolesRoot = path.join(protectedRoot, 'skills');
            await write(
                path.join(rolesRoot, 'role', 'SKILL.md'),
                '# Protected role\n',
            );
            await chmod(protectedRoot, 0o000);
            let result;
            try {
                result = await validateCatalog({ ...fixture, rolesRoot });
            } finally {
                await chmod(protectedRoot, 0o700);
            }
            assert.ok(errorCodes(result).includes('ROLES_ROOT_MISSING'));
        },
    );
});

test(
    'unreadable nested Markdown directories return a structured issue',
    {
        skip:
            process.platform === 'win32' ||
            process.getuid?.() === 0,
    },
    async (t) => {
        const fixture = await createFixture(t);
        const roleRoot = path.join(fixture.rolesRoot, 'role');
        await write(path.join(roleRoot, 'SKILL.md'), '# Role\n');
        const unreadableRoot = path.join(roleRoot, 'references');
        await write(path.join(unreadableRoot, 'note.md'), '# Note\n');
        await chmod(unreadableRoot, 0o000);

        let result;
        try {
            result = await validateCatalog({
                ...fixture,
                rolesRoot: fixture.rolesRoot,
            });
        } finally {
            await chmod(unreadableRoot, 0o700);
        }

        assert.ok(
            errorCodes(result).includes('MARKDOWN_TREE_UNREADABLE'),
        );
    },
);

test(
    'unreadable Markdown files return a structured issue',
    {
        skip:
            process.platform === 'win32' ||
            process.getuid?.() === 0,
    },
    async (t) => {
        const fixture = await createFixture(t);
        const roleRoot = path.join(fixture.rolesRoot, 'role');
        await write(path.join(roleRoot, 'SKILL.md'), '# Role\n');
        const unreadableFile = path.join(
            roleRoot,
            'references',
            'note.md',
        );
        await write(unreadableFile, '# Note\n');
        await chmod(unreadableFile, 0o000);

        let result;
        try {
            result = await validateCatalog({
                ...fixture,
                rolesRoot: fixture.rolesRoot,
            });
        } finally {
            await chmod(unreadableFile, 0o600);
        }

        const unreadableErrors = result.errors.filter(
            (error) =>
                error.code === 'MARKDOWN_TREE_UNREADABLE' &&
                error.file === path.resolve(unreadableFile),
        );
        assert.equal(unreadableErrors.length, 1);
    },
);

test('explicit role citations resolve while wildcard citations are accepted', async (t) => {
    await t.test('unknown explicit citation fails', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(
            path.join(fixture.rolesRoot, 'role', 'SKILL.md'),
            'Use `ARC-999` and route `ARC-*`.\n',
        );
        const result = await validateCatalog({
            ...fixture,
            rolesRoot: fixture.rolesRoot,
        });
        assert.ok(errorCodes(result).includes('RULE_CITATION_UNKNOWN'));
    });

    await t.test('unknown rule-shaped namespace fails', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(
            path.join(fixture.rolesRoot, 'role', 'SKILL.md'),
            'Use `FOO-001`.\n',
        );
        const result = await validateCatalog({
            ...fixture,
            rolesRoot: fixture.rolesRoot,
        });
        assert.ok(errorCodes(result).includes('RULE_CITATION_UNKNOWN'));
    });

    await t.test('wildcard citation is not treated as an ID', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(
            path.join(fixture.rolesRoot, 'role', 'SKILL.md'),
            'Route `ARC-*`.\n',
        );
        const result = await validateCatalog({
            ...fixture,
            rolesRoot: fixture.rolesRoot,
        });
        assert.deepEqual(result.errors, []);
    });

    await t.test('unknown citation inside a fence is ignored', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(
            path.join(fixture.rolesRoot, 'role', 'SKILL.md'),
            '# Role\n\n```markdown\nUse `ARC-999`.\n```\n',
        );
        const result = await validateCatalog({
            ...fixture,
            rolesRoot: fixture.rolesRoot,
        });
        assert.deepEqual(result.errors, []);
    });

    await t.test('unknown citation inside a rule pack fails', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rules-core.md'),
            'Use the public contract.',
            'Use the public contract and apply `ARC-999`.',
        );
        const result = await validateCatalog(fixture);
        assert.ok(errorCodes(result).includes('RULE_CITATION_UNKNOWN'));
    });

    await t.test('external diagnostic namespaces are ignored', async (subtest) => {
        const fixture = await createFixture(subtest);
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rules-core.md'),
            'Use the public contract.',
            'Use the public contract; compiler diagnostic `HS-1012` is external.',
        );
        const result = await validateCatalog(fixture);
        assert.deepEqual(result.errors, []);
    });
});

async function addAppExtension(
    fixture,
    fileName = 'rules-product-policy.md',
) {
    await write(
        path.join(fixture.referencesRoot, fileName),
        validRule('HCOL-001').replace(
            '# Rules\n',
            `# Rules\n\n${appExtensionPackMarker}\n`,
        ),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            `| \`HCOL-*\` | app extension | [${fileName}](${fileName}) |`,
        ].join('\n'),
    );
}

test('application extensions require an explicit profile opt-in', async (t) => {
    await t.test('omitted profile path fails', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const result = await validateCatalog(fixture);
        assert.ok(
            errorCodes(result).includes('APP_EXTENSION_PROFILE_REQUIRED'),
        );
    });

    await t.test('exact machine-readable opt-in passes', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(
            profilePath,
            '# Profile\n\n- **Hosanna app-extension prefixes:** HCOL-*\n',
        );
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.deepEqual(result.errors, []);
    });

    await t.test('unopted extension fails', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(profilePath, '# Profile\n\nNo app extensions are enabled.\n');
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(
            errorCodes(result).includes('APP_EXTENSION_NOT_OPTED_IN'),
        );
    });

    await t.test('negative prose containing the prefix is not opt-in', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(
            profilePath,
            '# Profile\n\nDo not enable the `HCOL-*` application extension namespace.\n',
        );
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(
            errorCodes(result).includes('APP_EXTENSION_NOT_OPTED_IN'),
        );
    });

    await t.test('profile declaration inside a fenced example is not opt-in', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(
            profilePath,
            [
                '# Profile',
                '',
                '```markdown',
                '- **Hosanna app-extension prefixes:** HCOL-*',
                '```',
                '',
            ].join('\n'),
        );
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(
            errorCodes(result).includes('APP_EXTENSION_NOT_OPTED_IN'),
        );
    });

    await t.test('profile declaration inside a multiline HTML comment is not opt-in', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(
            profilePath,
            [
                '# Profile',
                '',
                '<!--',
                '- **Hosanna app-extension prefixes:** HCOL-*',
                '-->',
                '',
            ].join('\n'),
        );
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(
            errorCodes(result).includes('APP_EXTENSION_NOT_OPTED_IN'),
        );
    });

    await t.test('indented HTML comments in a profile are unsupported', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(
            profilePath,
            [
                '# Profile',
                '',
                ' <!--',
                '- **Hosanna app-extension prefixes:** HCOL-*',
                ' -->',
                '',
            ].join('\n'),
        );
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(
            errorCodes(result).includes(
                'MARKDOWN_HTML_COMMENT_UNSUPPORTED',
            ),
        );
    });

    await t.test('pack marker inside a fenced example is ignored', async (subtest) => {
        const fixture = await createFixture(subtest);
        const fileName = 'rules-product-policy.md';
        await write(
            path.join(fixture.referencesRoot, fileName),
            validRule('HCOL-001').replace(
                '# Rules\n',
                `# Rules\n\n\`\`\`markdown\n${appExtensionPackMarker}\n\`\`\`\n`,
            ),
        );
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rule-index.md'),
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            [
                '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
                `| \`HCOL-*\` | shared | [${fileName}](${fileName}) |`,
            ].join('\n'),
        );
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(profilePath, '# Profile\n\nNo extensions enabled.\n');
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.deepEqual(result.errors, []);
    });

    await t.test('pack marker whitespace variants are ignored', async (subtest) => {
        const markerVariants = [
            {
                marker: `    ${appExtensionPackMarker}`,
                unsupportedComment: true,
            },
            {
                marker: `\t${appExtensionPackMarker}`,
                unsupportedComment: true,
            },
            {
                marker: `${appExtensionPackMarker} `,
                unsupportedComment: false,
            },
        ];
        for (const { marker, unsupportedComment } of markerVariants) {
            await subtest.test(JSON.stringify(marker), async (variantTest) => {
                const fixture = await createFixture(variantTest);
                const fileName = 'rules-product-policy.md';
                await write(
                    path.join(fixture.referencesRoot, fileName),
                    validRule('HCOL-001').replace(
                        '# Rules\n',
                        `# Rules\n\n${marker}\n`,
                    ),
                );
                await replaceInFile(
                    path.join(fixture.referencesRoot, 'rule-index.md'),
                    '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
                    [
                        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
                        `| \`HCOL-*\` | shared | [${fileName}](${fileName}) |`,
                    ].join('\n'),
                );
                const result = await validateCatalog(fixture);
                if (unsupportedComment) {
                    assert.ok(
                        errorCodes(result).includes(
                            'MARKDOWN_HTML_COMMENT_UNSUPPORTED',
                        ),
                    );
                    assert.ok(
                        !errorCodes(result).includes(
                            'APP_EXTENSION_PROFILE_REQUIRED',
                        ),
                    );
                } else {
                    assert.deepEqual(result.errors, []);
                }
            });
        }
    });

    await t.test('pack filename does not control extension detection', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture, 'product-policy.md');
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(profilePath, '# Profile\n\nNo app extensions are enabled.\n');
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(
            errorCodes(result).includes('APP_EXTENSION_NOT_OPTED_IN'),
        );
    });

    await t.test('unknown declared extension prefix fails', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(
            profilePath,
            '# Profile\n\n- **Hosanna app-extension prefixes:** HCOL-*, HCFG-*\n',
        );
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(
            errorCodes(result).includes('PROFILE_EXTENSION_PREFIX_UNKNOWN'),
        );
    });

    await t.test('empty profile prefix tokens fail', async (subtest) => {
        const fixture = await createFixture(subtest);
        await addAppExtension(fixture);
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(
            profilePath,
            '# Profile\n\n- **Hosanna app-extension prefixes:** HCOL-*,\n',
        );
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(
            errorCodes(result).includes('PROFILE_EXTENSION_DECLARATION_INVALID'),
        );
    });

    await t.test('app packs cannot share a routed prefix', async (subtest) => {
        const fixture = await createFixture(subtest);
        await write(
            path.join(fixture.referencesRoot, 'product-policy.md'),
            validRule('ARC-002').replace(
                '# Rules\n',
                `# Rules\n\n${appExtensionPackMarker}\n`,
            ),
        );
        await replaceInFile(
            path.join(fixture.referencesRoot, 'rule-index.md'),
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            [
                '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
                '| `ARC-*` | app extension | [product-policy.md](product-policy.md) |',
            ].join('\n'),
        );
        const profilePath = path.join(fixture.root, 'profile.md');
        await write(
            profilePath,
            '# Profile\n\n- **Hosanna app-extension prefixes:** ARC-*\n',
        );
        const result = await validateCatalog({
            ...fixture,
            profilePath,
        });
        assert.ok(errorCodes(result).includes('INDEX_ROUTE_DUPLICATE'));
    });
});

test('normalized consumer catalog with shared and opted-in app packs passes', async (t) => {
    const fixture = await createFixture(t);
    await write(
        path.join(fixture.referencesRoot, 'rules-data-and-actions.md'),
        validRule('DATA-001'),
    );
    await replaceInFile(
        path.join(fixture.referencesRoot, 'rule-index.md'),
        '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
        [
            '| `ARC-*` | architecture | [rules-core.md](rules-core.md) |',
            '| `DATA-*` | data | [rules-data-and-actions.md](rules-data-and-actions.md) |',
        ].join('\n'),
    );
    await addAppExtension(fixture, 'product-policy.md');
    const profilePath = path.join(fixture.root, 'profile.md');
    await write(
        profilePath,
        '# Profile\n\n- **Hosanna app-extension prefixes:** HCOL-*\n',
    );
    const result = await validateCatalog({
        ...fixture,
        profilePath,
    });
    assert.deepEqual(result.errors, []);
    assert.equal(result.stats.rules, 3);
    assert.equal(result.stats.packs, 3);
});

test('profile and policy authorities remain inside one candidate', async (t) => {
    await t.test('profile from another candidate is rejected', async (subtest) => {
        const fixture = await createFixture(subtest);
        const otherCandidate = await createFixture(subtest);
        const profilePath = path.join(otherCandidate.root, 'profile.md');
        await write(profilePath, '# Profile\n');

        const result = await validateCatalog({ ...fixture, profilePath });
        assert.ok(errorCodes(result).includes('PROFILE_ESCAPE'));
    });

    await t.test('policy from another candidate is rejected', async (subtest) => {
        const fixture = await createFixture(subtest);
        const otherCandidate = await createPolicyFixture(subtest);

        const result = await validateCatalog({
            ...fixture,
            policyPath: otherCandidate.policyPath,
        });
        assert.ok(errorCodes(result).includes('POLICY_ESCAPE'));
    });

    await t.test('profile parent directory symlink is rejected', async (subtest) => {
        const fixture = await createFixture(subtest);
        const realDirectory = path.join(fixture.root, 'real-profile');
        await write(path.join(realDirectory, 'profile.md'), '# Profile\n');
        const linkedDirectory = path.join(fixture.root, 'linked-profile');
        await linkDirectory(realDirectory, linkedDirectory);

        const result = await validateCatalog({
            ...fixture,
            profilePath: path.join(linkedDirectory, 'profile.md'),
        });
        assert.ok(errorCodes(result).includes('PROFILE_SYMLINK'));
    });

    await t.test('policy parent directory symlink is rejected', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const linkedDirectory = path.join(fixture.root, 'linked-tawi');
        await linkDirectory(path.dirname(fixture.policyPath), linkedDirectory);

        const result = await validateCatalog({
            ...fixture,
            policyPath: path.join(linkedDirectory, 'policy.yaml'),
        });
        assert.ok(errorCodes(result).includes('POLICY_SYMLINK'));
    });
});

async function createPolicyFixture(t) {
    const fixture = await createFixture(t);
    const rolePath = path.join(fixture.root, 'skills', 'role', 'SKILL.md');
    await write(
        rolePath,
        `---
name: role
description: Test role.
---

# Role
`,
    );
    const digest = createHash('sha256')
        .update(await readFile(rolePath))
        .digest('hex');
    const policyPath = path.join(fixture.root, '.tawi', 'policy.yaml');
    await write(
        policyPath,
        `skills:
  role:
    path: ../skills/role/SKILL.md
    version: "1.0.0"
    digest: ${digest}
    phases:
      - planning
    capabilities: []

phaseSkills:
  planning:
    - role
`,
    );
    return { ...fixture, rolePath, policyPath };
}

test(
    'regular unreadable direct inputs return structured issues',
    {
        skip:
            process.platform === 'win32' ||
            process.getuid?.() === 0,
    },
    async (t) => {
        const cases = [
            {
                name: 'standards SKILL.md',
                setup: async (subtest) => {
                    const fixture = await createFixture(subtest);
                    return {
                        filePath: path.join(
                            fixture.standardsRoot,
                            'SKILL.md',
                        ),
                        options: fixture,
                    };
                },
            },
            {
                name: 'rule index',
                setup: async (subtest) => {
                    const fixture = await createFixture(subtest);
                    return {
                        filePath: path.join(
                            fixture.referencesRoot,
                            'rule-index.md',
                        ),
                        options: fixture,
                    };
                },
            },
            {
                name: 'rule pack',
                setup: async (subtest) => {
                    const fixture = await createFixture(subtest);
                    return {
                        filePath: path.join(
                            fixture.referencesRoot,
                            'rules-core.md',
                        ),
                        options: fixture,
                    };
                },
            },
            {
                name: 'application profile',
                setup: async (subtest) => {
                    const fixture = await createFixture(subtest);
                    const profilePath = path.join(
                        fixture.root,
                        'profile.md',
                    );
                    await write(profilePath, '# Profile\n');
                    return {
                        filePath: profilePath,
                        options: { ...fixture, profilePath },
                    };
                },
            },
            {
                name: 'Tawi policy',
                setup: async (subtest) => {
                    const fixture = await createPolicyFixture(subtest);
                    return {
                        filePath: fixture.policyPath,
                        options: fixture,
                    };
                },
            },
            {
                name: 'registered role SKILL.md',
                setup: async (subtest) => {
                    const fixture = await createPolicyFixture(subtest);
                    return {
                        filePath: fixture.rolePath,
                        options: fixture,
                    };
                },
            },
        ];

        for (const inputCase of cases) {
            await t.test(inputCase.name, async (subtest) => {
                const { filePath, options } = await inputCase.setup(
                    subtest,
                );
                const result = await validateWhileUnreadable(
                    filePath,
                    options,
                );
                assertSingleUnreadableIssue(result, filePath);
            });
        }
    },
);

test('Tawi policy validates registered skills, paths, phases, and exact bytes', async (t) => {
    await t.test('valid policy passes with closure warning', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.deepEqual(result.errors, []);
        assert.match(result.warnings.join('\n'), /not recursively digest-sealed/);
    });

    const strictSyntaxCases = [
        {
            name: 'missing required top-level section fails',
            before: 'phaseSkills:\n  planning:\n    - role\n',
            after: '',
            code: 'POLICY_YAML_SECTION_REQUIRED',
        },
        {
            name: 'unknown top-level section fails',
            before: 'skills:',
            after: 'metadata:\n  owner: test\n\nskills:',
            code: 'POLICY_YAML_TOP_LEVEL_UNKNOWN',
        },
        {
            name: 'malformed indentation fails',
            before: '  role:',
            after: '   role:',
            code: 'POLICY_YAML_INDENTATION',
        },
        {
            name: 'duplicate top-level section fails',
            before: 'phaseSkills:',
            after: 'phaseSkills:\nphaseSkills:',
            code: 'POLICY_YAML_DUPLICATE_KEY',
        },
        {
            name: 'duplicate skill key fails',
            before: '\nphaseSkills:',
            after:
                '\n  role:\n    path: ../skills/role/SKILL.md\n\nphaseSkills:',
            code: 'POLICY_YAML_DUPLICATE_KEY',
        },
        {
            name: 'duplicate skill field fails',
            before: '    version: "1.0.0"',
            after: '    version: "1.0.0"\n    version: "1.0.0"',
            code: 'POLICY_YAML_DUPLICATE_KEY',
        },
        {
            name: 'duplicate phaseSkills key fails',
            before: '  planning:\n    - role',
            after: '  planning:\n    - role\n  planning:\n    - role',
            code: 'POLICY_YAML_DUPLICATE_KEY',
        },
        {
            name: 'unknown skill field fails',
            before: '    capabilities: []',
            after: '    capabilities: []\n    unexpected: value',
            code: 'POLICY_YAML_FIELD_UNKNOWN',
        },
        {
            name: 'unsupported YAML scalar form fails',
            before: '    version: "1.0.0"',
            after: '    version: |\n      1.0.0',
            code: 'POLICY_YAML_UNSUPPORTED',
        },
        {
            name: 'YAML null cannot masquerade as a string',
            before: '    version: "1.0.0"',
            after: '    version: null',
            code: 'POLICY_YAML_UNSUPPORTED',
        },
        {
            name: 'YAML boolean cannot masquerade as a string',
            before: '    version: "1.0.0"',
            after: '    version: true',
            code: 'POLICY_YAML_UNSUPPORTED',
        },
        {
            name: 'YAML number cannot masquerade as a string',
            before: '    version: "1.0.0"',
            after: '    version: 1.0',
            code: 'POLICY_YAML_UNSUPPORTED',
        },
        {
            name: 'inline phases are explicitly rejected',
            before: '    phases:\n      - planning',
            after: '    phases: [planning]',
            code: 'POLICY_YAML_INLINE_COLLECTION_UNSUPPORTED',
        },
        {
            name: 'inline phaseSkills are explicitly rejected',
            before: '  planning:\n    - role',
            after: '  planning: [role]',
            code: 'POLICY_YAML_INLINE_COLLECTION_UNSUPPORTED',
        },
    ];

    for (const syntaxCase of strictSyntaxCases) {
        await t.test(syntaxCase.name, async (subtest) => {
            const fixture = await createPolicyFixture(subtest);
            await replaceInFile(
                fixture.policyPath,
                syntaxCase.before,
                syntaxCase.after,
            );
            const result = await validateCatalog({
                ...fixture,
                policyPath: fixture.policyPath,
            });
            assert.ok(
                errorCodes(result).includes(syntaxCase.code),
                `Expected ${syntaxCase.code}; received ${errorCodes(result).join(', ')}`,
            );
        });
    }

    await t.test('unknown phase skill fails', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await replaceInFile(
            fixture.policyPath,
            '    - role',
            '    - role\n    - ghost',
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(errorCodes(result).includes('POLICY_UNKNOWN_SKILL'));
    });

    await t.test('missing registered path fails', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            '../skills/missing/SKILL.md',
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(errorCodes(result).includes('POLICY_SKILL_PATH_MISSING'));
    });

    await t.test('registered path must name SKILL.md', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const readmePath = path.join(path.dirname(fixture.rolePath), 'README.md');
        await write(readmePath, await readFile(fixture.rolePath, 'utf8'));
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            '../skills/role/README.md',
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_PATH_BASENAME'),
        );
    });

    await t.test('absolute registered paths are rejected', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            fixture.rolePath,
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_PATH_ESCAPE'),
        );
    });

    await t.test('relative paths cannot escape the roles root', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const escapedRolePath = path.join(
            fixture.root,
            'outside-roles',
            'role',
            'SKILL.md',
        );
        await write(
            escapedRolePath,
            await readFile(fixture.rolePath, 'utf8'),
        );
        const escapedPolicyPath = path.relative(
            path.dirname(fixture.policyPath),
            escapedRolePath,
        );
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            escapedPolicyPath,
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_PATH_ESCAPE'),
        );
    });

    await t.test('policy without roles root uses exact candidate .agents/skills', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const candidateRolePath = path.join(
            fixture.root,
            '.agents',
            'skills',
            'role',
            'SKILL.md',
        );
        await write(
            candidateRolePath,
            await readFile(fixture.rolePath, 'utf8'),
        );
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            '../.agents/skills/role/SKILL.md',
        );

        const result = await validateCatalog({
            candidateRoot: fixture.root,
            standardsRoot: fixture.standardsRoot,
            policyPath: fixture.policyPath,
        });
        assert.deepEqual(result.errors, []);
    });

    await t.test('policy without roles root rejects repository-wide skill paths', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await mkdir(
            path.join(fixture.root, '.agents', 'skills'),
            { recursive: true },
        );

        const result = await validateCatalog({
            candidateRoot: fixture.root,
            standardsRoot: fixture.standardsRoot,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_PATH_ESCAPE'),
        );
    });

    await t.test('policy without roles root rejects .agents/skills as a file', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await write(path.join(fixture.root, '.agents', 'skills'), 'not a directory\n');
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            '../.agents/skills/role/SKILL.md',
        );

        const result = await validateCatalog({
            candidateRoot: fixture.root,
            standardsRoot: fixture.standardsRoot,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_ROOT_INVALID'),
        );
    });

    await t.test('policy without roles root rejects a symlinked .agents/skills root', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const externalSkillsRoot = await mkdtemp(
            path.join(tmpdir(), 'hosanna-policy-skills-'),
        );
        subtest.after(async () => {
            await rm(externalSkillsRoot, { force: true, recursive: true });
        });
        await write(
            path.join(externalSkillsRoot, 'role', 'SKILL.md'),
            await readFile(fixture.rolePath, 'utf8'),
        );
        await mkdir(path.join(fixture.root, '.agents'), {
            recursive: true,
        });
        await linkDirectory(
            externalSkillsRoot,
            path.join(fixture.root, '.agents', 'skills'),
        );
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            '../.agents/skills/role/SKILL.md',
        );

        const result = await validateCatalog({
            candidateRoot: fixture.root,
            standardsRoot: fixture.standardsRoot,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_ROOT_SYMLINK'),
        );
    });

    await t.test('policy skill root cannot cross a candidate-local ancestor symlink', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const externalAgentsRoot = await mkdtemp(
            path.join(tmpdir(), 'hosanna-policy-agents-'),
        );
        subtest.after(async () => {
            await rm(externalAgentsRoot, { force: true, recursive: true });
        });
        await write(
            path.join(
                externalAgentsRoot,
                'skills',
                'role',
                'SKILL.md',
            ),
            await readFile(fixture.rolePath, 'utf8'),
        );
        await linkDirectory(
            externalAgentsRoot,
            path.join(fixture.root, '.agents'),
        );
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            '../.agents/skills/role/SKILL.md',
        );

        const result = await validateCatalog({
            candidateRoot: fixture.root,
            standardsRoot: fixture.standardsRoot,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_ROOT_SYMLINK'),
        );
    });

    for (const symlinkCase of ['file', 'directory']) {
        await t.test(`registered policy skill rejects ${symlinkCase} symlink`, async (subtest) => {
            const fixture = await createPolicyFixture(subtest);
            const inferredSkillsRoot = path.join(
                fixture.root,
                '.agents',
                'skills',
            );
            const realRoleRoot = path.join(
                inferredSkillsRoot,
                'real-role',
            );
            await write(
                path.join(realRoleRoot, 'SKILL.md'),
                await readFile(fixture.rolePath, 'utf8'),
            );
            const registeredRoleRoot = path.join(
                inferredSkillsRoot,
                'role',
            );
            if (symlinkCase === 'file') {
                await mkdir(registeredRoleRoot, { recursive: true });
                await symlink(
                    path.join(realRoleRoot, 'SKILL.md'),
                    path.join(registeredRoleRoot, 'SKILL.md'),
                    'file',
                );
            } else {
                await linkDirectory(realRoleRoot, registeredRoleRoot);
            }
            await replaceInFile(
                fixture.policyPath,
                '../skills/role/SKILL.md',
                '../.agents/skills/role/SKILL.md',
            );

            const result = await validateCatalog({
                candidateRoot: fixture.root,
                standardsRoot: fixture.standardsRoot,
                policyPath: fixture.policyPath,
            });
            assert.ok(
                errorCodes(result).includes('POLICY_SKILL_PATH_SYMLINK'),
            );
        });
    }

    await t.test('symlinks cannot escape the real roles root', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const externalRoot = await mkdtemp(
            path.join(tmpdir(), 'hosanna-policy-external-'),
        );
        subtest.after(async () => {
            await rm(externalRoot, { force: true, recursive: true });
        });
        const externalRoleRoot = path.join(externalRoot, 'role');
        await write(
            path.join(externalRoleRoot, 'SKILL.md'),
            await readFile(fixture.rolePath, 'utf8'),
        );
        await linkDirectory(
            externalRoleRoot,
            path.join(fixture.rolesRoot, 'linked-role'),
        );
        await replaceInFile(
            fixture.policyPath,
            '../skills/role/SKILL.md',
            '../skills/linked-role/SKILL.md',
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_PATH_SYMLINK'),
        );
    });

    await t.test('CRLF SKILL.md frontmatter is accepted', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const crlf = (await readFile(fixture.rolePath, 'utf8')).replaceAll(
            '\n',
            '\r\n',
        );
        await write(fixture.rolePath, crlf);
        const digest = createHash('sha256')
            .update(await readFile(fixture.rolePath))
            .digest('hex');
        const policy = await readFile(fixture.policyPath, 'utf8');
        await write(
            fixture.policyPath,
            policy.replace(/^ {4}digest: .*$/m, `    digest: ${digest}`),
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.deepEqual(result.errors, []);
    });

    await t.test('wrong phase registration fails', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await replaceInFile(
            fixture.policyPath,
            '      - planning',
            '      - implementation',
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(errorCodes(result).includes('POLICY_PHASE_MISMATCH'));
    });

    await t.test('missing version fails', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await replaceInFile(
            fixture.policyPath,
            '    version: "1.0.0"\n',
            '',
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_VERSION_REQUIRED'),
        );
    });

    await t.test('unknown Tawi phase fails', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await replaceInFile(
            fixture.policyPath,
            'planning',
            'unknown-phase',
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(errorCodes(result).includes('POLICY_PHASE_UNKNOWN'));
    });

    await t.test('policy key must match SKILL.md name', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await replaceInFile(fixture.policyPath, '  role:', '  alias:');
        await replaceInFile(fixture.policyPath, '    - role', '    - alias');
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_SKILL_NAME_MISMATCH'),
        );
    });

    await t.test('maintenance skill cannot enter Tawi phases', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const maintenanceName = 'maintain-hosanna-ui-standards';
        await write(
            fixture.rolePath,
            `---
name: ${maintenanceName}
description: Test maintenance role.
---

# Maintenance
`,
        );
        const digest = createHash('sha256')
            .update(await readFile(fixture.rolePath))
            .digest('hex');
        const policy = await readFile(fixture.policyPath, 'utf8');
        await write(
            fixture.policyPath,
            policy
                .replace('  role:', `  ${maintenanceName}:`)
                .replace('    - role', `    - ${maintenanceName}`)
                .replace(
                    /^ {4}digest: .*$/m,
                    `    digest: ${digest}`,
                ),
        );
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(
            errorCodes(result).includes('POLICY_MAINTENANCE_REGISTERED'),
        );
    });

    await t.test('maintenance registration with phases: [] still fails semantically', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        const maintenanceName = 'maintain-hosanna-ui-standards';
        await write(
            fixture.rolePath,
            `---
name: ${maintenanceName}
description: Test maintenance role.
---

# Maintenance
`,
        );
        const digest = createHash('sha256')
            .update(await readFile(fixture.rolePath))
            .digest('hex');
        const policy = await readFile(fixture.policyPath, 'utf8');
        await write(
            fixture.policyPath,
            policy
                .replace('  role:', `  ${maintenanceName}:`)
                .replace(
                    '    phases:\n      - planning',
                    '    phases: []',
                )
                .replace('  planning:\n    - role\n', '')
                .replace(
                    /^ {4}digest: .*$/m,
                    `    digest: ${digest}`,
                ),
        );

        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.deepEqual(errorCodes(result), [
            'POLICY_MAINTENANCE_REGISTERED',
        ]);
    });

    await t.test('one-byte skill change fails digest validation', async (subtest) => {
        const fixture = await createPolicyFixture(subtest);
        await write(fixture.rolePath, '# Role\n!');
        const result = await validateCatalog({
            ...fixture,
            policyPath: fixture.policyPath,
        });
        assert.ok(errorCodes(result).includes('POLICY_DIGEST_MISMATCH'));
    });
});
