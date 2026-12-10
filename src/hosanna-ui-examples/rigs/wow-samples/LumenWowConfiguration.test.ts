import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildLumenWowRows,
  isLumenHorizontalSettingsKey,
  LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT,
  LumenWowContentConfig,
  LumenWowRowDefinition,
} from './LumenWowContent';

type JsonRecord = Record<string, unknown>;

const appConfig = JSON.parse(
  readFileSync(resolve(process.cwd(), 'assets/meta/app.config.json'), 'utf8')
) as JsonRecord;
const lumenContent = JSON.parse(
  readFileSync(
    resolve(process.cwd(), 'asset-bundles/lumen-wow/content/lumen-wow-content.json'),
    'utf8'
  )
) as LumenWowContentConfig;

function resolveConfigKey(key: string): JsonRecord | undefined {
  return key.split('.').reduce<JsonRecord | undefined>((value, segment) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return undefined;
    }
    return value[segment] as JsonRecord | undefined;
  }, appConfig);
}

function findHorizontalRows(
  value: unknown,
  path: string[] = []
): Array<{ path: string; settings: JsonRecord }> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return [];
  }

  const record = value as JsonRecord;
  const rows = record.rowType === 'HorizontalRow'
    ? [{ path: path.join('.'), settings: record }]
    : [];

  for (const [key, child] of Object.entries(record)) {
    rows.push(...findHorizontalRows(child, [...path, key]));
  }
  return rows;
}

describe('LUMEN row configuration', () => {
  it('fully configures every horizontal row that uses hybrid floating focus', () => {
    const rows = findHorizontalRows(
      (appConfig.rows as JsonRecord).wow,
      ['rows', 'wow']
    ).filter(({ settings }) => {
      const focusSettings = settings.focusSettings as JsonRecord;
      return focusSettings.horizAnimSettings === 'hybrid';
    });

    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const focusSettings = row.settings.focusSettings as JsonRecord;
      expect(
        focusSettings.horizAnimSettings,
        `${row.path} should use hybrid horizontal focus`
      ).toBe('hybrid');
      expect(
        row.settings.floatingFocusAreaWidth,
        `${row.path} should define the LUMEN floating focus area`
      ).toBe(row.path === 'rows.wow.maskedWorlds.hero' ? 1920 : 1860);
    }
  });

  it('keeps the Motion Theatre hero hybrid while its lower shelves float horizontally', () => {
    const hero = resolveConfigKey('rows.wow.motion.hero');
    const heroFocusSettings = hero?.focusSettings as JsonRecord;
    expect(heroFocusSettings.horizAnimSettings).toBe('hybrid');

    for (const rowName of ['editorial', 'feature', 'portrait']) {
      const row = resolveConfigKey(`rows.wow.motion.${rowName}`);
      const focusSettings = row?.focusSettings as JsonRecord;
      expect(
        focusSettings.horizAnimSettings,
        `rows.wow.motion.${rowName} should float horizontally`
      ).toBe('floating');
      expect(row?.floatingFocusAreaWidth).toBe(1860);
    }
  });

  it('renders the sticky library sorter on a subtle full-width surface', () => {
    const sorter = resolveConfigKey('rows.wow.stickyLibrary.sorter');
    const headerSettings = sorter?.headerSettings as JsonRecord;
    const sortBar = resolveConfigKey('headerComponents.wowStickySortBar');
    const views = sortBar?.views as JsonRecord;
    const background = (views.base as JsonRecord[])[0];

    expect(headerSettings.headerComponent).toBe(
      'headerComponents.wowStickySortBar'
    );
    expect(background).toMatchObject({
      subType: 'Rectangle',
      width: 1920,
      height: 144,
      color: '#4DE6E8',
      opacity: 0.08,
      translation: [-96, 0],
    });
  });

  it('leaves breathing room between the sticky grid and its CTA', () => {
    const cta = resolveConfigKey('rows.wow.stickyLibrary.cta');
    const headerSettings = cta?.headerSettings as JsonRecord;

    expect(headerSettings).toMatchObject({
      headerAppearance: 'none',
      height: 64,
    });
  });

  it('adds ten uniquely identified items to each data-driven horizontal row only', () => {
    const definitionGroups: LumenWowRowDefinition[][] = [
      lumenContent.journeyRows,
      lumenContent.rowFocusJourneyRows,
      lumenContent.atmosphereRows,
      lumenContent.motionRows,
      lumenContent.maskedWorldRows,
    ];

    for (const definitions of definitionGroups) {
      const rows = buildLumenWowRows(definitions, lumenContent);
      expect(rows).toHaveLength(definitions.length);

      for (let rowIndex = 0; rowIndex < definitions.length; rowIndex++) {
        const definition = definitions[rowIndex];
        const row = rows[rowIndex];
        const extraItemCount = isLumenHorizontalSettingsKey(
          definition.settingsKey
        )
          ? LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT
          : 0;

        expect(row.items, definition.id).toHaveLength(
          definition.storyIds.length + extraItemCount
        );
        expect(new Set(row.items.map(({ id }) => id)).size).toBe(
          row.items.length
        );
      }
    }
  });
});
