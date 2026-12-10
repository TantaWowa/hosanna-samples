import { readFileSync, readdirSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildLumenLibraryRows } from './LumenStickySortGridRig';
import {
  LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT,
  LumenWowContentConfig,
} from './LumenWowContent';

const wowRigDirectory = resolve(
  process.cwd(),
  'src/hosanna-ui-examples/rigs/wow-samples'
);

function loadContent(): LumenWowContentConfig {
  return JSON.parse(
    readFileSync(
      resolve(process.cwd(), 'asset-bundles/lumen-wow/content/lumen-wow-content.json'),
      'utf8'
    )
  ) as LumenWowContentConfig;
}

describe('LUMEN rig coverage', () => {
  it('keeps decorative display copy within Roku font coverage', () => {
    const unsupportedDecorativeCodePoints = [
      0x00b7,
      0x2013,
      0x2019,
      0x201c,
      0x201d,
      0x2022,
      0x2026,
      0x2190,
      0x2191,
      0x2192,
      0x2193,
      0x2500,
      0x25b6,
      0x25c0,
      0x25cf,
    ];
    const displayCopyFiles = readdirSync(wowRigDirectory)
      .filter((fileName) => fileName.endsWith('.ts'))
      .filter((fileName) => !fileName.endsWith('.test.ts'))
      .map((fileName) => resolve(wowRigDirectory, fileName));
    displayCopyFiles.push(
      resolve(
        process.cwd(),
        'src/hosanna-ui-examples/rigs/ExampleSpringboard.ts'
      ),
      resolve(
        process.cwd(),
        'asset-bundles/lumen-wow/content/lumen-wow-content.json'
      )
    );

    for (const filePath of displayCopyFiles) {
      const source = readFileSync(filePath, 'utf8');
      for (const codePoint of unsupportedDecorativeCodePoints) {
        expect(
          source,
          `${basename(filePath)} contains unsupported decorative code point U+${codePoint
            .toString(16)
            .toUpperCase()}`
        ).not.toContain(String.fromCodePoint(codePoint));
      }
    }
  });

  it('does not render internal rig identifiers on LUMEN rigs', () => {
    const rigFiles = readdirSync(wowRigDirectory)
      .filter((fileName) => /^Lumen.*Rig\.ts$/.test(fileName))
      .sort();

    expect(rigFiles.length).toBeGreaterThan(0);
    for (const fileName of rigFiles) {
      const source = readFileSync(resolve(wowRigDirectory, fileName), 'utf8');
      expect(source, fileName).not.toContain('LumenRigNameBadge');
    }
  });

  it('expands the sticky archive horizontal rows but leaves its grid rows unchanged', () => {
    const rows = buildLumenLibraryRows(loadContent());
    const heroRow = rows.find(({ id }) => id === 'lumen-library-hero');
    const sorterRow = rows.find(({ id }) => id === 'lumen-library-sorter');
    const resultRows = rows.filter(({ settingsKey }) =>
      settingsKey === 'rows.wow.stickyLibrary.results'
    );
    const ctaRow = rows.find(({ id }) => id === 'lumen-library-worlds-cta');
    const featuredRow = rows.find(({ id }) => id === 'lumen-library-featured-worlds');

    expect(heroRow?.items).toHaveLength(
      1 + LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT
    );
    expect(sorterRow?.items).toHaveLength(
      4 + LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT
    );
    expect(ctaRow?.items).toHaveLength(1);
    expect(featuredRow?.items).toHaveLength(5);
    for (const row of resultRows) {
      expect(row.items).toHaveLength(16);
      expect(row.items.every((item) => !('indexLabel' in item))).toBe(true);
    }

    for (const row of [heroRow, sorterRow]) {
      expect(new Set(row?.items.map(({ id }) => id)).size).toBe(
        row?.items.length
      );
    }

    const lastResultsIndex = rows.map(({ settingsKey }) => settingsKey)
      .lastIndexOf('rows.wow.stickyLibrary.results');
    const ctaIndex = rows.findIndex(({ id }) => id === 'lumen-library-worlds-cta');
    const featuredIndex = rows.findIndex(({ id }) => id === 'lumen-library-featured-worlds');
    expect(ctaIndex).toBe(lastResultsIndex + 1);
    expect(featuredIndex).toBe(ctaIndex + 1);
  });

  it('keeps the season picker fast, solid, and vertically floating', () => {
    const source = readFileSync(
      resolve(wowRigDirectory, 'LumenSeasonPickerRig.ts'),
      'utf8'
    );

    expect(source).toContain("color: '#07131F'");
    expect(source).not.toContain('Image({');
    expect(source).toContain(
      'verticalFocusAnimationType: VerticalFocusAnimationType.Floating'
    );
    expect(source).toContain('floatingFocusAreaHeight: 750');
    expect(source).toContain('baseAnimationDuration: 240');
    expect(source).toContain('fastScrollDuration: 120');
  });

});
