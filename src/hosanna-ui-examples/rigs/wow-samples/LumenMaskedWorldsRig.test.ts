import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '@hs-src/hosanna-ui/views/lib/AppConfig';
import {
  buildLumenWowRows,
  LumenWowContentConfig,
  LumenWowRowDefinition,
} from './LumenWowContent';
import {
  createLumenResponsiveLayout,
  
} from './LumenResponsiveLayout';

type JsonRecord = Record<string, unknown>;

interface MaskedWorldRow {
  id: string;
  settingsKey: string;
  imageVariant: string;
  storyIds: string[];
  cellStyleKeys: string[];
}

interface MaskedWorldStory extends JsonRecord {
  id: string;
}

const repoRoot = process.cwd();

function readJson(path: string): JsonRecord {
  return JSON.parse(readFileSync(resolve(repoRoot, path), 'utf8')) as JsonRecord;
}

function resolveConfigKey(root: JsonRecord, key: string): unknown {
  return key.split('.').reduce<unknown>((value, segment) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return undefined;
    }
    return (value as JsonRecord)[segment];
  }, root);
}

function resolveConfigSettings(root: JsonRecord, key: string): JsonRecord {
  const settings = resolveConfigKey(root, key) as JsonRecord;
  const baseKey = settings?.$extends;
  if (typeof baseKey !== 'string') {
    return settings;
  }
  return {
    ...resolveConfigSettings(root, baseKey),
    ...settings,
  };
}

function findViewById(value: unknown, id: string): JsonRecord | undefined {
  if (Array.isArray(value)) {
    for (const child of value) {
      const match = findViewById(child, id);
      if (match) {
        return match;
      }
    }
    return undefined;
  }

  if (!value || typeof value !== 'object') {
    return undefined;
  }

  const record = value as JsonRecord;
  if (record.id === id) {
    return record;
  }

  for (const child of Object.values(record)) {
    const match = findViewById(child, id);
    if (match) {
      return match;
    }
  }
  return undefined;
}

const appConfig = readJson('assets/meta/app.config.json');
const content = readJson('asset-bundles/lumen-wow/content/lumen-wow-content.json');
const maskedWorldRows = content.maskedWorldRows as MaskedWorldRow[];
const stories = content.stories as MaskedWorldStory[];

describe('LumenMaskedWorldsRig configuration', () => {
  it('keeps a hero reel followed by five single-item rows', () => {
    expect(maskedWorldRows).toHaveLength(6);
    expect(maskedWorldRows[0].id).toBe('lumen-masked-hero-reel');
    expect(maskedWorldRows[0].storyIds).toHaveLength(5);

    const builtRows = buildLumenWowRows(
      maskedWorldRows as LumenWowRowDefinition[],
      content as unknown as LumenWowContentConfig
    );
    expect(builtRows[0].items.length).toBeGreaterThan(5);
    expect(builtRows.slice(1).map((row) => row.items.length)).toEqual([
      1,
      1,
      1,
      1,
      1,
    ]);

    const storiesById = new Map(stories.map((story) => [story.id, story]));
    for (const [rowIndex, row] of maskedWorldRows.entries()) {
      expect(row.storyIds).toHaveLength(rowIndex === 0 ? 5 : 1);
      for (const storyId of row.storyIds) {
        expect(storiesById.has(storyId)).toBe(true);
      }
      expect(resolveConfigKey(appConfig, row.settingsKey)).toBeTruthy();

      for (const cellStyleKey of row.cellStyleKeys) {
        expect(resolveConfigKey(appConfig, cellStyleKey)).toBeTruthy();
      }
    }
  });

  it('uses a single feathered radial overlay instead of stacked rectangles', () => {
    for (const settingsKey of [
      'cells.wow.maskedWorldsHero',
      'cells.wow.maskedWorlds',
    ]) {
      const cellSettings = resolveConfigSettings(appConfig, settingsKey);

      expect(findViewById(cellSettings, 'maskedWorldRadialOverlay')).toMatchObject({
        subType: 'Poster',
        uri: 'cachefs:/hosanna-assets/lumen-wow/images/collection-view-wow/masked-worlds/lumen-masked-world-overlay-fhd.png',
      });
      expect(findViewById(cellSettings, 'maskedWorldWashSoft')).toBeUndefined();
      expect(findViewById(cellSettings, 'maskedWorldWashMid')).toBeUndefined();
      expect(findViewById(cellSettings, 'maskedWorldWashDeep')).toBeUndefined();
      expect(findViewById(cellSettings, 'maskedWorldBottomShade')).toBeUndefined();
    }
    expect(
      existsSync(
        resolve(
          repoRoot,
          'asset-bundles/lumen-wow/images/collection-view-wow/masked-worlds/lumen-masked-world-overlay-fhd.png'
        )
      )
    ).toBe(true);
    expect(
      existsSync(
        resolve(
          repoRoot,
          'asset-bundles/lumen-wow/images/collection-view-wow/masked-worlds/lumen-masked-world-overlay-hd.png'
        )
      )
    ).toBe(true);
  });

  it('gives row zero a near-full-screen mask around a page-wide poster', () => {
    const heroShape = resolveConfigKey(
      appConfig,
      'theme.shapes.wowMaskedWorldsHeroMask'
    ) as JsonRecord;
    const heroRowSettings = resolveConfigKey(
      appConfig,
      'rows.wow.maskedWorlds.hero'
    ) as JsonRecord;
    const heroCellSettings = resolveConfigSettings(
      appConfig,
      'cells.wow.maskedWorldsHero'
    );
    const heroMaskView = findViewById(heroCellSettings, 'maskedWorldMask');
    const heroPosterView = findViewById(heroCellSettings, 'parallaxPoster');

    expect([heroShape.width, heroShape.height]).toEqual([1780, 900]);
    expect(heroRowSettings.cellSize).toEqual([1780, 900]);
    expect([heroCellSettings.width, heroCellSettings.height]).toEqual([1780, 900]);
    expect([heroMaskView?.width, heroMaskView?.height]).toEqual([1780, 900]);
    expect(heroMaskView?.maskSize).toEqual([1780, 900]);
    expect([heroPosterView?.width, heroPosterView?.height]).toEqual([2280, 1283]);
    expect(heroPosterView?.scale).toEqual([1.5, 1.5]);
    expect(heroPosterView?.scaleRotateCenter).toEqual([1140, 641.5]);
    expect(heroPosterView?.translation).toEqual([-250, -182]);
  });

  it('keeps rows one through five on the smaller single-card layout', () => {
    const rowSettings = resolveConfigKey(
      appConfig,
      'rows.wow.maskedWorlds.single'
    ) as JsonRecord;
    const cellSettings = resolveConfigKey(
      appConfig,
      'cells.wow.maskedWorlds'
    ) as JsonRecord;

    expect(rowSettings.cellSize).toEqual([1560, 720]);
    expect([cellSettings.width, cellSettings.height]).toEqual([1560, 720]);
  });

  

  

  

  it('resets pooled fragments for data changes and unmounting', () => {
    for (const settingsKey of [
      'cells.wow.maskedWorldsHero',
      'cells.wow.maskedWorlds',
    ]) {
      const cellSettings = resolveConfigSettings(appConfig, settingsKey);
      expect(cellSettings.callbacks).toEqual({
        onDataChange: ['lumenResetMaskedWorldCell'],
        onUnmount: ['lumenResetMaskedWorldCell'],
      });
    }
  });

  it('ships every bundled image referenced by the masked rows', () => {
    const storiesById = new Map(stories.map((story) => [story.id, story]));
    const cacheRoot = 'cachefs:/hosanna-assets/lumen-wow/';

    for (const row of maskedWorldRows) {
      for (const storyId of row.storyIds) {
        const story = storiesById.get(storyId);
        expect(story).toBeTruthy();

        const imageUrl = story?.[`${row.imageVariant}Url`];
        expect(imageUrl).toMatch(/^cachefs:\//);
        const bundlePath = (imageUrl as string).slice(cacheRoot.length);
        expect(
          existsSync(resolve(repoRoot, 'asset-bundles/lumen-wow', bundlePath))
        ).toBe(true);
      }
    }
  });
});
