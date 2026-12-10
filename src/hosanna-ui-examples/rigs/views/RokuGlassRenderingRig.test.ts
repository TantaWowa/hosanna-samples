/* eslint-disable @typescript-eslint/no-explicit-any */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getRokuGlassRenderingMode,
  ROKU_GLASS_RENDERING_INITIAL_MODE,
  ROKU_GLASS_RENDERING_MODES,
} from './RokuGlassRenderingModes';

type JsonRecord = Record<string, any>;

function readJson(path: string): JsonRecord {
  return JSON.parse(readFileSync(resolve(process.cwd(), path), 'utf8')) as JsonRecord;
}

function mergeConfig(parent: JsonRecord, child: JsonRecord): JsonRecord {
  const merged: JsonRecord = { ...parent };
  for (const [key, value] of Object.entries(child)) {
    if (key === '$extendFile') {
      continue;
    }
    const parentValue = merged[key];
    if (
      value !== null &&
      !Array.isArray(value) &&
      typeof value === 'object' &&
      parentValue !== null &&
      !Array.isArray(parentValue) &&
      typeof parentValue === 'object'
    ) {
      merged[key] = mergeConfig(parentValue as JsonRecord, value as JsonRecord);
    } else {
      merged[key] = value;
    }
  }
  return merged;
}

function loadSimulatorConfig(): JsonRecord {
  return mergeConfig(
    readJson('assets/meta/app.config.json'),
    readJson('assets/meta/app.config.tv.json')
  );
}

function loadRokuConfig(): JsonRecord {
  return mergeConfig(
    loadSimulatorConfig(),
    readJson('assets/meta/app.config.roku.json')
  );
}

describe('RokuGlassRenderingRig configuration', () => {
  it('maps the three remote states to fixed, equal-size declarative surfaces', () => {
    const rokuConfig = loadRokuConfig();

    expect(ROKU_GLASS_RENDERING_MODES.map(mode => mode.id))
      .toEqual(['reference', 'live', 'safe']);
    expect(ROKU_GLASS_RENDERING_INITIAL_MODE).toBe('reference');
    expect(ROKU_GLASS_RENDERING_MODES.map(mode => mode.buttonLabel))
      .toEqual(['1 · Platform match', '2 · Live alpha', '3 · Opaque control']);
    expect(ROKU_GLASS_RENDERING_MODES.map(mode =>
      getRokuGlassRenderingMode(mode.id).fragmentStyleKey
    )).toEqual([
      'rokuGlassRendering.surface.reference',
      'rokuGlassRendering.surface.live',
      'rokuGlassRendering.surface.safe',
    ]);
    expect(ROKU_GLASS_RENDERING_MODES.map(mode => {
      const styleParts = mode.fragmentStyleKey.split('.');
      const styleName = styleParts[styleParts.length - 1];
      const style = rokuConfig.rokuGlassRendering.surface[styleName];
      return [style.width, style.height];
    })).toEqual([[1140, 520], [1140, 520], [1140, 520]]);
  });

  it('gives each active surface a mode-specific declarative identity', () => {
    const rigSource = readFileSync(resolve(
      process.cwd(),
      'src/hosanna-ui-examples/rigs/views/RokuGlassRenderingRig.ts'
    ), 'utf8');

    expect(rigSource).toContain('id: `rokuGlassActiveSurface-${active.id}`');
    expect(ROKU_GLASS_RENDERING_MODES.map(mode =>
      `rokuGlassActiveSurface-${mode.id}`
    )).toEqual([
      'rokuGlassActiveSurface-reference',
      'rokuGlassActiveSurface-live',
      'rokuGlassActiveSurface-safe',
    ]);
  });

  it('keeps the background and content identical across the simulator and Roku', () => {
    const simulatorConfig = loadSimulatorConfig();
    const rokuConfig = loadRokuConfig();

    expect(rokuConfig.rokuGlassRendering.background)
      .toEqual(simulatorConfig.rokuGlassRendering.background);
    expect(rokuConfig.rokuGlassRendering.content)
      .toEqual(simulatorConfig.rokuGlassRendering.content);
  });

  it('uses a simulator shape and the generated Roku reference fragment', () => {
    const simulatorConfig = loadSimulatorConfig();
    const rokuConfig = loadRokuConfig();
    const simulatorReference = simulatorConfig.rokuGlassRendering.surface.reference.views.base;
    const rokuReference = rokuConfig.rokuGlassRendering.surface.reference.views.base;

    expect(simulatorReference).toEqual([
      expect.objectContaining({
        id: 'simulatorGlassSurface',
        subType: 'hs_shape',
        shapeStyleKey: 'rokuGlassReferenceSurface',
      }),
    ]);
    expect(JSON.stringify(simulatorConfig)).not.toContain('roku-glass-rendering/shapes/');
    expect(rokuReference).toEqual([
      expect.objectContaining({
        id: 'rokuGeneratedGlassSurface',
        subType: 'hs_shape',
        shapeStyleKey: 'rokuGlassReferenceSurface',
        width: 1140,
        height: 520,
      }),
    ]);
    expect(rokuReference.some((view: JsonRecord) => 'nativeGlass' in view)).toBe(false);
  });

  it('binds the Roku reference to the exact HST-generated bundle output', () => {
    const source = readJson('assets/meta/roku-glass-asset-source.json');
    const manifest = readJson('asset-bundles/roku-glass-rendering/asset-bundle.json');
    const rokuConfig = readJson('assets/meta/app.config.roku.json');
    const compiled = rokuConfig.theme.compiledShapes.rokuGlassReferenceSurface;
    const asset = manifest.assets[0];
    const png = readFileSync(resolve(
      process.cwd(),
      'asset-bundles/roku-glass-rendering',
      asset.fileName
    ));

    expect(source.theme.shapes.rokuGlassReferenceSurface).toEqual(expect.objectContaining({
      kind: 'roundRect',
      width: 1140,
      height: 520,
      delivery: 'bundled',
    }));
    expect(loadSimulatorConfig().theme.shapes.rokuGlassReferenceSurface)
      .toEqual(source.theme.shapes.rokuGlassReferenceSurface);
    expect(rokuConfig.assetBundles.rokuGlassRendering).toEqual(manifest);
    expect(compiled.uri).toBe(
      `cachefs:/hosanna-assets/${manifest.bundleId}/${asset.key}`
    );
    expect(compiled.rendererContractVersion).toBe(1);
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([157, 157]);
  });

  it('keeps the opaque diagnostic path independent of alpha and generated assets', () => {
    const safeViews = loadSimulatorConfig().rokuGlassRendering.surface.safe.views.base;
    const colors = safeViews
      .map((view: JsonRecord) => view.color)
      .filter((color: unknown): color is string => typeof color === 'string');

    expect(safeViews.every((view: JsonRecord) => view.subType === 'Rectangle')).toBe(true);
    expect(safeViews.some((view: JsonRecord) =>
      'uri' in view || 'shapeStyleKey' in view || 'nativeGlass' in view
    )).toBe(false);
    expect(colors.length).toBeGreaterThan(0);
    expect(colors.every((color: string) =>
      /^#[0-9A-F]{8}$/.test(color) && color.endsWith('FF')
    )).toBe(true);
  });
});
