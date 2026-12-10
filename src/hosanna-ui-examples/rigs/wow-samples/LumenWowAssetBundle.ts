import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';
import {
  IHsFetchResponse,
  PlatformType,
} from '@hs-src/hosanna-bridge-core/api';
import { HsPromise } from '@hs-src/hosanna-bridge-core/Promises';
import { AssetBundleAsset } from '@hs-src/hosanna-bridge-core/assets/AssetBundleTypes';
import { JsonData } from '@hs-src/hosanna-bridge-core/brs-api';
import {
  getLocalContentServerUrl,
  LOCAL_CONTENT_SERVER_PORT,
} from '../../lib/LocalContentServer';
import { AsyncCommand } from '@hs-src/hosanna-ui/async/AsyncApi';
import { AssetBundleManager } from '@hs-src/hosanna-ui/lib/assets/AssetBundleManager';

const activeBundleLoads: Record<string, HsPromise<void>> = {};
let lumenBundleLoadTail = HsPromise.resolve<void>();

export const LUMEN_WOW_CACHE_BUNDLE_ID = 'lumen-wow';

type LumenWowAssetBundleDescriptor = JsonData & {
  bundleId?: string;
  cacheBundleId?: string;
  version?: string;
  assets?: AssetBundleAsset[];
};

export function lumenWowAssetPath(relativePath: string): string {
  return (
    'cachefs:/hosanna-assets/' +
    LUMEN_WOW_CACHE_BUNDLE_ID +
    '/' +
    relativePath.replace(/^\/+/, '')
  );
}

/**
 * Downloads one screen's public WoW manifest into the shared LUMEN cache. The
 * screen builds its synchronous content-backed state only after this resolves.
 */
export function ensureLumenWowAssetBundle(
  bundleName: string
): HsPromise<void> {
  const activeLoad = activeBundleLoads[bundleName];
  if (activeLoad) {
    return activeLoad;
  }

  const queuedLoad = lumenBundleLoadTail.then(
    () => loadLumenWowAssetBundle(bundleName),
    () => loadLumenWowAssetBundle(bundleName)
  );
  activeBundleLoads[bundleName] = queuedLoad;
  lumenBundleLoadTail = queuedLoad.then<void>(
    () => undefined,
    () => undefined
  );
  queuedLoad.catch(() => {
    delete activeBundleLoads[bundleName];
  });
  return queuedLoad;
}

/**
 * All screen descriptors share the same cache directory, so loads run behind
 * one queue to prevent overlapping assets from racing on the same .partial
 * file during rapid cross-screen navigation.
 */
function loadLumenWowAssetBundle(bundleName: string): HsPromise<void> {
  return new HsPromise<void>((resolve, reject) => {
    const baseUrl = resolveLumenWowAssetBaseUrl();
    console.info('[LUMEN] loading asset bundle', bundleName, 'from', baseUrl);
    fetchLumenWowDescriptor(baseUrl, bundleName)
      .then((descriptor) => {
        if (
          descriptor.bundleId !== undefined &&
          descriptor.bundleId !== bundleName
        ) {
          throw new Error('Unexpected LUMEN WoW asset bundle id');
        }
        if (!isContentAddressedBundleVersion(descriptor.version)) {
          throw new Error('LUMEN WoW asset bundle version is not content-addressed');
        }
        if (descriptor.cacheBundleId !== LUMEN_WOW_CACHE_BUNDLE_ID) {
          throw new Error('Unexpected LUMEN WoW cache bundle id');
        }
        return lumenAssetBundleManager().ensureBundle({
          bundleId: LUMEN_WOW_CACHE_BUNDLE_ID,
          version: descriptor.version,
          assets: normalizeAssetUrls(baseUrl, descriptor.assets ?? []),
          maxConcurrent: 2,
        });
      })
      .then(
        () => {
          console.info('[LUMEN] asset bundle ready', bundleName);
          resolve();
        },
        (error: unknown) => reject(error)
      );
  });
}

function isContentAddressedBundleVersion(version: unknown): version is string {
  return typeof version === 'string' && /^sha256:[0-9a-f]{64}$/.test(version);
}

function lumenAssetBundleManager(): AssetBundleManager {
  return AppUtils.resolve<AssetBundleManager>('assetBundleManager');
}

export function resolveLumenWowAssetBaseUrl(): string {
  if (AppUtils.getPlatform() === PlatformType.Web) {
    return '';
  }

  const explicitBaseUrl = AppUtils.getBuildConfig<string>(
    'lumenWow.assetBaseUrl',
    ''
  );
  if (explicitBaseUrl.trim()) {
    return trimTrailingSlash(explicitBaseUrl.trim());
  }

  const serverIp = AppUtils.getBuildConfig<string>('serverIp', '');
  if (serverIp.trim()) {
    return trimTrailingSlash(
      getLocalContentServerUrl(serverIp, '', LOCAL_CONTENT_SERVER_PORT)
    );
  }

  const assetServerBaseUrl = AppUtils.getBuildConfig<string>(
    'assetServer.baseUrl',
    ''
  );
  if (assetServerBaseUrl.trim()) {
    return trimTrailingSlash(assetServerBaseUrl.trim());
  }

  const gameAssetBaseUrl = AppUtils.getBuildConfig<string>(
    'game.assetBaseUrl',
    ''
  );
  if (gameAssetBaseUrl.trim()) {
    return alignSamplesAssetServerPort(gameAssetBaseUrl.trim());
  }

  throw new Error(
    'No LUMEN WoW asset server is configured. Start the web samples server ' +
      'and set assetServer.baseUrl to an address the device can reach.'
  );
}

export function alignSamplesAssetServerPort(baseUrl: string): string {
  const trimmed = trimTrailingSlash(baseUrl);
  return trimmed.replace(/:5171$/, ':' + String(LOCAL_CONTENT_SERVER_PORT));
}

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '');
}

function fetchLumenWowDescriptor(
  baseUrl: string,
  bundleName: string
): HsPromise<LumenWowAssetBundleDescriptor> {
  const manifestUrl = assetUrl(
    baseUrl,
    '/asset-bundles/' + bundleName + '/asset-bundle.json'
  );
  const command = new AsyncCommand();
  command.dispatch('Http.Get', {
    url: manifestUrl,
    forceText: true,
    maxMs: 10000,
  });
  return (command.promise as HsPromise<IHsFetchResponse>).then((response) => {
    if (!response.ok) {
      throw new Error(
        'LUMEN WoW descriptor request failed with status ' +
          String(response.status)
      );
    }
    const raw =
      response.text ??
      (response.json !== undefined ? JSON.stringify(response.json) : '');
    if (!raw) {
      throw new Error('LUMEN WoW descriptor response was empty');
    }
    return parseJson(raw) as LumenWowAssetBundleDescriptor;
  });
}

function normalizeAssetUrls(
  baseUrl: string,
  assets: AssetBundleAsset[]
): AssetBundleAsset[] {
  return assets.map((asset) => ({
    ...asset,
    url: asset.url.startsWith('/') ? assetUrl(baseUrl, asset.url) : asset.url,
  }));
}

function assetUrl(baseUrl: string, path: string): string {
  return baseUrl ? baseUrl + path : path;
}

function parseJson(raw: string): JsonData {
  if (typeof hs_native_roku !== 'undefined') {
    hs_native_roku('return ParseJson(raw)');
  }
  return JSON.parse(raw) as JsonData;
}
