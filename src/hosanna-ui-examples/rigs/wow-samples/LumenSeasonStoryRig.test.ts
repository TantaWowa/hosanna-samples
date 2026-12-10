import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CollectionViewDirection } from '@hs-src/hosanna-list/CollectionViewAPI';
import { Expression } from '@hs-src/hosanna-bridge-core/api';
import { prepareUITestEnv } from '@hs-src/hosanna-ui/lib/test-utils';
import type { AppConfig } from '@hs-src/hosanna-ui/views/lib/AppConfig';
import type { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import {
  LUMEN_SEASON_STORY_ROWS,
  LumenSeasonStoryRigView,
  progressForLumenSeasonFocus,
  progressForLumenSeasonRow,
} from './LumenSeasonStoryRig';
import {
  buildLumenWowRows,
  LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT,
  LumenWowContentConfig,
} from './LumenWowContent';
import {
  createLumenResponsiveLayout,
  
} from './LumenResponsiveLayout';
import { LumenSeasonStoryBackdropView } from './LumenSeasonStoryBackdrop';

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function prepareSeasonStoryDevice(
  expression: Expression,
  width: number,
  height: number
): void {
  prepareUITestEnv({
    __hs_container: {
      hosannaDevice: { expression, resolutionInfo: { width, height } },
      instancePool: {
        get: vi.fn((_key: string, ctor: new () => unknown) => new ctor()),
        release: vi.fn(),
        getClassDefaults: vi.fn(() => ({})),
      },
      notificationCenter: {
        subscribe: vi.fn(),
        unsubscribe: vi.fn(),
        dispatch: vi.fn(),
      },
      appConfig: {
        resolveRowStyle: vi.fn(() => ({ success: true })),
        set: vi.fn(),
        resetCache: vi.fn(),
      },
      viewManager: { registerControlWithError: vi.fn() },
    },
  });
}

function renderSeasonStoryCollection(
  expression: Expression,
  width: number,
  height: number
): ViewStruct<ViewState> {
  prepareSeasonStoryDevice(expression, width, height);
  vi.stubGlobal(
    'ReadAsciiFile',
    vi.fn((uri: string) => readFileSync(
      resolve(
        process.cwd(),
        uri
          .replace('cachefs:/hosanna-assets/lumen-wow/', 'asset-bundles/lumen-wow/')
          .replace('pkg:/', '')
      ),
      'utf8'
    ))
  );
  const rig = new LumenSeasonStoryRigView() as unknown as {
    onBundleLoaded(): void;
    getLoadedViews(): ViewStruct<ViewState>[];
  };
  rig.onBundleLoaded();
  const pending = [...rig.getLoadedViews()];
  while (pending.length > 0) {
    const candidate = pending.shift()!;
    if (candidate.state.id === 'lumenSeasonStoryCollection') {
      return candidate;
    }
    pending.push(...candidate._children);
  }
  throw new Error('Season Story collection was not rendered');
}

describe('LumenSeasonStoryRig', () => {
  

  it('maps each of the five season rows to a stable story beat', () => {
    expect(progressForLumenSeasonRow(0)).toBe(0);
    expect(progressForLumenSeasonRow(1)).toBe(0.25);
    expect(progressForLumenSeasonRow(2)).toBe(0.5);
    expect(progressForLumenSeasonRow(4)).toBe(1);
    expect(progressForLumenSeasonRow(5)).toBe(1.25);
  });

  it('uses the row focus signal as a continuous forward and backward story scrubber', () => {
    expect(
      progressForLumenSeasonFocus(2, 0.4, CollectionViewDirection.Forward)
    ).toBe(0.35);
    expect(
      progressForLumenSeasonFocus(2, 0.6, CollectionViewDirection.Backward)
    ).toBe(0.6);
    expect(
      progressForLumenSeasonFocus(5, 0.5, CollectionViewDirection.Forward)
    ).toBe(1.125);
  });

  it('adds ten items to every horizontal season-story row', () => {
    const content = JSON.parse(
      readFileSync(
        resolve(process.cwd(), 'asset-bundles/lumen-wow/content/lumen-wow-content.json'),
        'utf8'
      )
    ) as LumenWowContentConfig;
    const rows = buildLumenWowRows(LUMEN_SEASON_STORY_ROWS, content);

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      expect(rows[rowIndex].items).toHaveLength(
        LUMEN_SEASON_STORY_ROWS[rowIndex].storyIds.length +
          LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT
      );
    }
  });

  it('provides episode summaries for the season-story details panel', () => {
    const content = JSON.parse(
      readFileSync(
        resolve(process.cwd(), 'asset-bundles/lumen-wow/content/lumen-wow-content.json'),
        'utf8'
      )
    ) as LumenWowContentConfig;
    const rows = buildLumenWowRows(LUMEN_SEASON_STORY_ROWS, content);

    expect(rows[0].items[0]).toMatchObject({
      title: 'Aurora Coast',
      metadata: '4K  /  48 MIN  /  NATURE',
      description: 'Where the northern sky pours colour across a sleeping ocean.',
    });
  });

  

  it.each([
    
    { name: 'TV', expression: Expression.TV, width: 1920, height: 1080, snap: false },
  ])('sets pointer paging appropriately on $name', ({
    expression,
    width,
    height,
    snap,
  }) => {
    const collection = renderSeasonStoryCollection(expression, width, height);

    const collectionState = collection.state as ViewState & {
      pointerScrollSnapToFocus?: boolean;
    };
    expect(collectionState.pointerScrollSnapToFocus).toBe(snap);
  });

  it('retries native initial focus until the loaded collection is mounted', () => {
    vi.useFakeTimers();
    prepareUITestEnv({
      __hs_container: {
        notificationCenter: {
          subscribe: vi.fn(),
          unsubscribe: vi.fn(),
          dispatch: vi.fn(),
        },
        appConfig: {
          resolveRowStyle: vi.fn(() => ({ success: true })),
        },
        viewManager: {
          registerControlWithError: vi.fn(),
        },
      },
    });
    const rig = new LumenSeasonStoryRigView();
    const mountedCollection = {};
    let lookupCount = 0;
    vi.spyOn(
      rig as unknown as { getCollectionView(): unknown },
      'getCollectionView'
    ).mockImplementation(() => {
      lookupCount++;
      return lookupCount >= 3 ? mountedCollection : undefined;
    });
    const setFocusedSubview = vi.spyOn(
      rig as unknown as { setFocusedSubview(id: string): void },
      'setFocusedSubview'
    ).mockImplementation(() => {});

    rig.onAppear();
    vi.advanceTimersByTime(0);
    expect(setFocusedSubview).not.toHaveBeenCalled();
    vi.advanceTimersByTime(16);
    expect(setFocusedSubview).not.toHaveBeenCalled();
    vi.advanceTimersByTime(16);

    expect(setFocusedSubview).toHaveBeenCalledOnce();
    expect(setFocusedSubview).toHaveBeenCalledWith(
      'lumenSeasonStoryCollection'
    );
  });
});
