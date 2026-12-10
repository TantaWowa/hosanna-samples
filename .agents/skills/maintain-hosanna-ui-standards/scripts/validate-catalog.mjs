#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import {
    lstat,
    readFile,
    readdir,
    realpath,
    stat,
} from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const CLASSIFICATIONS = new Set(['mandatory', 'preferred', 'conditional']);
const SEVERITIES = new Set(['BLOCKER', 'MAJOR', 'MINOR', 'NOTE']);
const METADATA_FIELDS = [
    'Classification',
    'Default severity',
    'Tags',
    'Applies when',
];
const REQUIRED_SECTIONS = [
    'Rule',
    'Rationale',
    'Allowed exceptions',
    'Violation examples',
    'Correct approach',
    'Judge evidence',
];
const RULE_HEADING = /^## ([A-Z][A-Z0-9]*-[0-9]{3}) — (\S.*)$/;
const RULE_CITATION = /\b([A-Z][A-Z0-9]*-[0-9]{3})\b/g;
const NON_RULE_IDENTIFIERS = new Set(['SHA-256']);
const ROUTE_PATTERN = /`([A-Z][A-Z0-9]*)-\*`/g;
const MARKDOWN_LINK = /!?\[[^\]]*\]\(([^)]+)\)/g;
const MARKDOWN_FILE_AUTOLINK = /<(file:[^<>\s]*)>/gi;
const MARKDOWN_ENTITY_REFERENCE =
    /&(?:#[0-9]+|#x[0-9a-f]+|[a-z][a-z0-9]+);/i;
const TAG_TOKEN = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;
const APP_EXTENSION_PACK_MARKER =
    '<!-- hosanna-rule-pack: app-extension -->';
const PROFILE_EXTENSION_FIELD =
    /^- \*\*Hosanna app-extension prefixes:\*\*[ \t]*(.*)$/gm;
const TAWI_PHASES = new Set([
    'job-evaluation',
    'planning',
    'implementation',
    'verification',
    'repair',
    'replanning',
    'proof-planning',
    'evidence-capture',
    'proof-judging',
]);

const scriptPath = fileURLToPath(import.meta.url);
const scriptDirectory = path.dirname(scriptPath);
const defaultStandardsRoot = path.resolve(
    scriptDirectory,
    '..',
    '..',
    'hosanna-ui-standards',
);

function issue(code, filePath, line, message) {
    return {
        code,
        file: path.resolve(filePath),
        line,
        message,
    };
}

function lineNumberAt(text, index) {
    return text.slice(0, index).split('\n').length;
}

function isInside(rootPath, candidatePath) {
    const relative = path.relative(rootPath, candidatePath);
    return (
        relative === '' ||
        (!relative.startsWith(`..${path.sep}`) &&
            relative !== '..' &&
            !path.isAbsolute(relative))
    );
}

async function isFile(filePath) {
    try {
        return (await lstat(filePath)).isFile();
    } catch {
        return false;
    }
}

async function isSymbolicLink(filePath) {
    try {
        return (await lstat(filePath)).isSymbolicLink();
    } catch {
        return false;
    }
}

async function findDefaultCandidateRoot() {
    const trustedScriptDirectory = await realpath(scriptDirectory);
    let candidate = trustedScriptDirectory;
    while (true) {
        try {
            await lstat(path.join(candidate, '.git'));
            return candidate;
        } catch {
            const parent = path.dirname(candidate);
            if (parent === candidate) {
                return realpath(path.resolve(scriptDirectory, '..', '..'));
            }
            candidate = parent;
        }
    }
}

async function prepareCandidateBoundary(candidateRoot, errors) {
    let resolvedRoot;
    try {
        resolvedRoot = path.resolve(
            candidateRoot || (await findDefaultCandidateRoot()),
        );
    } catch {
        errors.push(
            issue(
                'CANDIDATE_ROOT_MISSING',
                scriptDirectory,
                1,
                'The trusted candidate root cannot be derived or resolved.',
            ),
        );
        return undefined;
    }
    let rootStat;
    try {
        rootStat = await lstat(resolvedRoot);
    } catch {
        errors.push(
            issue(
                'CANDIDATE_ROOT_MISSING',
                resolvedRoot,
                1,
                'The trusted candidate root does not exist or cannot be inspected.',
            ),
        );
        return undefined;
    }
    if (rootStat.isSymbolicLink()) {
        errors.push(
            issue(
                'CANDIDATE_ROOT_SYMLINK',
                resolvedRoot,
                1,
                'The trusted candidate root must not itself be a symbolic link.',
            ),
        );
        return undefined;
    }
    if (!rootStat.isDirectory()) {
        errors.push(
            issue(
                'CANDIDATE_ROOT_INVALID',
                resolvedRoot,
                1,
                'The trusted candidate root must be a regular readable directory.',
            ),
        );
        return undefined;
    }
    try {
        await readdir(resolvedRoot);
        return {
            realRoot: await realpath(resolvedRoot),
        };
    } catch {
        errors.push(
            issue(
                'CANDIDATE_ROOT_UNREADABLE',
                resolvedRoot,
                1,
                'The trusted candidate root cannot be read or resolved.',
            ),
        );
        return undefined;
    }
}

async function findLexicalCandidateBoundary(candidateRealRoot, targetPath) {
    let candidate = path.resolve(targetPath);
    let outermostMatch;
    while (true) {
        try {
            if (path.resolve(await realpath(candidate)) === candidateRealRoot) {
                outermostMatch = candidate;
            }
        } catch {
            // A missing or unreadable descendant is classified by the component walk.
        }
        const parent = path.dirname(candidate);
        if (parent === candidate) {
            return outermostMatch;
        }
        candidate = parent;
    }
}

async function inspectPathWithinCandidate(
    candidateBoundary,
    targetPath,
    expectedType,
) {
    const resolvedTarget = path.resolve(targetPath);
    const lexicalRoot = await findLexicalCandidateBoundary(
        candidateBoundary.realRoot,
        resolvedTarget,
    );
    if (!lexicalRoot) {
        return { kind: 'escape', path: resolvedTarget };
    }

    const relative = path.relative(lexicalRoot, resolvedTarget);
    const segments = relative === '' ? [] : relative.split(path.sep);
    let component = lexicalRoot;
    for (let index = 0; index <= segments.length; index += 1) {
        if (index > 0) {
            component = path.join(component, segments[index - 1]);
        }
        let componentStat;
        try {
            componentStat = await lstat(component);
        } catch (error) {
            return {
                kind: error?.code === 'ENOENT' ? 'missing' : 'unreadable',
                path: component,
            };
        }
        if (componentStat.isSymbolicLink()) {
            return { kind: 'symlink', path: component };
        }
        const isFinal = index === segments.length;
        if (!isFinal && !componentStat.isDirectory()) {
            return { kind: 'invalid', path: component };
        }
        if (
            isFinal &&
            ((expectedType === 'file' && !componentStat.isFile()) ||
                (expectedType === 'directory' &&
                    !componentStat.isDirectory()) ||
                (expectedType === 'file-or-directory' &&
                    !componentStat.isFile() &&
                    !componentStat.isDirectory()))
        ) {
            return { kind: 'invalid', path: component };
        }
    }

    let targetRealPath;
    try {
        targetRealPath = await realpath(resolvedTarget);
    } catch {
        return { kind: 'unreadable', path: resolvedTarget };
    }
    if (!isInside(candidateBoundary.realRoot, targetRealPath)) {
        return { kind: 'escape', path: resolvedTarget };
    }
    return { kind: 'ok', path: resolvedTarget, realPath: targetRealPath };
}

async function validateRolesRoot(rolesRoot, candidateBoundary, errors) {
    if (!rolesRoot) {
        return undefined;
    }

    const inspection = await inspectPathWithinCandidate(
        candidateBoundary,
        rolesRoot,
        'directory',
    );
    if (inspection.kind === 'escape') {
        errors.push(
            issue(
                'ROLES_ROOT_ESCAPE',
                rolesRoot,
                1,
                'The roles root must remain inside the trusted candidate root.',
            ),
        );
        return undefined;
    }
    if (inspection.kind === 'symlink') {
        errors.push(
            issue(
                'ROLES_ROOT_SYMLINK',
                inspection.path,
                1,
                'The roles root must not cross a symbolic-link component inside its candidate repository.',
            ),
        );
        return undefined;
    }
    if (inspection.kind === 'missing' || inspection.kind === 'unreadable') {
        errors.push(
            issue(
                'ROLES_ROOT_MISSING',
                inspection.path,
                1,
                'The roles root does not exist or cannot be read.',
            ),
        );
        return undefined;
    }
    if (inspection.kind === 'invalid') {
        errors.push(
            issue(
                'ROLES_ROOT_INVALID',
                inspection.path,
                1,
                'The roles root must be a regular readable directory.',
            ),
        );
        return undefined;
    }

    try {
        await readdir(rolesRoot);
    } catch {
        errors.push(
            issue(
                'ROLES_ROOT_MISSING',
                rolesRoot,
                1,
                'The roles root does not exist or cannot be read.',
            ),
        );
        return undefined;
    }

    return rolesRoot;
}

function maskMarkdownBlocks(text, { maskComments = false } = {}) {
    let fenceCharacter;
    let fenceLength = 0;
    const masked = text.split('');

    const maskRange = (start, end) => {
        for (let index = start; index < end; index += 1) {
            if (masked[index] !== '\n' && masked[index] !== '\r') {
                masked[index] = ' ';
            }
        }
    };

    for (let index = 0; index < text.length; ) {
        const atLineStart = index === 0 || text[index - 1] === '\n';
        if (fenceCharacter || atLineStart) {
            const lineBreak = text.indexOf('\n', index);
            const nextLine = lineBreak === -1
                ? text.length
                : lineBreak + 1;
            const rawLineEnd = lineBreak === -1
                ? text.length
                : lineBreak;
            const lineEnd =
                rawLineEnd > index && text[rawLineEnd - 1] === '\r'
                    ? rawLineEnd - 1
                    : rawLineEnd;
            const line = text.slice(index, lineEnd);

            if (fenceCharacter) {
                const closingFence = line.match(
                    /^ {0,3}(`{3,}|~{3,})[ \t]*$/,
                );
                maskRange(index, nextLine);
                if (
                    closingFence &&
                    closingFence[1][0] === fenceCharacter &&
                    closingFence[1].length >= fenceLength
                ) {
                    fenceCharacter = undefined;
                    fenceLength = 0;
                }
                index = nextLine;
                continue;
            }

            const fence = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
            if (
                fence &&
                (fence[1][0] === '~' || !fence[2].includes('`'))
            ) {
                fenceCharacter = fence[1][0];
                fenceLength = fence[1].length;
                maskRange(index, nextLine);
                index = nextLine;
                continue;
            }

            if (line.startsWith('<!--')) {
                const commentStart = index;
                const closingStart = text.indexOf(
                    '-->',
                    commentStart + 4,
                );
                const end = closingStart === -1
                    ? text.length
                    : closingStart + 3;
                if (maskComments) {
                    maskRange(commentStart, end);
                }
                index = end;
                continue;
            }
        }

        if (
            text.startsWith('<!--', index) &&
            !isEscapedMarkdownCharacter(text, index) &&
            (index === 0 || text[index - 1] === '\n')
        ) {
            const closingStart = text.indexOf('-->', index + 4);
            const end = closingStart === -1
                ? text.length
                : closingStart + 3;
            if (maskComments) {
                maskRange(index, end);
            }
            index = end;
            continue;
        }

        const codeSpan = findInlineCodeSpan(text, index);
        if (codeSpan) {
            index = codeSpan.end ?? index + codeSpan.openingLength;
            continue;
        }
        index += 1;
    }

    return masked.join('');
}

function maskFencedMarkdown(text) {
    return maskMarkdownBlocks(text);
}

function maskHtmlComments(text) {
    return maskMarkdownBlocks(text, { maskComments: true });
}

function findInlineCodeSpan(text, index) {
    if (
        text[index] !== '`' ||
        isEscapedMarkdownCharacter(text, index)
    ) {
        return undefined;
    }
    let openingLength = 1;
    while (text[index + openingLength] === '`') {
        openingLength += 1;
    }

    for (let cursor = index + openingLength; cursor < text.length; ) {
        if (text[cursor] === '\n' || text[cursor] === '\r') {
            return { end: undefined, openingLength };
        }
        if (text[cursor] !== '`') {
            cursor += 1;
            continue;
        }
        let closingLength = 1;
        while (text[cursor + closingLength] === '`') {
            closingLength += 1;
        }
        if (closingLength === openingLength) {
            return {
                end: cursor + openingLength,
                openingLength,
            };
        }
        cursor += closingLength;
    }
    return { end: undefined, openingLength };
}

function findUnsupportedInlineCodeRuns(text) {
    const unsupported = [];
    for (let index = 0; index < text.length; index += 1) {
        const codeSpan = findInlineCodeSpan(text, index);
        if (!codeSpan) {
            continue;
        }
        if (codeSpan.end) {
            index = codeSpan.end - 1;
            continue;
        }
        const multilineEnd = findLaterBacktickRun(
            text,
            index + codeSpan.openingLength,
            codeSpan.openingLength,
        );
        if (!multilineEnd) {
            index += codeSpan.openingLength - 1;
            continue;
        }
        if (
            /\]\(|\]:|<file:/i.test(
                text.slice(
                    index + codeSpan.openingLength,
                    multilineEnd.start,
                ),
            )
        ) {
            unsupported.push({ index });
        }
        index = multilineEnd.end - 1;
    }
    return unsupported;
}

function findLaterBacktickRun(text, start, expectedLength) {
    for (let cursor = start; cursor < text.length; ) {
        if (text[cursor] !== '`') {
            cursor += 1;
            continue;
        }
        let length = 1;
        while (text[cursor + length] === '`') {
            length += 1;
        }
        if (length === expectedLength) {
            return { start: cursor, end: cursor + length };
        }
        cursor += length;
    }
    return undefined;
}

function maskInlineCodeSpans(text) {
    const masked = text.split('');
    for (let index = 0; index < text.length; index += 1) {
        if (
            text.startsWith('<!--', index) &&
            !isEscapedMarkdownCharacter(text, index) &&
            (index === 0 || text[index - 1] === '\n')
        ) {
            const closingStart = text.indexOf('-->', index + 4);
            index = closingStart === -1
                ? text.length - 1
                : closingStart + 2;
            continue;
        }
        const codeSpan = findInlineCodeSpan(text, index);
        if (!codeSpan?.end) {
            if (codeSpan) {
                index += codeSpan.openingLength - 1;
            }
            continue;
        }
        const end = codeSpan.end;
        for (let cursor = index; cursor < end; cursor += 1) {
            if (masked[cursor] !== '\n' && masked[cursor] !== '\r') {
                masked[cursor] = ' ';
            }
        }
        index = end - 1;
    }
    return masked.join('');
}

function findUnsupportedHtmlComments(text) {
    const visibleText = maskFencedMarkdown(text);
    const unsupported = [];
    for (let index = 0; index < visibleText.length; index += 1) {
        const codeSpan = findInlineCodeSpan(visibleText, index);
        if (codeSpan?.end) {
            index = codeSpan.end - 1;
            continue;
        }
        if (
            !visibleText.startsWith('<!--', index) ||
            isEscapedMarkdownCharacter(visibleText, index)
        ) {
            continue;
        }
        const closingStart = visibleText.indexOf('-->', index + 4);
        const end = closingStart === -1
            ? visibleText.length
            : closingStart + 3;
        if (index !== 0 && visibleText[index - 1] !== '\n') {
            unsupported.push({ index });
        }
        index = end - 1;
    }
    return unsupported;
}

function recordUnsupportedHtmlComments(filePath, text, errors) {
    for (const unsupportedComment of findUnsupportedHtmlComments(text)) {
        const line = lineNumberAt(text, unsupportedComment.index);
        if (
            errors.some(
                (error) =>
                    error.code === 'MARKDOWN_HTML_COMMENT_UNSUPPORTED' &&
                    error.file === path.resolve(filePath) &&
                    error.line === line,
            )
        ) {
            continue;
        }
        errors.push(
            issue(
                'MARKDOWN_HTML_COMMENT_UNSUPPORTED',
                filePath,
                line,
                'Only column-zero HTML comments can mask Markdown content; indented, inline, and container comments are unsupported.',
            ),
        );
    }
}

async function symlinkTargetsDirectory(filePath) {
    try {
        return (await stat(filePath)).isDirectory();
    } catch {
        return false;
    }
}

function recordMarkdownTreeSymlink(filePath, errors, seenSymlinks) {
    const resolvedPath = path.resolve(filePath);
    if (
        !errors ||
        seenSymlinks.has(resolvedPath) ||
        errors.some(
            (error) =>
                error.code === 'MARKDOWN_TREE_SYMLINK' &&
                error.file === resolvedPath,
        )
    ) {
        return;
    }
    seenSymlinks.add(resolvedPath);
    errors.push(
        issue(
            'MARKDOWN_TREE_SYMLINK',
            filePath,
            1,
            'Markdown skill trees must use regular Markdown files and directories, not symbolic links.',
        ),
    );
}

function recordMarkdownTreeUnreadable(
    filePath,
    errors,
    line,
    message,
) {
    if (!errors) {
        return;
    }
    const resolvedPath = path.resolve(filePath);
    if (
        errors.some(
            (error) =>
                error.code === 'MARKDOWN_TREE_UNREADABLE' &&
                error.file === resolvedPath,
        )
    ) {
        return;
    }
    errors.push(
        issue(
            'MARKDOWN_TREE_UNREADABLE',
            filePath,
            line,
            message,
        ),
    );
}

async function readInputFile(filePath, errors, message, encoding) {
    try {
        return await readFile(filePath, encoding);
    } catch {
        recordMarkdownTreeUnreadable(
            filePath,
            errors,
            1,
            message,
        );
        return undefined;
    }
}

async function listMarkdownFiles(
    rootPath,
    errors,
    seenSymlinks = new Set(),
) {
    const files = [];

    async function visit(directory) {
        let entries;
        try {
            entries = await readdir(directory, { withFileTypes: true });
        } catch {
            recordMarkdownTreeUnreadable(
                directory,
                errors,
                1,
                'Markdown skill tree directory cannot be read.',
            );
            return;
        }
        for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
            const entryPath = path.join(directory, entry.name);
            if (entry.isSymbolicLink()) {
                if (
                    entry.name.endsWith('.md') ||
                    (await symlinkTargetsDirectory(entryPath))
                ) {
                    recordMarkdownTreeSymlink(
                        entryPath,
                        errors,
                        seenSymlinks,
                    );
                }
            } else if (entry.isDirectory()) {
                await visit(entryPath);
            } else if (entry.isFile() && entry.name.endsWith('.md')) {
                files.push(entryPath);
            }
        }
    }

    await visit(rootPath);
    return files;
}

function parseRuleBlocks(filePath, text, errors) {
    const lines = maskFencedMarkdown(text).split(/\r?\n/);
    const headings = [];

    for (let index = 0; index < lines.length; index += 1) {
        if (!lines[index].startsWith('## ')) {
            continue;
        }
        const match = lines[index].match(RULE_HEADING);
        if (!match) {
            errors.push(
                issue(
                    'RULE_HEADING_INVALID',
                    filePath,
                    index + 1,
                    'Rule headings must match "## PREFIX-NNN — Imperative title".',
                ),
            );
            continue;
        }
        headings.push({
            id: match[1],
            title: match[2],
            lineIndex: index,
        });
    }

    if (headings.length === 0) {
        errors.push(
            issue(
                'RULE_PACK_EMPTY',
                filePath,
                1,
                'A routed rule pack must contain at least one valid rule.',
            ),
        );
        return [];
    }

    return headings.map((heading, index) => {
        const next = headings[index + 1];
        const end = next ? next.lineIndex : lines.length;
        const blockLines = lines.slice(heading.lineIndex, end);
        return {
            ...heading,
            file: filePath,
            line: heading.lineIndex + 1,
            prefix: heading.id.split('-')[0],
            text: blockLines.join('\n'),
        };
    });
}

function validateRuleBlock(rule, errors) {
    const values = new Map();
    const sectionMatches = new Map();

    for (const field of METADATA_FIELDS) {
        const escaped = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const expression = new RegExp(
            `^- \\*\\*${escaped}:\\*\\*[ \\t]*(.*)$`,
            'gm',
        );
        const matches = [...rule.text.matchAll(expression)];
        if (matches.length !== 1) {
            errors.push(
                issue(
                    'RULE_METADATA_COUNT',
                    rule.file,
                    rule.line,
                    `${rule.id} must contain metadata field "${field}" exactly once; found ${matches.length}.`,
                ),
            );
        } else {
            values.set(field, matches[0][1].trim());
        }
    }

    for (const section of REQUIRED_SECTIONS) {
        const escaped = section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const expression = new RegExp(`^\\*\\*${escaped}\\*\\*$`, 'gm');
        const matches = [...rule.text.matchAll(expression)];
        if (matches.length !== 1) {
            errors.push(
                issue(
                    'RULE_SECTION_COUNT',
                    rule.file,
                    rule.line,
                    `${rule.id} must contain section "${section}" exactly once; found ${matches.length}.`,
                ),
            );
        } else {
            sectionMatches.set(section, matches[0]);
        }
    }

    if (sectionMatches.size === REQUIRED_SECTIONS.length) {
        for (let index = 0; index < REQUIRED_SECTIONS.length; index += 1) {
            const section = REQUIRED_SECTIONS[index];
            const current = sectionMatches.get(section);
            const nextSection = REQUIRED_SECTIONS[index + 1];
            const next = nextSection
                ? sectionMatches.get(nextSection)
                : undefined;
            if (next && current.index >= next.index) {
                errors.push(
                    issue(
                        'RULE_SECTION_ORDER',
                        rule.file,
                        rule.line,
                        `${rule.id} section "${section}" must precede "${nextSection}".`,
                    ),
                );
                continue;
            }
            const bodyStart = current.index + current[0].length;
            const bodyEnd = next ? next.index : rule.text.length;
            if (rule.text.slice(bodyStart, bodyEnd).trim() === '') {
                errors.push(
                    issue(
                        'RULE_SECTION_EMPTY',
                        rule.file,
                        rule.line,
                        `${rule.id} section "${section}" must have a nonempty body.`,
                    ),
                );
            }
        }
    }

    const classification = values.get('Classification');
    if (classification !== undefined && !CLASSIFICATIONS.has(classification)) {
        errors.push(
            issue(
                'RULE_CLASSIFICATION_INVALID',
                rule.file,
                rule.line,
                `${rule.id} has unsupported classification "${classification}".`,
            ),
        );
    }

    const severity = values.get('Default severity');
    if (severity !== undefined && !SEVERITIES.has(severity)) {
        errors.push(
            issue(
                'RULE_SEVERITY_INVALID',
                rule.file,
                rule.line,
                `${rule.id} has unsupported default severity "${severity}".`,
            ),
        );
    }

    for (const field of ['Tags', 'Applies when']) {
        if (values.has(field) && values.get(field) === '') {
            errors.push(
                issue(
                    'RULE_METADATA_EMPTY',
                    rule.file,
                    rule.line,
                    `${rule.id} metadata field "${field}" must be nonempty.`,
                ),
            );
        }
    }

    const tags = values.get('Tags');
    if (tags) {
        for (const token of tags.split(',')) {
            const normalized = token.trim();
            if (normalized === '' || !TAG_TOKEN.test(normalized)) {
                errors.push(
                    issue(
                        'RULE_TAG_INVALID',
                        rule.file,
                        rule.line,
                        `${rule.id} tag ${JSON.stringify(normalized)} must be a nonempty alphanumeric token with optional internal hyphens.`,
                    ),
                );
            }
        }
    }
}

function parseIndexRoutes(indexPath, text, errors) {
    const routes = [];
    recordUnsupportedHtmlComments(indexPath, text, errors);
    const visibleText = maskHtmlComments(text);
    const lines = visibleText.split('\n');
    const linkScanLines = maskInlineCodeSpans(visibleText).split('\n');

    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        const linkScanLine = linkScanLines[index];
        if (!linkScanLine.startsWith('|')) {
            continue;
        }
        const linkDestinations = [...linkScanLine.matchAll(MARKDOWN_LINK)]
            .filter((match) => !match[0].startsWith('!'))
            .map((match) => {
                const targetStart =
                    match.index + match[0].lastIndexOf('](') + 2;
                return parseMarkdownDestination(
                    line.slice(targetStart, targetStart + match[1].length),
                );
            });
        const invalidPackLink = linkDestinations.find(
            (destination) =>
                destination.kind !== 'ok' &&
                /(?:^|\/)[^/]+\.md(?:#.*)?$/.test(
                    destination.normalizedTarget,
                ),
        );
        const packLink = linkDestinations.find(
            (destination) =>
                destination.kind === 'ok' &&
                /(?:^|\/)[^/]+\.md$/.test(destination.target),
        );
        const prefixes = [...line.matchAll(ROUTE_PATTERN)].map(
            (match) => match[1],
        );
        if (invalidPackLink) {
            const unsupported = invalidPackLink.kind === 'unsupported';
            errors.push(
                issue(
                    unsupported
                        ? 'INDEX_ROUTE_TARGET_UNSUPPORTED'
                        : 'INDEX_ROUTE_TARGET_INVALID',
                    indexPath,
                    index + 1,
                    unsupported
                        ? `Rule-index link uses an unsupported destination form: ${invalidPackLink.normalizedTarget}`
                        : `Rule-index link is not valid URI text: ${invalidPackLink.normalizedTarget}`,
                ),
            );
            continue;
        }
        if (!packLink && prefixes.length === 0) {
            continue;
        }
        if (!packLink || prefixes.length === 0) {
            errors.push(
                issue(
                    'INDEX_ROUTE_INVALID',
                    indexPath,
                    index + 1,
                    'Each rule-index route row must name at least one PREFIX-* and one rule-pack link.',
                ),
            );
            continue;
        }
        routes.push({
            prefixes,
            target: packLink.target,
            line: index + 1,
        });
    }

    return routes;
}

async function validateIndex(
    standardsRoot,
    ruleFiles,
    rules,
    errors,
) {
    const referencesRoot = path.join(standardsRoot, 'references');
    const indexPath = path.join(referencesRoot, 'rule-index.md');
    let referencesRealPath;
    try {
        referencesRealPath = await realpath(referencesRoot);
    } catch {
        referencesRealPath = undefined;
    }
    const indexInspection = referencesRealPath
        ? await inspectPathWithinCandidate(
              { realRoot: referencesRealPath },
              indexPath,
              'file',
          )
        : { kind: 'missing', path: referencesRoot };
    if (indexInspection.kind === 'symlink') {
        errors.push(
            issue(
                'INDEX_SYMLINK',
                indexInspection.path,
                1,
                'The rule index must not cross a symbolic-link component.',
            ),
        );
        return;
    }
    if (indexInspection.kind !== 'ok') {
        errors.push(
            issue(
                'INDEX_MISSING',
                indexInspection.path,
                1,
                'The standards package must contain references/rule-index.md.',
            ),
        );
        return;
    }

    const text = await readInputFile(
        indexPath,
        errors,
        'Rule index cannot be read.',
        'utf8',
    );
    if (text === undefined) {
        return;
    }
    const routes = parseIndexRoutes(indexPath, text, errors);
    const actualPrefixes = new Set(rules.map((rule) => rule.prefix));
    const actualPackPaths = new Set(ruleFiles.map((file) => path.resolve(file)));
    const linkedPackPaths = new Set();
    const routedPackPrefixes = new Set();
    const routedPrefixes = new Map();

    for (const route of routes) {
        const targetPath = path.resolve(path.dirname(indexPath), route.target);
        linkedPackPaths.add(targetPath);
        if (!isInside(path.dirname(indexPath), targetPath)) {
            errors.push(
                issue(
                    'INDEX_PACK_ESCAPE',
                    indexPath,
                    route.line,
                    `Rule-pack link escapes the references directory: ${route.target}`,
                ),
            );
        } else {
            const packInspection = await inspectPathWithinCandidate(
                { realRoot: referencesRealPath },
                targetPath,
                'file',
            );
            if (packInspection.kind === 'symlink') {
                errors.push(
                    issue(
                        'INDEX_PACK_SYMLINK',
                        indexPath,
                        route.line,
                        `Rule-pack link crosses a symbolic-link component: ${route.target}`,
                    ),
                );
            } else if (packInspection.kind === 'escape') {
                errors.push(
                    issue(
                        'INDEX_PACK_ESCAPE',
                        indexPath,
                        route.line,
                        `Rule-pack link resolves outside the references directory: ${route.target}`,
                    ),
                );
            } else if (packInspection.kind !== 'ok') {
                errors.push(
                    issue(
                        'INDEX_PACK_MISSING',
                        indexPath,
                        route.line,
                        `Rule-pack link does not resolve: ${route.target}`,
                    ),
                );
            }
        }

        for (const prefix of route.prefixes) {
            const previousRoute = routedPrefixes.get(prefix);
            if (previousRoute) {
                errors.push(
                    issue(
                        'INDEX_ROUTE_DUPLICATE',
                        indexPath,
                        route.line,
                        `Route ${prefix}-* is declared more than once (first at line ${previousRoute.line} for ${previousRoute.target}).`,
                    ),
                );
            } else {
                routedPrefixes.set(prefix, {
                    line: route.line,
                    target: route.target,
                });
            }
            if (!actualPrefixes.has(prefix)) {
                errors.push(
                    issue(
                        'INDEX_ROUTE_EMPTY',
                        indexPath,
                        route.line,
                        `Route ${prefix}-* does not resolve to any rule ID.`,
                    ),
                );
            } else if (
                !rules.some(
                    (rule) =>
                        path.resolve(rule.file) === targetPath &&
                        rule.prefix === prefix,
                )
            ) {
                errors.push(
                    issue(
                        'INDEX_ROUTE_PACK_MISMATCH',
                        indexPath,
                        route.line,
                        `Route ${prefix}-* does not resolve inside linked pack ${route.target}.`,
                    ),
                );
            } else {
                routedPackPrefixes.add(`${targetPath}\0${prefix}`);
            }
        }
    }

    for (const rule of rules) {
        const routeKey = `${path.resolve(rule.file)}\0${rule.prefix}`;
        if (!routedPackPrefixes.has(routeKey)) {
            errors.push(
                issue(
                    'RULE_PREFIX_UNROUTED',
                    rule.file,
                    rule.line,
                    `Rule prefix ${rule.prefix}-* is not routed to ${path.basename(rule.file)} by rule-index.md.`,
                ),
            );
        }
    }

    for (const packPath of [...actualPackPaths].sort()) {
        if (!linkedPackPaths.has(packPath)) {
            errors.push(
                issue(
                    'RULE_PACK_UNROUTED',
                    packPath,
                    1,
                    'Rule pack is not linked from rule-index.md.',
                ),
            );
        }
    }
}

function normalizeMarkdownTarget(rawTarget) {
    const trimmed = rawTarget.trim();
    if (trimmed.startsWith('<')) {
        const end = trimmed.indexOf('>');
        return end === -1 ? trimmed : trimmed.slice(1, end);
    }
    return trimmed.split(/\s+/)[0];
}

function parseMarkdownDestination(rawTarget) {
    const normalizedTarget = normalizeMarkdownTarget(rawTarget);
    if (
        normalizedTarget.includes('\\') ||
        MARKDOWN_ENTITY_REFERENCE.test(normalizedTarget)
    ) {
        return {
            kind: 'unsupported',
            normalizedTarget,
        };
    }
    try {
        return {
            kind: 'ok',
            normalizedTarget,
            target: decodeURIComponent(normalizedTarget).split('#')[0],
        };
    } catch {
        return {
            kind: 'invalid',
            normalizedTarget,
        };
    }
}

function isEscapedMarkdownCharacter(text, index) {
    let backslashes = 0;
    for (
        let cursor = index - 1;
        cursor >= 0 && text[cursor] === '\\';
        cursor -= 1
    ) {
        backslashes += 1;
    }
    return backslashes % 2 === 1;
}

function findBalancedMarkdownDelimiter(text, start, opening, closing) {
    let depth = 1;
    for (let cursor = start + 1; cursor < text.length; cursor += 1) {
        if (text[cursor] === '\\') {
            cursor += 1;
            continue;
        }
        if (text[cursor] === opening) {
            depth += 1;
        } else if (text[cursor] === closing) {
            depth -= 1;
            if (depth === 0) {
                return cursor;
            }
        }
    }
    return undefined;
}

function findInlineMarkdownTargets(scanText, sourceText) {
    const targets = [];
    for (let index = 0; index < scanText.length; index += 1) {
        if (
            scanText[index] !== ']' ||
            scanText[index + 1] !== '(' ||
            isEscapedMarkdownCharacter(scanText, index)
        ) {
            continue;
        }
        const destinationEnd = findBalancedMarkdownDelimiter(
            sourceText,
            index + 1,
            '(',
            ')',
        );
        if (destinationEnd === undefined) {
            continue;
        }
        targets.push({
            index,
            rawTarget: sourceText.slice(index + 2, destinationEnd),
        });
    }
    return targets;
}

function isSameLineFootnoteDefinition(visibleText, separatorIndex) {
    const lineStart = visibleText.lastIndexOf('\n', separatorIndex) + 1;
    const nextLineBreak = visibleText.indexOf('\n', separatorIndex);
    const lineEnd = nextLineBreak === -1
        ? visibleText.length
        : nextLineBreak;
    const line = visibleText.slice(lineStart, lineEnd).replace(/\r$/, '');
    const separatorOffset = separatorIndex - lineStart;
    const prefix = line.slice(0, separatorOffset + 2);
    const footnote = prefix.match(/\[\^[^\]\r\n]+\]:$/);
    if (!footnote || line.slice(separatorOffset + 2).trim() === '') {
        return false;
    }
    const openingIndex = lineStart + prefix.lastIndexOf('[^');
    return !isEscapedMarkdownCharacter(visibleText, openingIndex);
}

function findUnsupportedReferenceDefinitions(visibleText) {
    const definitions = [];
    for (let index = 0; index < visibleText.length - 1; index += 1) {
        if (
            visibleText[index] === ']' &&
            visibleText[index + 1] === ':' &&
            !isEscapedMarkdownCharacter(visibleText, index) &&
            !isSameLineFootnoteDefinition(visibleText, index)
        ) {
            definitions.push({ index });
        }
    }
    return definitions;
}

function findMarkdownTargets(scanText, sourceText) {
    const targets = [
        ...findInlineMarkdownTargets(scanText, sourceText),
        ...[...sourceText.matchAll(MARKDOWN_FILE_AUTOLINK)]
            .filter(
                (match) =>
                    scanText[match.index] === '<' &&
                    !isEscapedMarkdownCharacter(sourceText, match.index),
            )
            .map((match) => ({
                index: match.index,
                rawTarget: sourceText.slice(
                    match.index + 1,
                    match.index + match[0].length - 1,
                ),
            })),
    ];
    return targets.sort((a, b) => a.index - b.index);
}

async function validateMarkdownTree(skillRoot, seenFiles, errors) {
    const topLevelSkillPath = path.join(skillRoot, 'SKILL.md');
    if (await isSymbolicLink(topLevelSkillPath)) {
        errors.push(
            issue(
                'MARKDOWN_SKILL_ROOT_SYMLINK',
                topLevelSkillPath,
                1,
                'A skill root must use a regular top-level SKILL.md file, not a symbolic link.',
            ),
        );
        return;
    }
    if (!(await isFile(topLevelSkillPath))) {
        return;
    }
    let rootRealPath;
    try {
        rootRealPath = await realpath(skillRoot);
    } catch {
        recordMarkdownTreeUnreadable(
            skillRoot,
            errors,
            1,
            'Markdown skill tree root cannot be resolved.',
        );
        return;
    }
    const files = await listMarkdownFiles(skillRoot, errors);

    for (const filePath of files) {
        const resolvedFile = path.resolve(filePath);
        if (seenFiles.has(resolvedFile)) {
            continue;
        }
        seenFiles.add(resolvedFile);
        let text;
        try {
            text = await readFile(filePath, 'utf8');
        } catch {
            recordMarkdownTreeUnreadable(
                filePath,
                errors,
                1,
                'Markdown skill tree file cannot be read.',
            );
            continue;
        }
        recordUnsupportedHtmlComments(filePath, text, errors);
        const visibleText = maskHtmlComments(text);
        const linkScanText = maskInlineCodeSpans(visibleText);
        for (const unsupportedCode of findUnsupportedInlineCodeRuns(
            visibleText,
        )) {
            errors.push(
                issue(
                    'MARKDOWN_INLINE_CODE_UNSUPPORTED',
                    filePath,
                    lineNumberAt(text, unsupportedCode.index),
                    'Multiline inline code cannot contain link-like Markdown; close the code span on the same physical line.',
                ),
            );
        }
        for (const definition of findUnsupportedReferenceDefinitions(
            linkScanText,
        )) {
            errors.push(
                issue(
                    'MARKDOWN_REFERENCE_UNSUPPORTED',
                    filePath,
                    lineNumberAt(text, definition.index),
                    'Reference-style Markdown link definitions are unsupported; use inline links.',
                ),
            );
        }
        for (const markdownTarget of findMarkdownTargets(
            linkScanText,
            visibleText,
        )) {
            const destination = parseMarkdownDestination(
                markdownTarget.rawTarget,
            );
            const targetLine = lineNumberAt(text, markdownTarget.index);
            if (destination.kind === 'unsupported') {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_UNSUPPORTED',
                        filePath,
                        targetLine,
                        `Markdown link destinations cannot use backslash escapes or entity references: ${destination.normalizedTarget}`,
                    ),
                );
                continue;
            }
            if (destination.kind === 'invalid') {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_INVALID',
                        filePath,
                        targetLine,
                        `Markdown link is not valid URI text: ${destination.normalizedTarget}`,
                    ),
                );
                continue;
            }
            const target = destination.target;
            if (
                target === '' ||
                target.startsWith('//')
            ) {
                continue;
            }
            if (/^file:/i.test(target)) {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_ESCAPE',
                        filePath,
                        targetLine,
                        `Local file URI is not allowed in a Markdown skill tree: ${target}`,
                    ),
                );
                continue;
            }
            if (/^[a-z][a-z0-9+.-]*:/i.test(target)) {
                continue;
            }
            const candidate = path.resolve(path.dirname(filePath), target);
            if (!isInside(skillRoot, candidate)) {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_ESCAPE',
                        filePath,
                        targetLine,
                        `Relative Markdown link escapes its skill root: ${target}`,
                    ),
                );
                continue;
            }
            const inspection = await inspectPathWithinCandidate(
                { realRoot: rootRealPath },
                candidate,
                'file-or-directory',
            );
            if (inspection.kind === 'symlink') {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_SYMLINK',
                        filePath,
                        targetLine,
                        `Relative Markdown link crosses a symbolic-link component: ${target}`,
                    ),
                );
                continue;
            }
            if (inspection.kind === 'escape') {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_ESCAPE',
                        filePath,
                        targetLine,
                        `Relative Markdown link resolves outside its skill root: ${target}`,
                    ),
                );
                continue;
            }
            if (inspection.kind === 'missing') {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_MISSING',
                        filePath,
                        targetLine,
                        `Relative Markdown link does not resolve: ${target}`,
                    ),
                );
                continue;
            }
            if (inspection.kind === 'invalid') {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_INVALID',
                        filePath,
                        targetLine,
                        `Relative Markdown link crosses a non-directory path component: ${target}`,
                    ),
                );
                continue;
            }
            if (inspection.kind === 'unreadable') {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_UNREADABLE',
                        filePath,
                        targetLine,
                        `Relative Markdown link target cannot be inspected: ${target}`,
                    ),
                );
                continue;
            }
            if (!isInside(rootRealPath, inspection.realPath)) {
                errors.push(
                    issue(
                        'MARKDOWN_LINK_ESCAPE',
                        filePath,
                        targetLine,
                        `Relative Markdown link resolves outside its skill root: ${target}`,
                    ),
                );
            }
        }
    }
}

async function validateMarkdownLinks(standardsRoot, rolesRoot, errors) {
    const seenFiles = new Set();
    await validateMarkdownTree(standardsRoot, seenFiles, errors);

    if (!rolesRoot) {
        return;
    }
    const topLevelRoleSkillPath = path.join(rolesRoot, 'SKILL.md');
    if (
        !(await isFile(topLevelRoleSkillPath)) &&
        !(await isSymbolicLink(topLevelRoleSkillPath))
    ) {
        let entries;
        try {
            entries = await readdir(rolesRoot, { withFileTypes: true });
        } catch {
            errors.push(
                issue(
                    'ROLES_ROOT_MISSING',
                    rolesRoot,
                    1,
                    'The roles root does not exist or cannot be read.',
                ),
            );
            return;
        }
        for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
            const entryPath = path.join(rolesRoot, entry.name);
            if (entry.isSymbolicLink()) {
                recordMarkdownTreeSymlink(entryPath, errors, new Set());
            } else if (entry.isDirectory()) {
                await validateMarkdownTree(
                    entryPath,
                    seenFiles,
                    errors,
                );
            }
        }
    } else {
        await validateMarkdownTree(rolesRoot, seenFiles, errors);
    }
}

async function collectCitationFiles(standardsRoot, rolesRoot, errors) {
    const files = await listMarkdownFiles(standardsRoot, errors);

    if (rolesRoot) {
        if (await isFile(path.join(rolesRoot, 'SKILL.md'))) {
            files.push(...(await listMarkdownFiles(rolesRoot, errors)));
        } else if (existsSync(rolesRoot)) {
            let entries;
            try {
                entries = await readdir(rolesRoot, { withFileTypes: true });
            } catch {
                return [...new Set(files.map((file) => path.resolve(file)))];
            }
            for (const entry of entries.sort((a, b) =>
                a.name.localeCompare(b.name),
            )) {
                const skillRoot = path.join(rolesRoot, entry.name);
                if (entry.isSymbolicLink()) {
                    recordMarkdownTreeSymlink(
                        skillRoot,
                        errors,
                        new Set(),
                    );
                } else if (
                    entry.isDirectory() &&
                    (await isFile(path.join(skillRoot, 'SKILL.md')))
                ) {
                    files.push(
                        ...(await listMarkdownFiles(skillRoot, errors)),
                    );
                }
            }
        }
    }

    return [...new Set(files.map((file) => path.resolve(file)))];
}

async function validateCitations(
    standardsRoot,
    rolesRoot,
    knownRuleIds,
    errors,
) {
    for (const filePath of await collectCitationFiles(
        standardsRoot,
        rolesRoot,
        errors,
    )) {
        if (!(await isFile(filePath))) {
            continue;
        }
        let text;
        try {
            text = await readFile(filePath, 'utf8');
        } catch {
            recordMarkdownTreeUnreadable(
                filePath,
                errors,
                1,
                'Markdown skill tree file cannot be read.',
            );
            continue;
        }
        const visibleText = maskFencedMarkdown(text);
        for (const match of visibleText.matchAll(RULE_CITATION)) {
            if (
                knownRuleIds.has(match[1]) ||
                NON_RULE_IDENTIFIERS.has(match[1])
            ) {
                continue;
            }
            errors.push(
                issue(
                    'RULE_CITATION_UNKNOWN',
                    filePath,
                    lineNumberAt(text, match.index),
                    `Explicit rule citation does not resolve: ${match[1]}`,
                ),
            );
        }
    }
}

async function validateProfile(
    profilePath,
    rules,
    appExtensionPackPaths,
    errors,
    candidateBoundary,
) {
    if (!profilePath) {
        if (appExtensionPackPaths.length > 0) {
            errors.push(
                issue(
                    'APP_EXTENSION_PROFILE_REQUIRED',
                    appExtensionPackPaths[0],
                    1,
                    'Application extension packs require an explicit application profile path.',
                ),
            );
        }
        return;
    }
    const inspection = await inspectPathWithinCandidate(
        candidateBoundary,
        profilePath,
        'file',
    );
    if (inspection.kind === 'escape') {
        errors.push(
            issue(
                'PROFILE_ESCAPE',
                profilePath,
                1,
                'The application profile must remain inside the trusted candidate root.',
            ),
        );
        return;
    }
    if (inspection.kind === 'symlink') {
        errors.push(
            issue(
                'PROFILE_SYMLINK',
                inspection.path,
                1,
                'The application profile must not cross a symbolic-link component.',
            ),
        );
        return;
    }
    if (inspection.kind !== 'ok') {
        errors.push(
            issue(
                'PROFILE_MISSING',
                inspection.path,
                1,
                'The requested application profile does not exist.',
            ),
        );
        return;
    }
    const profileText = await readInputFile(
        profilePath,
        errors,
        'Application profile cannot be read.',
        'utf8',
    );
    if (profileText === undefined) {
        return;
    }
    recordUnsupportedHtmlComments(profilePath, profileText, errors);
    const visibleProfileText = maskHtmlComments(profileText);
    const declarations = [
        ...visibleProfileText.matchAll(PROFILE_EXTENSION_FIELD),
    ];
    const declaredPrefixes = new Set();

    if (declarations.length > 1) {
        errors.push(
            issue(
                'PROFILE_EXTENSION_DECLARATION_COUNT',
                profilePath,
                lineNumberAt(profileText, declarations[1].index),
                'Profile must contain at most one "Hosanna app-extension prefixes" declaration.',
            ),
        );
    }

    if (declarations.length === 1) {
        const declaration = declarations[0];
        const values = declaration[1]
            .split(',')
            .map((value) => value.trim());
        if (values.length === 0) {
            errors.push(
                issue(
                    'PROFILE_EXTENSION_DECLARATION_INVALID',
                    profilePath,
                    lineNumberAt(profileText, declaration.index),
                    'Hosanna app-extension prefixes must list one or more exact PREFIX-* values.',
                ),
            );
        }
        for (const value of values) {
            const match = value.match(/^([A-Z][A-Z0-9]*)-\*$/);
            if (!match) {
                errors.push(
                    issue(
                        'PROFILE_EXTENSION_DECLARATION_INVALID',
                        profilePath,
                        lineNumberAt(profileText, declaration.index),
                        `Invalid app-extension prefix "${value}"; use exact PREFIX-* values separated by commas.`,
                    ),
                );
                continue;
            }
            declaredPrefixes.add(match[1]);
        }
    }

    const extensionPrefixes = new Set(
        rules
            .filter((rule) => rule.appExtensionPack)
            .map((rule) => rule.prefix),
    );

    for (const prefix of [...extensionPrefixes].sort()) {
        if (!declaredPrefixes.has(prefix)) {
            const firstRule = rules.find((rule) => rule.prefix === prefix);
            errors.push(
                issue(
                    'APP_EXTENSION_NOT_OPTED_IN',
                    profilePath,
                    1,
                    `Profile does not explicitly opt into application extension prefix ${prefix}-* from ${path.basename(firstRule.file)}.`,
                ),
            );
        }
    }

    for (const prefix of [...declaredPrefixes].sort()) {
        if (!extensionPrefixes.has(prefix)) {
            errors.push(
                issue(
                    'PROFILE_EXTENSION_PREFIX_UNKNOWN',
                    profilePath,
                    lineNumberAt(profileText, declarations[0].index),
                    `Profile opts into ${prefix}-*, but no app-extension rule pack declares that prefix.`,
                ),
            );
        }
    }
}

function parsePolicyScalar(rawValue) {
    const value = rawValue.trim();
    if (value === '') {
        return { supported: true, value };
    }
    if (/^"[^"\\]*"$/.test(value) || /^'[^']*'$/.test(value)) {
        return { supported: true, value: value.slice(1, -1) };
    }
    const lowerValue = value.toLowerCase();
    if (
        ['null', '~', 'true', 'false', '.inf', '+.inf', '-.inf', '.nan'].includes(
            lowerValue,
        ) || Number.isFinite(Number(value))
    ) {
        return { supported: false };
    }
    if (
        value.startsWith('"') ||
        value.startsWith("'") ||
        /[[\]{}]/.test(value) ||
        /^[&*!|>@`]/.test(value) ||
        /:\s/.test(value) ||
        /\s#/.test(value)
    ) {
        return { supported: false };
    }
    return { supported: true, value };
}

function parsePolicy(text, policyPath, errors) {
    const skills = new Map();
    const phaseSkills = new Map();
    const seenSections = new Set();
    let section;
    let currentSkill;
    let currentCollection;
    let currentPhase;
    const initialErrorCount = errors.length;

    function syntaxError(code, line, message) {
        errors.push(issue(code, policyPath, line, message));
    }

    function resetNestedState() {
        currentSkill = undefined;
        currentCollection = undefined;
        currentPhase = undefined;
    }

    function addListItem(collection, rawValue, lineNumber, label) {
        const scalar = parsePolicyScalar(rawValue);
        if (!scalar.supported || scalar.value === '') {
            syntaxError(
                'POLICY_YAML_UNSUPPORTED',
                lineNumber,
                `${label} must be a nonempty plain or simply quoted scalar.`,
            );
            return;
        }
        if (collection.includes(scalar.value)) {
            syntaxError(
                'POLICY_YAML_DUPLICATE_ITEM',
                lineNumber,
                `${label} duplicates list item ${JSON.stringify(scalar.value)}.`,
            );
            return;
        }
        collection.push(scalar.value);
    }

    const lines = text.split(/\r?\n/);
    for (let index = 0; index < lines.length; index += 1) {
        const rawLine = lines[index];
        const lineNumber = index + 1;
        if (rawLine.includes('\t')) {
            syntaxError(
                'POLICY_YAML_INDENTATION',
                lineNumber,
                'Policy indentation must use spaces, not tabs.',
            );
            continue;
        }
        const line = rawLine.replace(/ +$/, '');
        if (line.trim() === '' || line.trimStart().startsWith('#')) {
            continue;
        }

        if (!line.startsWith(' ')) {
            const topLevel = line.match(/^([A-Za-z][A-Za-z0-9]*):$/);
            if (topLevel) {
                const name = topLevel[1];
                if (name !== 'skills' && name !== 'phaseSkills') {
                    syntaxError(
                        'POLICY_YAML_TOP_LEVEL_UNKNOWN',
                        lineNumber,
                        `Unknown top-level policy section ${JSON.stringify(name)}.`,
                    );
                    section = undefined;
                    resetNestedState();
                    continue;
                }
                if (seenSections.has(name)) {
                    syntaxError(
                        'POLICY_YAML_DUPLICATE_KEY',
                        lineNumber,
                        `Top-level policy section ${name} is declared more than once.`,
                    );
                }
                seenSections.add(name);
                section = name;
                resetNestedState();
                continue;
            }
            if (/^(skills|phaseSkills):/.test(line)) {
                syntaxError(
                    'POLICY_YAML_INLINE_COLLECTION_UNSUPPORTED',
                    lineNumber,
                    'skills and phaseSkills must use indented block mappings.',
                );
            } else if (/^[^:]+:/.test(line)) {
                syntaxError(
                    'POLICY_YAML_TOP_LEVEL_UNKNOWN',
                    lineNumber,
                    `Unknown top-level policy syntax: ${line}`,
                );
            } else {
                syntaxError(
                    'POLICY_YAML_UNSUPPORTED',
                    lineNumber,
                    `Unsupported top-level YAML syntax: ${line}`,
                );
            }
            section = undefined;
            resetNestedState();
            continue;
        }

        if (!section) {
            syntaxError(
                'POLICY_YAML_INDENTATION',
                lineNumber,
                'Indented policy content must belong to skills or phaseSkills.',
            );
            continue;
        }

        if (section === 'skills') {
            const skill = line.match(/^ {2}([a-z0-9-]+):$/);
            if (skill) {
                const name = skill[1];
                if (skills.has(name)) {
                    syntaxError(
                        'POLICY_YAML_DUPLICATE_KEY',
                        lineNumber,
                        `Skill key ${name} is declared more than once.`,
                    );
                    currentSkill = skills.get(name);
                } else {
                    currentSkill = {
                        name,
                        phases: [],
                        capabilities: [],
                        fields: new Set(),
                    };
                    skills.set(name, currentSkill);
                }
                currentCollection = undefined;
                continue;
            }

            if (/^ {2}\S/.test(line)) {
                syntaxError(
                    'POLICY_YAML_UNSUPPORTED',
                    lineNumber,
                    'Skill entries must be block mappings named with lowercase kebab-case keys.',
                );
                currentSkill = undefined;
                currentCollection = undefined;
                continue;
            }

            const field = line.match(/^ {4}([A-Za-z][A-Za-z]*):(.*)$/);
            if (field && currentSkill) {
                const name = field[1];
                const rawValue = field[2].trim();
                if (
                    !['path', 'version', 'digest', 'phases', 'capabilities'].includes(
                        name,
                    )
                ) {
                    syntaxError(
                        'POLICY_YAML_FIELD_UNKNOWN',
                        lineNumber,
                        `Unknown field ${JSON.stringify(name)} for skill ${currentSkill.name}.`,
                    );
                    currentCollection = undefined;
                    continue;
                }
                if (currentSkill.fields.has(name)) {
                    syntaxError(
                        'POLICY_YAML_DUPLICATE_KEY',
                        lineNumber,
                        `Skill ${currentSkill.name} field ${name} is declared more than once.`,
                    );
                }
                currentSkill.fields.add(name);

                if (name === 'phases') {
                    currentCollection = currentSkill.phases;
                    if (rawValue === '[]') {
                        currentCollection = undefined;
                    } else if (rawValue !== '') {
                        syntaxError(
                            'POLICY_YAML_INLINE_COLLECTION_UNSUPPORTED',
                            lineNumber,
                            `Skill ${currentSkill.name} phases must use an indented block sequence.`,
                        );
                        currentCollection = undefined;
                    }
                    continue;
                }
                if (name === 'capabilities') {
                    currentCollection = currentSkill.capabilities;
                    if (rawValue === '[]') {
                        currentCollection = undefined;
                    } else if (rawValue !== '') {
                        syntaxError(
                            'POLICY_YAML_INLINE_COLLECTION_UNSUPPORTED',
                            lineNumber,
                            `Skill ${currentSkill.name} capabilities must be [] or an indented block sequence.`,
                        );
                        currentCollection = undefined;
                    }
                    continue;
                }

                currentCollection = undefined;
                const scalar = parsePolicyScalar(rawValue);
                if (!scalar.supported) {
                    syntaxError(
                        'POLICY_YAML_UNSUPPORTED',
                        lineNumber,
                        `Skill ${currentSkill.name} field ${name} uses an unsupported YAML scalar.`,
                    );
                } else {
                    currentSkill[name] = scalar.value;
                }
                continue;
            }

            const item = line.match(/^ {6}- +(.*)$/);
            if (item && currentSkill && currentCollection) {
                addListItem(
                    currentCollection,
                    item[1],
                    lineNumber,
                    `Skill ${currentSkill.name} list`,
                );
                continue;
            }

            syntaxError(
                'POLICY_YAML_INDENTATION',
                lineNumber,
                `Malformed or unsupported indentation in skills: ${line.trimStart()}`,
            );
        } else if (section === 'phaseSkills') {
            const phase = line.match(/^ {2}([a-z0-9-]+):$/);
            if (phase) {
                const name = phase[1];
                if (phaseSkills.has(name)) {
                    syntaxError(
                        'POLICY_YAML_DUPLICATE_KEY',
                        lineNumber,
                        `phaseSkills key ${name} is declared more than once.`,
                    );
                    currentCollection = phaseSkills.get(name);
                } else {
                    currentCollection = [];
                    phaseSkills.set(name, currentCollection);
                }
                currentPhase = name;
                continue;
            }

            if (/^ {2}[a-z0-9-]+:/.test(line)) {
                syntaxError(
                    'POLICY_YAML_INLINE_COLLECTION_UNSUPPORTED',
                    lineNumber,
                    'phaseSkills entries must use indented block sequences.',
                );
                currentPhase = undefined;
                currentCollection = undefined;
                continue;
            }

            const item = line.match(/^ {4}- +(.*)$/);
            if (item && currentPhase && currentCollection) {
                addListItem(
                    currentCollection,
                    item[1],
                    lineNumber,
                    `phaseSkills.${currentPhase}`,
                );
                continue;
            }

            syntaxError(
                'POLICY_YAML_INDENTATION',
                lineNumber,
                `Malformed or unsupported indentation in phaseSkills: ${line.trimStart()}`,
            );
        }
    }

    for (const requiredSection of ['skills', 'phaseSkills']) {
        if (!seenSections.has(requiredSection)) {
            syntaxError(
                'POLICY_YAML_SECTION_REQUIRED',
                1,
                `Policy must contain top-level ${requiredSection}: exactly once.`,
            );
        }
    }

    for (const skill of skills.values()) {
        delete skill.fields;
    }

    return {
        skills,
        phaseSkills,
        valid: errors.length === initialErrorCount,
    };
}

async function validatePolicy(
    policyPath,
    rolesRoot,
    candidateBoundary,
    errors,
    warnings,
) {
    if (!policyPath) {
        return;
    }
    const policyInspection = await inspectPathWithinCandidate(
        candidateBoundary,
        policyPath,
        'file',
    );
    if (policyInspection.kind === 'escape') {
        errors.push(
            issue(
                'POLICY_ESCAPE',
                policyPath,
                1,
                'The Tawi policy must remain inside the trusted candidate root.',
            ),
        );
        return;
    }
    if (policyInspection.kind === 'symlink') {
        errors.push(
            issue(
                'POLICY_SYMLINK',
                policyInspection.path,
                1,
                'The Tawi policy must not cross a symbolic-link component.',
            ),
        );
        return;
    }
    if (policyInspection.kind !== 'ok') {
        errors.push(
            issue(
                'POLICY_MISSING',
                policyInspection.path,
                1,
                'The requested Tawi policy does not exist.',
            ),
        );
        return;
    }

    const text = await readInputFile(
        policyPath,
        errors,
        'Tawi policy cannot be read.',
        'utf8',
    );
    if (text === undefined) {
        return;
    }
    const { skills, phaseSkills, valid } = parsePolicy(
        text,
        policyPath,
        errors,
    );
    if (!valid) {
        return;
    }
    const policyDirectory = path.dirname(policyPath);
    const policyCandidateRoot = await findLexicalCandidateBoundary(
        candidateBoundary.realRoot,
        policyPath,
    );
    const policySkillRoot = rolesRoot || path.join(
        policyCandidateRoot,
        '.agents',
        'skills',
    );
    const policySkillRootInspection = await inspectPathWithinCandidate(
        candidateBoundary,
        policySkillRoot,
        'directory',
    );
    if (policySkillRootInspection.kind === 'escape') {
        errors.push(
            issue(
                'POLICY_SKILL_ROOT_ESCAPE',
                policySkillRoot,
                1,
                'The policy skill root must remain inside the trusted candidate root.',
            ),
        );
        return;
    }
    if (policySkillRootInspection.kind === 'symlink') {
        errors.push(
            issue(
                'POLICY_SKILL_ROOT_SYMLINK',
                policySkillRootInspection.path,
                1,
                'The policy skill root must not cross a symbolic-link component inside its candidate repository.',
            ),
        );
        return;
    }
    if (policySkillRootInspection.kind === 'invalid') {
        errors.push(
            issue(
                'POLICY_SKILL_ROOT_INVALID',
                policySkillRootInspection.path,
                1,
                'The policy skill root must be a regular readable directory.',
            ),
        );
        return;
    }
    if (
        policySkillRootInspection.kind === 'missing' ||
        policySkillRootInspection.kind === 'unreadable'
    ) {
        errors.push(
            issue(
                'POLICY_SKILL_ROOT_MISSING',
                policySkillRootInspection.path,
                1,
                `The policy skill root does not resolve: ${policySkillRoot}`,
            ),
        );
        return;
    }
    try {
        await readdir(policySkillRoot);
    } catch {
        errors.push(
            issue(
                'POLICY_SKILL_ROOT_MISSING',
                policyPath,
                1,
                `The policy skill root does not resolve: ${policySkillRoot}`,
            ),
        );
        return;
    }
    const policySkillRootRealPath = policySkillRootInspection.realPath;

    for (const skill of skills.values()) {
        if (!skill.version || skill.version.trim() === '') {
            errors.push(
                issue(
                    'POLICY_SKILL_VERSION_REQUIRED',
                    policyPath,
                    1,
                    `Registered skill ${skill.name} must declare a nonempty version.`,
                ),
            );
        }
        for (const phase of skill.phases) {
            if (!TAWI_PHASES.has(phase)) {
                errors.push(
                    issue(
                        'POLICY_PHASE_UNKNOWN',
                        policyPath,
                        1,
                        `Registered skill ${skill.name} declares unknown Tawi phase ${phase}.`,
                    ),
                );
            }
        }
        if (!skill.path) {
            errors.push(
                issue(
                    'POLICY_SKILL_PATH_REQUIRED',
                    policyPath,
                    1,
                    `Registered skill ${skill.name} has no path.`,
                ),
            );
            continue;
        }
        if (path.isAbsolute(skill.path)) {
            errors.push(
                issue(
                    'POLICY_SKILL_PATH_ESCAPE',
                    policyPath,
                    1,
                    `Registered skill ${skill.name} path must be relative to its policy: ${skill.path}`,
                ),
            );
            continue;
        }
        const skillPath = path.resolve(policyDirectory, skill.path);
        if (path.basename(skillPath) !== 'SKILL.md') {
            errors.push(
                issue(
                    'POLICY_SKILL_PATH_BASENAME',
                    policyPath,
                    1,
                    `Registered skill ${skill.name} path must name its top-level SKILL.md: ${skill.path}`,
                ),
            );
        } else {
            const skillInspection = await inspectPathWithinCandidate(
                { realRoot: policySkillRootRealPath },
                skillPath,
                'file',
            );
            if (skillInspection.kind === 'symlink') {
                errors.push(
                    issue(
                        'POLICY_SKILL_PATH_SYMLINK',
                        skillInspection.path,
                        1,
                        `Registered skill ${skill.name} path must not cross a symbolic-link component inside its policy skill root.`,
                    ),
                );
                continue;
            }
            if (skillInspection.kind === 'escape') {
                errors.push(
                    issue(
                        'POLICY_SKILL_PATH_ESCAPE',
                        policyPath,
                        1,
                        `Registered skill ${skill.name} path resolves outside its candidate-local skill root: ${skill.path}`,
                    ),
                );
                continue;
            }
            if (skillInspection.kind !== 'ok') {
                errors.push(
                    issue(
                        'POLICY_SKILL_PATH_MISSING',
                        policyPath,
                        1,
                        `Registered skill ${skill.name} path does not resolve as a regular file: ${skill.path}`,
                    ),
                );
                continue;
            }
            const skillRealPath = skillInspection.realPath;
            if (!isInside(policySkillRootRealPath, skillRealPath)) {
                errors.push(
                    issue(
                        'POLICY_SKILL_PATH_ESCAPE',
                        policyPath,
                        1,
                        `Registered skill ${skill.name} path resolves outside its candidate-local skill root: ${skill.path}`,
                    ),
                );
                continue;
            }
            const bytes = await readInputFile(
                skillPath,
                errors,
                `Registered skill ${skill.name} cannot be read.`,
            );
            if (bytes === undefined) {
                continue;
            }
            const digest = createHash('sha256').update(bytes).digest('hex');
            const skillText = bytes.toString('utf8');
            const frontmatter = skillText.match(
                /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/,
            );
            const declaredName = frontmatter?.[1].match(
                /^name:\s*([a-z0-9-]+)\s*$/m,
            )?.[1];
            if (!declaredName) {
                errors.push(
                    issue(
                        'POLICY_SKILL_NAME_MISSING',
                        policyPath,
                        1,
                        `Registered skill ${skill.name} has no valid SKILL.md frontmatter name.`,
                    ),
                );
            } else if (declaredName !== skill.name) {
                errors.push(
                    issue(
                        'POLICY_SKILL_NAME_MISMATCH',
                        policyPath,
                        1,
                        `Policy key ${skill.name} points to SKILL.md named ${declaredName}.`,
                    ),
                );
            }
            if (
                skill.name === 'maintain-hosanna-ui-standards' ||
                declaredName === 'maintain-hosanna-ui-standards'
            ) {
                errors.push(
                    issue(
                        'POLICY_MAINTENANCE_REGISTERED',
                        policyPath,
                        1,
                        'maintain-hosanna-ui-standards must remain outside ordinary Tawi phase registration.',
                    ),
                );
            }
            if (skill.digest !== digest) {
                errors.push(
                    issue(
                        'POLICY_DIGEST_MISMATCH',
                        policyPath,
                        1,
                        `Registered skill ${skill.name} digest is ${skill.digest || '<missing>'}; expected ${digest}.`,
                    ),
                );
            }
        }
    }

    for (const [phase, names] of phaseSkills) {
        if (!TAWI_PHASES.has(phase)) {
            errors.push(
                issue(
                    'POLICY_PHASE_UNKNOWN',
                    policyPath,
                    1,
                    `phaseSkills declares unknown Tawi phase ${phase}.`,
                ),
            );
        }
        for (const name of names) {
            const skill = skills.get(name);
            if (!skill) {
                errors.push(
                    issue(
                        'POLICY_UNKNOWN_SKILL',
                        policyPath,
                        1,
                        `phaseSkills.${phase} references unregistered skill ${name}.`,
                    ),
                );
            } else if (!skill.phases.includes(phase)) {
                errors.push(
                    issue(
                        'POLICY_PHASE_MISMATCH',
                        policyPath,
                        1,
                        `Skill ${name} is listed in phaseSkills.${phase} but does not declare phase ${phase}.`,
                    ),
                );
            }
        }
    }

    for (const skill of skills.values()) {
        for (const phase of skill.phases) {
            if (!(phaseSkills.get(phase) || []).includes(skill.name)) {
                errors.push(
                    issue(
                        'POLICY_PHASE_MISMATCH',
                        policyPath,
                        1,
                        `Skill ${skill.name} declares phase ${phase} but phaseSkills.${phase} does not register it.`,
                    ),
                );
            }
        }
    }

    warnings.push(
        'Tawi digest closure is limited to registered top-level SKILL.md bytes; referenced resources are not recursively digest-sealed.',
    );
}

function sortIssues(errors) {
    return errors.sort(
        (a, b) =>
            a.file.localeCompare(b.file) ||
            a.line - b.line ||
            a.code.localeCompare(b.code) ||
            a.message.localeCompare(b.message),
    );
}

export async function validateCatalog(options = {}) {
    const standardsRoot = path.resolve(
        options.standardsRoot || defaultStandardsRoot,
    );
    const rolesRoot = options.rolesRoot
        ? path.resolve(options.rolesRoot)
        : undefined;
    const profilePath = options.profilePath
        ? path.resolve(options.profilePath)
        : undefined;
    const policyPath = options.policyPath
        ? path.resolve(options.policyPath)
        : undefined;
    const errors = [];
    const warnings = [];

    const candidateBoundary = await prepareCandidateBoundary(
        options.candidateRoot,
        errors,
    );
    if (!candidateBoundary) {
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }

    const standardsRootInspection = await inspectPathWithinCandidate(
        candidateBoundary,
        standardsRoot,
        'directory',
    );
    if (standardsRootInspection.kind === 'escape') {
        errors.push(
            issue(
                'STANDARDS_ROOT_ESCAPE',
                standardsRoot,
                1,
                'Standards root must remain inside the trusted candidate root.',
            ),
        );
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }
    if (standardsRootInspection.kind === 'symlink') {
        errors.push(
            issue(
                'STANDARDS_ROOT_SYMLINK',
                standardsRootInspection.path,
                1,
                'Standards root must not cross a symbolic-link component inside its candidate repository.',
            ),
        );
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }

    if (standardsRootInspection.kind !== 'ok') {
        errors.push(
            issue(
                'STANDARDS_ROOT_INVALID',
                standardsRootInspection.path,
                1,
                'Standards root must be a regular readable directory.',
            ),
        );
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }

    const standardsSkillPath = path.join(standardsRoot, 'SKILL.md');
    const standardsSkillInspection = await inspectPathWithinCandidate(
        candidateBoundary,
        standardsSkillPath,
        'file',
    );
    if (standardsSkillInspection.kind !== 'ok') {
        errors.push(
            issue(
                standardsSkillInspection.kind === 'symlink'
                    ? 'STANDARDS_SKILL_SYMLINK'
                    : 'STANDARDS_ROOT_INVALID',
                standardsSkillInspection.path,
                1,
                standardsSkillInspection.kind === 'symlink'
                    ? 'The standards SKILL.md must not be a symbolic link.'
                    : 'Standards root must contain a regular SKILL.md file.',
            ),
        );
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }

    const validatedRolesRoot = await validateRolesRoot(
        rolesRoot,
        candidateBoundary,
        errors,
    );
    const referencesRoot = path.join(standardsRoot, 'references');
    const referencesRootInspection = await inspectPathWithinCandidate(
        candidateBoundary,
        referencesRoot,
        'directory',
    );
    if (referencesRootInspection.kind === 'symlink') {
        errors.push(
            issue(
                'REFERENCES_ROOT_SYMLINK',
                referencesRootInspection.path,
                1,
                'The standards references root must be a regular directory, not a symbolic link.',
            ),
        );
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }
    if (referencesRootInspection.kind === 'escape') {
        errors.push(
            issue(
                'REFERENCES_ROOT_ESCAPE',
                referencesRoot,
                1,
                'The standards references root must remain inside the trusted candidate root.',
            ),
        );
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }
    if (referencesRootInspection.kind !== 'ok') {
        errors.push(
            issue(
                'REFERENCES_ROOT_MISSING',
                referencesRootInspection.path,
                1,
                'Standards root must contain a readable references directory.',
            ),
        );
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }
    let entries;
    try {
        entries = await readdir(referencesRoot, { withFileTypes: true });
    } catch {
        errors.push(
            issue(
                'REFERENCES_ROOT_MISSING',
                referencesRoot,
                1,
                'Standards root must contain a readable references directory.',
            ),
        );
        return {
            errors: sortIssues(errors),
            warnings,
            stats: { packs: 0, rules: 0 },
        };
    }

    const ruleFileRecords = [];
    for (const entry of entries
        .filter((candidate) => candidate.isFile() && candidate.name.endsWith('.md'))
        .sort((a, b) => a.name.localeCompare(b.name))) {
        const filePath = path.join(referencesRoot, entry.name);
        const text = await readInputFile(
            filePath,
            errors,
            'Standards reference Markdown file cannot be read.',
            'utf8',
        );
        if (text === undefined) {
            continue;
        }
        const markerCount = maskFencedMarkdown(text)
            .split(/\r?\n/)
            .filter((line) => line === APP_EXTENSION_PACK_MARKER)
            .length;
        if (
            /^rules-[a-z0-9-]+\.md$/.test(entry.name) ||
            markerCount > 0
        ) {
            ruleFileRecords.push({ filePath, markerCount, text });
        }
    }
    const ruleFiles = ruleFileRecords.map((record) => record.filePath);
    const rules = [];

    for (const { filePath, markerCount, text } of ruleFileRecords) {
        if (markerCount > 1) {
            errors.push(
                issue(
                    'APP_EXTENSION_PACK_MARKER_COUNT',
                    filePath,
                    1,
                    `App-extension pack marker must appear at most once; found ${markerCount}.`,
                ),
            );
        }
        const blocks = parseRuleBlocks(filePath, text, errors);
        for (const block of blocks) {
            const rule = {
                ...block,
                appExtensionPack: markerCount === 1,
            };
            validateRuleBlock(rule, errors);
            rules.push(rule);
        }
    }

    const rulesById = new Map();
    for (const rule of rules) {
        const prior = rulesById.get(rule.id);
        if (prior) {
            errors.push(
                issue(
                    'RULE_ID_DUPLICATE',
                    rule.file,
                    rule.line,
                    `Rule ID ${rule.id} duplicates ${prior.file}:${prior.line}.`,
                ),
            );
            errors.push(
                issue(
                    'RULE_ID_DUPLICATE',
                    prior.file,
                    prior.line,
                    `Rule ID ${rule.id} duplicates ${rule.file}:${rule.line}.`,
                ),
            );
        } else {
            rulesById.set(rule.id, rule);
        }
    }

    await validateIndex(standardsRoot, ruleFiles, rules, errors);
    await validateCitations(
        standardsRoot,
        validatedRolesRoot,
        new Set(rulesById.keys()),
        errors,
    );
    await validateMarkdownLinks(standardsRoot, validatedRolesRoot, errors);
    await validateProfile(
        profilePath,
        rules,
        ruleFileRecords
            .filter((record) => record.markerCount > 0)
            .map((record) => record.filePath),
        errors,
        candidateBoundary,
    );
    if (!rolesRoot || validatedRolesRoot) {
        await validatePolicy(
            policyPath,
            validatedRolesRoot,
            candidateBoundary,
            errors,
            warnings,
        );
    }

    return {
        errors: sortIssues(errors),
        warnings: [...new Set(warnings)].sort(),
        stats: {
            packs: ruleFiles.length,
            rules: rules.length,
        },
    };
}

function parseArguments(argv) {
    const options = {};
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        if (argument === '--help') {
            return { help: true };
        }
        const optionNames = {
            '--candidate-root': 'candidateRoot',
            '--standards-root': 'standardsRoot',
            '--roles-root': 'rolesRoot',
            '--profile': 'profilePath',
            '--policy': 'policyPath',
        };
        if (optionNames[argument]) {
            const value = argv[index + 1];
            if (!value || value.startsWith('--')) {
                throw new Error(`${argument} requires a path.`);
            }
            options[optionNames[argument]] = value;
            index += 1;
            continue;
        }
        if (!argument.startsWith('-') && !options.standardsRoot) {
            options.standardsRoot = argument;
            continue;
        }
        throw new Error(`Unknown argument: ${argument}`);
    }
    return options;
}

function printHelp() {
    process.stdout.write(
        [
            'Usage: node <maintenance-skill-directory>/scripts/validate-catalog.mjs',
            '       [standards-root]',
            '       [--candidate-root <path>] [--standards-root <path>]',
            '       [--roles-root <path>]',
            '       [--profile <path>] [--policy <path>]',
            '',
        ].join('\n'),
    );
}

async function main() {
    let options;
    try {
        options = parseArguments(process.argv.slice(2));
    } catch (error) {
        process.stderr.write(`${error.message}\n`);
        printHelp();
        process.exitCode = 2;
        return;
    }

    if (options.help) {
        printHelp();
        return;
    }

    const result = await validateCatalog(options);
    for (const warning of result.warnings) {
        process.stderr.write(`warning: ${warning}\n`);
    }
    if (result.errors.length > 0) {
        process.stderr.write('Catalog validation failed:\n');
        for (const error of result.errors) {
            process.stderr.write(
                `- [${error.code}] ${error.file}:${error.line} ${error.message}\n`,
            );
        }
        process.exitCode = 1;
        return;
    }
    process.stdout.write(
        `Catalog validation passed: ${result.stats.rules} rules across ${result.stats.packs} packs.\n`,
    );
}

async function isDirectExecution() {
    if (!process.argv[1]) {
        return false;
    }
    try {
        return (
            path.resolve(await realpath(process.argv[1])) ===
            path.resolve(await realpath(scriptPath))
        );
    } catch {
        return false;
    }
}

if (await isDirectExecution()) {
    await main();
}
