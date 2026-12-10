import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildWowAssetBundleArgs,
  getWowAssetBundleSkin,
  parseWowAssetBundleSkin,
  WOW_ASSET_BUNDLE_THEMES,
} from './WowAssetBundleThemes';

describe('WOW asset-bundle themes', () => {
  it('defines three complete and visually distinct Vite-hosted bundles', () => {
    expect(WOW_ASSET_BUNDLE_THEMES).toHaveLength(3);

    const layouts = new Set<string>();
    const fonts = new Set<string>();
    for (const theme of WOW_ASSET_BUNDLE_THEMES) {
      const directory = resolve(
        process.cwd(),
        'public/wow-asset-bundles',
        theme.directory
      );
      const skin = parseWowAssetBundleSkin(
        readFileSync(resolve(directory, 'skin.json'), 'utf8'),
        theme.id
      );
      layouts.add(skin.layout);
      expect(skin).toEqual(getWowAssetBundleSkin(theme.id));

      for (const fileName of [
        'skin.json',
        'display.ttf',
        'hero.jpg',
        'story-1.jpg',
        'story-2.jpg',
        'story-3.jpg',
      ]) {
        expect(existsSync(resolve(directory, fileName)), `${theme.id}/${fileName}`).toBe(true);
      }
      fonts.add(readFileSync(resolve(directory, 'display.ttf')).toString('base64'));
    }

    expect(layouts).toEqual(new Set(['rail', 'editorial', 'dock']));
    expect(fonts.size).toBe(3);
  });

  it('resolves every asset through the configured development-server IP', () => {
    const args = buildWowAssetBundleArgs('theme-2', '192.0.2.25', true);

    expect(args.bundleId).toBe('wow-asset-home-theme-2');
    expect(args.forceDownload).toBe(true);
    expect(args.assets).toHaveLength(6);
    expect(args.assets.every(({ url }) =>
      url.startsWith('http://192.0.2.25:5170/wow-asset-bundles/theme-2/')
    )).toBe(true);
  });

  it('rejects a skin delivered for the wrong bundle', () => {
    expect(() => parseWowAssetBundleSkin(
      JSON.stringify({ id: 'theme-1', layout: 'rail', menu: [], stories: [] }),
      'theme-3'
    )).toThrow('Invalid skin.json');
  });
});
