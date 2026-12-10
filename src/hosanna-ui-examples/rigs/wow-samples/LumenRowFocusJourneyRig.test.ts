import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

type JsonRecord = Record<string, unknown>;

interface RowDefinition {
  settingsKey: string;
  storyIds: string[];
  cellStyleKeys: string[];
}

const repoRoot = process.cwd();

function readJson(path: string): JsonRecord {
  return JSON.parse(readFileSync(resolve(repoRoot, path), 'utf8')) as JsonRecord;
}

function resolveConfigKey(root: JsonRecord, key: string): JsonRecord | undefined {
  return key.split('.').reduce<JsonRecord | undefined>((value, segment) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
    return (value[segment] as JsonRecord | undefined);
  }, root);
}

function hasFocusBorder(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasFocusBorder);
  if (!value || typeof value !== 'object') return false;

  const record = value as JsonRecord;
  if (record.id === 'focusBorder') return true;
  return Object.values(record).some(hasFocusBorder);
}

function findViewById(value: unknown, id: string): JsonRecord | undefined {
  if (Array.isArray(value)) {
    for (const child of value) {
      const match = findViewById(child, id);
      if (match) return match;
    }
    return undefined;
  }
  if (!value || typeof value !== 'object') return undefined;

  const record = value as JsonRecord;
  if (record.id === id) return record;
  for (const child of Object.values(record)) {
    const match = findViewById(child, id);
    if (match) return match;
  }
  return undefined;
}

const appConfig = readJson('assets/meta/app.config.json');
const content = readJson('asset-bundles/lumen-wow/content/lumen-wow-content.json');
const rows = content.rowFocusJourneyRows as RowDefinition[];

describe('LumenRowFocusJourneyRig configuration', () => {
  it('uses row focus configuration for every row and keeps two rows indicator-free', () => {
    expect(rows).toHaveLength(6);

    const indicatorFreeRows: string[] = [];
    for (const row of rows) {
      const settings = resolveConfigKey(appConfig, row.settingsKey);
      const focusSettings = settings?.focusSettings as JsonRecord | undefined;

      expect(focusSettings?.feedbackOffsets).toHaveLength(4);
      expect(focusSettings).toHaveProperty('indicatorImageUri');
      expect(focusSettings).toHaveProperty('indicatorBlendColor');

      if (focusSettings?.hideFocusIndicator) indicatorFreeRows.push(row.settingsKey);
    }

    expect(indicatorFreeRows).toEqual([
      'rows.wow.focusJourney.quietShelf',
      'rows.wow.focusJourney.closingCanvas',
    ]);
  });

  it('ships the row indicator images and has no in-cell focus rectangles', () => {
    for (const row of rows) {
      const settings = resolveConfigKey(appConfig, row.settingsKey);
      const focusSettings = settings?.focusSettings as JsonRecord | undefined;
      const imageUri = focusSettings?.indicatorImageUri;

      if (typeof imageUri === 'string' && imageUri.startsWith('pkg:/')) {
        const packagePath = imageUri.slice('pkg:/'.length);
        const physicalPath = packagePath.replace('@res.9.png', '-fhd.9.png');
        expect(existsSync(resolve(repoRoot, physicalPath))).toBe(true);
      }

      for (const cellStyleKey of row.cellStyleKeys) {
        const cell = resolveConfigKey(appConfig, cellStyleKey);
        expect(cell).toBeTruthy();
        expect(hasFocusBorder(cell)).toBe(false);
      }
    }
  });

  it('lets the two-line prism grid derive its full row height', () => {
    const settings = resolveConfigKey(
      appConfig,
      'rows.wow.focusJourney.prismImage'
    );

    expect(settings?.rowType).toBe('GridRow');
    expect(settings?.numCols).toBe(4);
    expect(settings).not.toHaveProperty('height');
  });

  it('crops the editorial list row indicator to its 600 by 300 poster', () => {
    const row = rows.find(
      ({ settingsKey }) => settingsKey === 'rows.wow.focusJourney.editorialList'
    );
    const settings = resolveConfigKey(appConfig, row?.settingsKey ?? '');
    const focusSettings = settings?.focusSettings as JsonRecord | undefined;
    const cellSize = settings?.cellSize as number[];
    const feedbackOffsets = focusSettings?.feedbackOffsets as number[];
    const cell = resolveConfigKey(
      appConfig,
      row?.cellStyleKeys[0] ?? ''
    );
    const poster = findViewById(cell, 'poster');

    expect(row?.storyIds).toHaveLength(5);
    expect(settings?.rowType).toBe('ListRow');
    expect(cellSize[1]).toBe(300);
    expect(cellSize[0] + feedbackOffsets[2] * 2).toBe(600);
    expect(cellSize[1] + feedbackOffsets[3] * 2).toBe(300);
    expect(poster?.width).toBe(600);
    expect(poster?.height).toBe(300);
  });

  it('keeps static and mapped quiet-shelf metadata in separate labels', () => {
    const cell = resolveConfigKey(appConfig, 'cells.lumenRowFocus.quiet');

    expect(findViewById(cell, 'noIndicatorLabel')?.text).toBe('NO INDICATOR /');
    expect(findViewById(cell, 'metadata')?.text).toBe('${data.metadata}');
  });
});
