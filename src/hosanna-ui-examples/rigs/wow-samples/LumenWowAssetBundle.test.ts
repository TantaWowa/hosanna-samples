import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  alignSamplesAssetServerPort,
  lumenWowAssetPath,
  LUMEN_WOW_CACHE_BUNDLE_ID,
} from './LumenWowAssetBundle';
import { getLumenBundleLoadErrorMessage } from './BaseLumenScreen';

interface DescriptorAsset {
  key: string;
  url: string;
  fileName: string;
  required: boolean;
}

interface Descriptor {
  bundleId: string;
  cacheBundleId: string;
  version: string;
  assets: DescriptorAsset[];
}

interface StaticBundleManifest {
  bundles: Array<{
    bundleId: string;
    cacheBundleId?: string;
    sourceDir: string;
  }>;
}

const repoRoot = process.cwd();
const assetBundleSourcesRoot = resolve(repoRoot, 'asset-bundles');
const generatedAssetBundlesRoot = resolve(repoRoot, 'public/asset-bundles');
const canonicalAssetsRoot = resolve(assetBundleSourcesRoot, 'lumen-wow');
const bundleNamesByRig: Record<string, string> = {
  'LumenLanguageShowcaseRig.ts': 'lumen-language-showcase',
  'LumenAiSearchDemoRig.ts': 'lumen-ai-search',
  'LumenCollectionJourneyRig.ts': 'lumen-collection-journey',
  'LumenCollectionJourneyHybridFloatingRig.ts':
    'lumen-collection-journey-hybrid-floating',
  'LumenRowFocusJourneyRig.ts': 'lumen-row-focus-journey',
  'LumenAtmosphericRowsRig.ts': 'lumen-atmospheric-rows',
  'LumenSeasonStoryRig.ts': 'lumen-season-story',
  'LumenSeasonPickerRig.ts': 'lumen-season-picker',
  'LumenStickySortGridRig.ts': 'lumen-sticky-sort-grid',
  'LumenMotionTheatreRig.ts': 'lumen-motion-theatre',
  'LumenMaskedWorldsRig.ts': 'lumen-masked-worlds',
};

const intentionallyUnbundledAssets = new Set([
  'images/collection-view-wow/cards/portrait/aurora-coast.jpg',
  'images/collection-view-wow/cards/wide/glacial-cave.jpg',
  'images/collection-view-wow/cards/wide/volcanic-night.jpg',
  // Roku SceneGraph only accepts custom label fonts from the application
  // package. These full source fonts remain available for regenerating the
  // small packaged Luna subsets, but must never enter the download queue.
  'fonts/NotoSansArabic-Regular.ttf',
  'fonts/NotoSansCJKjp-Regular.otf',
  'fonts/Nunito-Variable.ttf',
]);

function readDescriptor(bundleName: string): Descriptor {
  return JSON.parse(
    readFileSync(
      resolve(generatedAssetBundlesRoot, bundleName, 'asset-bundle.json'),
      'utf8'
    )
  ) as Descriptor;
}

function listRuntimeFiles(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolutePath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...listRuntimeFiles(absolutePath));
    } else if (!entry.name.endsWith('.md') && !entry.name.endsWith('.txt')) {
      files.push(relative(canonicalAssetsRoot, absolutePath));
    }
  }
  return files.sort();
}

function collectCachePaths(value: unknown): string[] {
  if (typeof value === 'string') {
    return value.startsWith('cachefs:/hosanna-assets/lumen-wow/')
      ? [value.split(',')[0].trim()]
      : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap(collectCachePaths);
  }
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectCachePaths);
  }
  return [];
}

describe('LUMEN WoW asset bundles', () => {
  it('materializes every static bundle payload under one content-addressed cache version', () => {
    const staticManifest = JSON.parse(
      readFileSync(
        resolve(assetBundleSourcesRoot, 'static-bundles.json'),
        'utf8'
      )
    ) as StaticBundleManifest;
    const cacheVersions = new Map<string, Set<string>>();
    const generatedFileTypes = new Set<string>();

    for (const bundle of staticManifest.bundles) {
      const descriptor = readDescriptor(bundle.bundleId);
      const cacheBundleId = bundle.cacheBundleId ?? bundle.bundleId;
      const versions = cacheVersions.get(cacheBundleId) ?? new Set<string>();
      versions.add(descriptor.version);
      cacheVersions.set(cacheBundleId, versions);

      expect(descriptor.cacheBundleId).toBe(cacheBundleId);
      expect(descriptor.version).toMatch(/^sha256:[0-9a-f]{64}$/);
      for (const asset of descriptor.assets) {
        const generatedFile = resolve(
          generatedAssetBundlesRoot,
          cacheBundleId,
          asset.fileName
        );
        const sourceFile = resolve(
          assetBundleSourcesRoot,
          bundle.sourceDir,
          asset.fileName
        );
        expect(existsSync(generatedFile)).toBe(true);
        expect(statSync(generatedFile).size).toBe(statSync(sourceFile).size);
        generatedFileTypes.add(asset.fileName.split('.').pop() ?? '');
      }
    }

    for (const versions of cacheVersions.values()) {
      expect(versions.size).toBe(1);
    }
    expect([...generatedFileTypes]).toEqual(
      expect.arrayContaining(['jpg', 'json', 'mp4', 'png'])
    );
  });

  it('precompiles theme fonts, nine-patch shapes, and masks into the required bundle', () => {
    const descriptor = readDescriptor('hosanna-samples-theme');
    const files = descriptor.assets.map((asset) => asset.fileName);

    expect(descriptor.version).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(files.some((fileName) => /^fonts\/.+\.(?:otf|ttf)$/.test(fileName))).toBe(true);
    expect(files.some((fileName) => /^shapes\/.+\.9\.png$/.test(fileName))).toBe(true);
    expect(files.some((fileName) => /^shapes\/.+-mask\.png$/.test(fileName))).toBe(true);
    expect(descriptor.assets.every((asset) => asset.required)).toBe(true);
  });

  it('defines one scoped public descriptor per top-level rig', () => {
    const declaredFiles = new Set<string>();

    for (const [rigFile, bundleName] of Object.entries(bundleNamesByRig)) {
      const descriptor = readDescriptor(bundleName);
      expect(descriptor.bundleId).toBe(bundleName);
      expect(descriptor.cacheBundleId).toBe(LUMEN_WOW_CACHE_BUNDLE_ID);
      expect(descriptor.version).toMatch(/^sha256:[0-9a-f]{64}$/);

      const fileNames = descriptor.assets.map((asset) => asset.fileName);
      expect(new Set(fileNames).size).toBe(fileNames.length);
      for (const asset of descriptor.assets) {
        declaredFiles.add(asset.fileName);
        expect(asset.key).toBe(asset.fileName);
        expect(asset.url).toBe(`/asset-bundles/lumen-wow/${asset.fileName}`);
        expect(asset.required).toBe(true);
        expect(existsSync(resolve(canonicalAssetsRoot, asset.fileName))).toBe(
          true
        );
      }

      const rigSource = readFileSync(resolve(__dirname, rigFile), 'utf8');
      expect(rigSource).toMatch(
        new RegExp(`bundleName\\s*=\\s*['"]${bundleName}['"]`)
      );
      expect(rigSource).toContain('extends BaseLumenScreenView');
    }

    const expectedFiles = listRuntimeFiles(canonicalAssetsRoot).filter(
      (fileName) => !intentionallyUnbundledAssets.has(fileName)
    );
    expect([...declaredFiles].sort()).toEqual(expectedFiles);
  });

  it('maps content and app-config cache URIs to public source files', () => {
    const content = JSON.parse(
      readFileSync(
        resolve(canonicalAssetsRoot, 'content/lumen-wow-content.json'),
        'utf8'
      )
    ) as unknown;
    const appConfig = JSON.parse(
      readFileSync(resolve(repoRoot, 'assets/meta/app.config.json'), 'utf8')
    ) as unknown;
    const cacheRoot = 'cachefs:/hosanna-assets/lumen-wow/';
    const cachePaths = [
      ...collectCachePaths(content),
      ...collectCachePaths(appConfig),
    ];

    expect(cachePaths.length).toBeGreaterThan(0);
    for (const cachePath of cachePaths) {
      expect(
        existsSync(resolve(canonicalAssetsRoot, cachePath.slice(cacheRoot.length)))
      ).toBe(true);
    }
  });

  it('packages small language fonts while keeping large media outside Roku assets', () => {
    expect(
      existsSync(resolve(repoRoot, 'assets/meta/mock-data/lumen-wow-content.json'))
    ).toBe(false);
    expect(existsSync(resolve(repoRoot, 'assets/fonts/lumen-language'))).toBe(true);
    expect(
      existsSync(resolve(repoRoot, 'assets/videos/collection-view-wow'))
    ).toBe(false);
    expect(existsSync(resolve(repoRoot, 'assets/videos/wow-samples'))).toBe(
      false
    );
  });

  it('uses embedded Roku-compatible font URIs and excludes fonts from the runtime bundle', () => {
    const appConfig = JSON.parse(
      readFileSync(resolve(repoRoot, 'assets/meta/app.config.json'), 'utf8')
    ) as {
      theme: {
        fonts: Record<string, {
          uri: string;
          size: number;
          delivery: string;
        }>;
      };
    };
    const languageBundle = readDescriptor('lumen-language-showcase');
    const expectedFontFiles = [
      'Nunito-LumenLanguage.ttf',
      'NotoSansArabic-LumenLanguage.ttf',
      'NotoSansCJKjp-LumenLanguage.otf',
    ];

    expect(languageBundle.assets.some((asset) => asset.fileName.startsWith('fonts/'))).toBe(false);
    for (const [key, font] of Object.entries(appConfig.theme.fonts)) {
      if (!key.startsWith('lumen-')) {
        continue;
      }
      expect(font.delivery).toBe('embedded');
      expect(font.uri).toMatch(/^pkg:\/assets\/fonts\/lumen-language\//);
      expect(font.size).toBeGreaterThan(0);
    }
    for (const fileName of expectedFontFiles) {
      const fontPath = resolve(repoRoot, 'assets/fonts/lumen-language', fileName);
      expect(existsSync(fontPath)).toBe(true);
      expect(statSync(fontPath).size).toBeLessThan(150_000);
    }
  });

  it('uses stable shared cache paths and aligns the local server port', () => {
    expect(lumenWowAssetPath('/images/example.png')).toBe(
      'cachefs:/hosanna-assets/lumen-wow/images/example.png'
    );
    expect(alignSamplesAssetServerPort('http://192.0.2.30:5171/')).toBe(
      'http://192.0.2.30:5170'
    );
    expect(alignSamplesAssetServerPort('https://cdn.example.com/assets/')).toBe(
      'https://cdn.example.com/assets'
    );
  });

  it('preserves structured bundle failure messages for the retry UI', () => {
    expect(
      getLumenBundleLoadErrorMessage({
        message: 'Asset bundle has failed required assets',
        manifest: {},
      })
    ).toBe('Asset bundle has failed required assets');
    expect(getLumenBundleLoadErrorMessage(new Error('Network offline'))).toBe(
      'Network offline'
    );
  });
});
