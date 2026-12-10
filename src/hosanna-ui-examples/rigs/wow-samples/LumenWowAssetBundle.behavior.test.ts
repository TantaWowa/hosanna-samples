import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const bundleMocks = vi.hoisted(() => ({
  ensureBundle: vi.fn(),
  httpDispatch: vi.fn(),
  httpGet: vi.fn(),
}));

import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';
import {
  IHsFetchResponse,
  PlatformType,
} from '@hs-src/hosanna-bridge-core/api';
import { HsPromise } from '@hs-src/hosanna-bridge-core/Promises';
import { AsyncCommand } from '@hs-src/hosanna-ui/async/AsyncApi';
import {
  ensureLumenWowAssetBundle,
  LUMEN_WOW_CACHE_BUNDLE_ID,
  resolveLumenWowAssetBaseUrl,
} from './LumenWowAssetBundle';

interface Deferred<T> {
  promise: HsPromise<T>;
  resolve(value: T): void;
}

function createDeferred<T>(): Deferred<T> {
  let resolvePromise: (value: T) => void = (_value: T): void => {};
  const promise = new HsPromise<T>((resolve) => {
    resolvePromise = (value: T) => resolve(value);
  });
  return { promise, resolve: resolvePromise };
}

function toNativePromise<T>(promise: HsPromise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    promise.then(
      (value) => resolve(value),
      (error: unknown) => reject(error)
    );
  });
}

function descriptorForUrl(url: string): string {
  const match = /\/asset-bundles\/([^/]+)\/asset-bundle\.json$/.exec(url);
  const bundleId = match?.[1] ?? 'unknown-bundle';
  return JSON.stringify({
    bundleId,
    cacheBundleId: LUMEN_WOW_CACHE_BUNDLE_ID,
    version: `sha256:${'0'.repeat(64)}`,
    assets: [],
  });
}

function responseWithText(text: string): IHsFetchResponse {
  return {
    ok: true,
    status: 200,
    statusText: 'OK',
    text,
    headers: {},
    ipAddress: '',
  };
}

describe('LUMEN WoW asset bundle loading', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    bundleMocks.ensureBundle.mockReset();
    bundleMocks.httpDispatch.mockReset();
    bundleMocks.httpGet.mockReset();
    vi.spyOn(AppUtils, 'getPlatform').mockReturnValue(PlatformType.Web);
    vi.spyOn(AppUtils, 'getBuildConfig').mockReturnValue('');
    vi.spyOn(AppUtils, 'resolve').mockReturnValue({
      ensureBundle: (args: unknown) => bundleMocks.ensureBundle(args),
    } as never);

    bundleMocks.httpGet.mockImplementation((url: string) =>
      HsPromise.resolve(responseWithText(descriptorForUrl(url)))
    );
    vi.spyOn(AsyncCommand.prototype, 'dispatch').mockImplementation(
      function (this: AsyncCommand, command: string, args?: unknown) {
        const request = args as { url: string };
        bundleMocks.httpDispatch(command, args, this.taskId);
        this.promise = bundleMocks.httpGet(request.url);
      }
    );
    bundleMocks.ensureBundle.mockImplementation(() => HsPromise.resolve({}));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('serializes different screen descriptors that share the cache bundle', async () => {
    const firstDownload = createDeferred<unknown>();
    const secondDownload = createDeferred<unknown>();
    bundleMocks.ensureBundle
      .mockReturnValueOnce(firstDownload.promise)
      .mockReturnValueOnce(secondDownload.promise);

    const firstLoad = ensureLumenWowAssetBundle('lumen-queue-first');
    const secondLoad = ensureLumenWowAssetBundle('lumen-queue-second');

    expect(bundleMocks.ensureBundle).toHaveBeenCalledTimes(1);
    expect(bundleMocks.httpGet).toHaveBeenCalledTimes(1);

    firstDownload.resolve({});

    expect(bundleMocks.ensureBundle).toHaveBeenCalledTimes(2);
    expect(bundleMocks.httpGet).toHaveBeenCalledTimes(2);

    secondDownload.resolve({});
    await expect(toNativePromise(firstLoad)).resolves.toBeUndefined();
    await expect(toNativePromise(secondLoad)).resolves.toBeUndefined();
  });

  it('returns a rejected promise when Roku has no reachable asset server', async () => {
    vi.mocked(AppUtils.getPlatform).mockReturnValue(PlatformType.Roku);

    let load: HsPromise<void> | undefined;
    expect(() => {
      load = ensureLumenWowAssetBundle('lumen-missing-server');
    }).not.toThrow();

    await expect(toNativePromise(load!)).rejects.toThrow(
      'No LUMEN WoW asset server is configured'
    );
  });

  it('uses the generic asset server URL for Roku bundle requests', async () => {
    vi.mocked(AppUtils.getPlatform).mockReturnValue(PlatformType.Roku);
    vi.mocked(AppUtils.getBuildConfig).mockImplementation(
      (key: string, defaultValue?: unknown) =>
        (key === 'assetServer.baseUrl'
          ? 'http://192.0.2.30:5170/'
          : defaultValue) as never
    );

    expect(resolveLumenWowAssetBaseUrl()).toBe('http://192.0.2.30:5170');

    const load = ensureLumenWowAssetBundle('lumen-generic-asset-server');
    await expect(toNativePromise(load)).resolves.toBeUndefined();
    expect(bundleMocks.httpDispatch).toHaveBeenCalledWith(
      'Http.Get',
      {
        url: 'http://192.0.2.30:5170/asset-bundles/lumen-generic-asset-server/asset-bundle.json',
        forceText: true,
        maxMs: 10000,
      },
      'default'
    );
  });

  it('keeps an explicit legacy serverIp ahead of the generated generic URL', () => {
    vi.mocked(AppUtils.getPlatform).mockReturnValue(PlatformType.Roku);
    vi.mocked(AppUtils.getBuildConfig).mockImplementation(
      (key: string, defaultValue?: unknown) =>
        ({
          serverIp: '192.0.2.40',
          'assetServer.baseUrl': 'http://192.0.2.30:5170',
        }[key] ?? defaultValue) as never
    );

    expect(resolveLumenWowAssetBaseUrl()).toBe('http://192.0.2.40:5170');
  });

  it('rejects malformed descriptor JSON and permits a retry', async () => {
    bundleMocks.httpGet.mockReturnValueOnce(
      HsPromise.resolve(responseWithText('<html>not a descriptor</html>'))
    );

    const failedLoad = ensureLumenWowAssetBundle('lumen-malformed-json');
    await expect(toNativePromise(failedLoad)).rejects.toBeInstanceOf(
      SyntaxError
    );
    expect(bundleMocks.ensureBundle).not.toHaveBeenCalled();

    const retryLoad = ensureLumenWowAssetBundle('lumen-malformed-json');
    await expect(toNativePromise(retryLoad)).resolves.toBeUndefined();
    expect(bundleMocks.ensureBundle).toHaveBeenCalledTimes(1);
  });
});
