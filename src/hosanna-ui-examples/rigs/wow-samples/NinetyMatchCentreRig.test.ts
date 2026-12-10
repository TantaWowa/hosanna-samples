import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Expression } from '@hs-src/hosanna-bridge-core/api';
import {
  ISGNGroup,
  ISGNVideo,
  VideoControl,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { prepareUITestEnv } from '@hs-src/hosanna-ui/lib/test-utils';
import {
  ViewState,
  ViewStruct,
} from '@hs-src/hosanna-ui/views/lib/view-api';
import { NinetyMatchCentreRigView } from './NinetyMatchCentreRig';

const ROOT = process.cwd();
const RIG_PATH = resolve(
  ROOT,
  'src/hosanna-ui-examples/rigs/wow-samples/NinetyMatchCentreRig.ts'
);
const VIDEO_PATH = resolve(
  ROOT,
  'asset-bundles/ninety-match-centre/videos/wow-samples/ninety-match.mp4'
);
const ATTRIBUTION_PATH = resolve(
  ROOT,
  'asset-bundles/ninety-match-centre/videos/wow-samples/README.md'
);
const BUNDLE_DESCRIPTOR_PATH = resolve(
  ROOT,
  'public/asset-bundles/ninety-match-centre/asset-bundle.json'
);

interface TestableNinetyMatchCentreRig {
  isDirty: boolean;
  isVideoBundleLoaded: boolean;
  isPlaying: boolean;
  renderer: ISGNGroup | undefined;
  videoComponent: ISGNVideo | undefined;
  applyStateChanges(nextState?: ViewState): void;
  onAppear(): void;
  getViews(): ViewStruct<ViewState>[];
  getVideoBundleLoadingViews(): ViewStruct<ViewState>[];
  togglePlayback(): void;
  startVideoPlayback(video: ISGNVideo | undefined): void;
}

function prepareTestEnvironment(
  expression: Expression,
  width: number,
  height: number
): void {
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  prepareUITestEnv({
    __hs_container: {
      hosannaDevice: {
        expression,
        resolutionInfo: { width, height },
        screenInfo: {
          safeAreaInsets: insets,
          interactionInsets: insets,
        },
      },
      notificationCenter: {
        subscribe: vi.fn(),
        unsubscribe: vi.fn(),
        dispatch: vi.fn(),
      },
      viewManager: {
        registerControlWithError: vi.fn(),
      },
      instancePool: {
        get: vi.fn((_key: string, ctor: new () => unknown) => new ctor()),
        release: vi.fn(),
        getClassDefaults: vi.fn(() => ({})),
      },
    },
  });
}

function prepareRokuTestEnvironment(): void {
  prepareTestEnvironment(Expression.TV, 1920, 1080);
}

function flattenStructs(
  structs: ViewStruct<ViewState>[]
): ViewStruct<ViewState>[] {
  const flattened: ViewStruct<ViewState>[] = [];
  for (const struct of structs) {
    flattened.push(struct);
    flattened.push(...flattenStructs(struct._children));
  }
  return flattened;
}

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('NINETY Match Centre rig contract', () => {
  it('loads its looping MP4 from the shared WoW asset cache', () => {
    const source = readFileSync(RIG_PATH, 'utf8');
    expect(source).toContain(
      "const NINETY_MATCH_BUNDLE_NAME = 'ninety-match-centre'"
    );
    expect(source).toContain(
      "const NINETY_MATCH_VIDEO_PATH = 'videos/wow-samples/ninety-match.mp4'"
    );
    expect(source).toContain(
      'ensureLumenWowAssetBundle(NINETY_MATCH_BUNDLE_NAME)'
    );
    expect(source).toContain('this.videoContent.url = NINETY_MATCH_VIDEO_URI');
    expect(source).toContain('video.loop = true');
    expect(source).toContain('getNinetyMatchState(this.matchMinute)');
    expect(source).toContain("this.panelMode === 'formation' ? 'stats' : 'formation'");
    expect(source).not.toContain('http://');
    expect(source).not.toContain('https://');
  });

  it('publishes the licensed source through a scoped bundle descriptor', () => {
    expect(existsSync(VIDEO_PATH)).toBe(true);
    const attribution = readFileSync(ATTRIBUTION_PATH, 'utf8');
    expect(attribution).toContain('NaBUru38');
    expect(attribution).toContain('CC BY-SA 4.0');
    expect(attribution).toContain('transcoded from VP9/WebM to muted H.264/MP4');

    const descriptor = JSON.parse(
      readFileSync(BUNDLE_DESCRIPTOR_PATH, 'utf8')
    ) as {
      bundleId: string;
      cacheBundleId: string;
      version: string;
      assets: Array<{
        key: string;
        url: string;
        fileName: string;
        required: boolean;
      }>;
    };
    expect(descriptor).toEqual({
      bundleId: 'ninety-match-centre',
      cacheBundleId: 'lumen-wow',
      version: expect.stringMatching(/^sha256:[0-9a-f]{64}$/),
      assets: [
        {
          key: 'videos/wow-samples/ninety-match.mp4',
          url: '/asset-bundles/lumen-wow/videos/wow-samples/ninety-match.mp4',
          fileName: 'videos/wow-samples/ninety-match.mp4',
          required: true,
        },
      ],
    });
  });

  it.each([
    {
      name: 'TV',
      expression: Expression.TV,
      width: 1920,
      height: 1080,
      loadedRootId: 'ninetyMatchRoot',
      initialFocusId: 'ninetyInputTarget',
    },
    
  ])('replaces the loading focus tree with direct $name controls', ({
    expression,
    width,
    height,
    loadedRootId,
    initialFocusId,
  }) => {
    prepareTestEnvironment(expression, width, height);
    const rig = new NinetyMatchCentreRigView() as unknown as
      TestableNinetyMatchCentreRig;

    expect(rig.getViews()[0].state.id).toBe('ninetyMatchBundleLoadingRoot');

    rig.isVideoBundleLoaded = true;
    const loadedViews = rig.getViews();
    expect(loadedViews[0].state.id).toBe(loadedRootId);
    expect(
      flattenStructs(loadedViews).find(
        ({ state }) => state.id === initialFocusId
      )?.state.isInitialFocus
    ).toBe(true);
  });

  it.each([
    {
      name: 'TV',
      expression: Expression.TV,
      width: 1920,
      height: 1080,
      focusId: 'ninetyInputTarget',
    },
    
  ])('restores $name focus after the loaded controls mount', ({
    expression,
    width,
    height,
    focusId,
  }) => {
    vi.useFakeTimers();
    prepareTestEnvironment(expression, width, height);
    const rig = new NinetyMatchCentreRigView() as unknown as
      TestableNinetyMatchCentreRig;
    const mountedControl = {};
    let lookupCount = 0;
    vi.spyOn(
      rig as unknown as {
        getSubView(id: string, isDeepSearch?: boolean): unknown;
      },
      'getSubView'
    ).mockImplementation((id) => {
      if (id !== focusId) {
        return undefined;
      }
      lookupCount++;
      return lookupCount >= 3 ? mountedControl : undefined;
    });
    const setFocusedSubview = vi.spyOn(
      rig as unknown as { setFocusedSubview(id: string): void },
      'setFocusedSubview'
    ).mockImplementation(() => {});

    rig.isVideoBundleLoaded = true;
    rig.onAppear();
    vi.advanceTimersByTime(0);
    expect(setFocusedSubview).not.toHaveBeenCalled();
    vi.advanceTimersByTime(16);
    expect(setFocusedSubview).not.toHaveBeenCalled();
    vi.advanceTimersByTime(16);

    expect(setFocusedSubview).toHaveBeenCalledOnce();
    expect(setFocusedSubview).toHaveBeenCalledWith(focusId);
  });

  it('restores video-first SceneGraph order after view reconciliation', () => {
    prepareTestEnvironment(Expression.TV, 1920, 1080);
    const rig = new NinetyMatchCentreRigView() as unknown as
      TestableNinetyMatchCentreRig;
    const overlay = {};
    const video = {
      isSameNode: (node: unknown) => node === video,
    } as unknown as ISGNVideo;
    const children: unknown[] = [overlay, video];
    const renderer = {
      div: {},
      getChildCount: () => children.length,
      getChild: (index: number) => children[index],
      removeChild: vi.fn((child: unknown) => {
        const index = children.indexOf(child);
        if (index >= 0) {
          children.splice(index, 1);
        }
        return index >= 0;
      }),
      insertChild: vi.fn((child: unknown, index: number) => {
        children.splice(index, 0, child);
        return true;
      }),
    } as unknown as ISGNGroup;

    rig.renderer = renderer;
    rig.videoComponent = video;
    rig.isDirty = false;
    rig.applyStateChanges();

    expect(children).toEqual([video, overlay]);
    expect(renderer.removeChild).toHaveBeenCalledWith(video);
    expect(renderer.insertChild).toHaveBeenCalledWith(video, 0);
  });

  it('ignores playback toggles until loaded and preserves pause after startup', () => {
    vi.useFakeTimers();
    prepareRokuTestEnvironment();
    const rig = new NinetyMatchCentreRigView() as unknown as
      TestableNinetyMatchCentreRig;
    const video = { control: VideoControl.Stop } as ISGNVideo;
    rig.videoComponent = video;

    rig.togglePlayback();
    expect(rig.isPlaying).toBe(true);
    expect(video.control).toBe(VideoControl.Stop);

    rig.isVideoBundleLoaded = true;
    rig.togglePlayback();
    expect(rig.isPlaying).toBe(false);
    expect(video.control).toBe(VideoControl.Pause);

    rig.startVideoPlayback(video);
    expect(video.control).toBe(VideoControl.Play);
    vi.advanceTimersByTime(160);
    expect(video.control).toBe(VideoControl.Pause);
  });
});
