import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Expression, Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { prepareUITestEnv } from '@hs-src/hosanna-ui/lib/test-utils';
import {
  ViewState,
  ViewStruct,
} from '@hs-src/hosanna-ui/views/lib/view-api';
import {
  LUMEN_AI_SEARCH_QUERY,
  LumenAiSearchDemoController,
  LumenAiSearchDemoState,
} from './LumenAiSearchDemoController';
import {
  buildLumenAiSearchResultRow,
  LUMEN_AI_SEARCH_RESULT_STORY_IDS,
  LumenAiSearchDemoRigView,
} from './LumenAiSearchDemoRig';
import { LumenAtmosphericBackdropView } from './LumenAtmosphericBackdrop';
import type { LumenWowContentConfig } from './LumenWowContent';

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
});

function prepareRigDevice(
  expression: Expression,
  width: number,
  height: number
): void {
  prepareUITestEnv({
    __hs_container: {
      hosannaDevice: {
        expression,
        resolutionInfo: { width, height },
      },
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
      focusManager: {
        setFocus: vi.fn(),
        focusedView: { isDescendantOf: vi.fn().mockReturnValue(false) },
      },
      inputAdapterManager: {
        getAdapter: vi.fn((name: string) =>
          name === 'touch' ? { enabled: true } : undefined
        ),
      },
      appConfig: {
        resolveRowStyle: vi.fn(() => ({ success: true })),
      },
      viewManager: {
        invalidateViewState: vi.fn(),
        invalidateViewLayout: vi.fn(),
        forceInvalidateViewState: vi.fn(),
        registerControlWithError: vi.fn(),
      },
    },
  });
  vi.stubGlobal(
    'ReadAsciiFile',
    vi.fn((uri: string) =>
      fs.readFileSync(
        path.resolve(
          process.cwd(),
          uri
            .replace(
              'cachefs:/hosanna-assets/lumen-wow/',
              'asset-bundles/lumen-wow/'
            )
            .replace('pkg:/', '')
        ),
        'utf8'
      )
    )
  );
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

function findStruct(
  structs: ViewStruct<ViewState>[],
  id: string
): ViewStruct<ViewState> | undefined {
  return flattenStructs(structs).find((struct) => struct.state.id === id);
}

function renderLoadedRig(
  rig: LumenAiSearchDemoRigView
): ViewStruct<ViewState>[] {
  const loadedRig = rig as unknown as {
    onBundleLoaded(): void;
    getLoadedViews(): ViewStruct<ViewState>[];
  };
  loadedRig.onBundleLoaded();
  return loadedRig.getLoadedViews();
}

function renderDecoratedLoadedRig(
  rig: LumenAiSearchDemoRigView
): ViewStruct<ViewState>[] {
  const views = renderLoadedRig(rig);
  return (rig as unknown as {
    decorateViews(
      views: ViewStruct<ViewState>[],
      isSkeletonMode: boolean
    ): ViewStruct<ViewState>[] | undefined;
  }).decorateViews(views, false) ?? [];
}

describe('LumenAiSearchDemoController', () => {
  it('plays the deterministic listening, interpreting and results sequence', () => {
    vi.useFakeTimers();
    const states: LumenAiSearchDemoState[] = [];
    const controller = new LumenAiSearchDemoController(
      (state) => states.push(state),
      {
        speechDelayMs: 4,
        waveformFrameMs: 1,
        transcriptHoldMs: 1,
        resultsDelayMs: 1,
      }
    );

    controller.start();
    vi.runAllTimers();

    expect(states[0]).toEqual({
      phase: 'listening',
      queryText: '',
      waveformFrame: 0,
    });
    expect(states.some((state) => state.phase === 'interpreting')).toBe(true);
    expect(states[states.length - 1]).toEqual({
      phase: 'results',
      queryText: LUMEN_AI_SEARCH_QUERY,
      waveformFrame: 0,
    });
  });

  it('waits for the spoken query before revealing text and delays results', () => {
    vi.useFakeTimers();
    const states: LumenAiSearchDemoState[] = [];
    const controller = new LumenAiSearchDemoController(
      (state) => states.push(state),
      {
        speechDelayMs: 40,
        waveformFrameMs: 10,
        transcriptHoldMs: 30,
        resultsDelayMs: 50,
      }
    );

    controller.start();
    vi.advanceTimersByTime(39);

    expect(states.every((state) => state.queryText === '')).toBe(true);

    vi.advanceTimersByTime(1);
    expect(states[states.length - 1]).toEqual({
      phase: 'listening',
      queryText: LUMEN_AI_SEARCH_QUERY,
      waveformFrame: 0,
    });

    vi.advanceTimersByTime(30);
    expect(states[states.length - 1]?.phase).toBe('interpreting');

    vi.advanceTimersByTime(49);
    expect(states[states.length - 1]?.phase).toBe('interpreting');

    vi.advanceTimersByTime(1);
    expect(states[states.length - 1]?.phase).toBe('results');
  });

  it('cancels the running take when reset', () => {
    vi.useFakeTimers();
    const states: LumenAiSearchDemoState[] = [];
    const controller = new LumenAiSearchDemoController(
      (state) => states.push(state),
      {
        speechDelayMs: 10,
        waveformFrameMs: 2,
        transcriptHoldMs: 10,
        resultsDelayMs: 10,
      }
    );

    controller.start();
    controller.reset();
    vi.runAllTimers();

    expect(states[states.length - 1]?.phase).toBe('idle');
    expect(states.some((state) => state.phase === 'results')).toBe(false);
  });
});

describe('LumenAiSearchDemoRig bundle lifecycle', () => {
  it('does not focus loaded controls while a pooled screen is still loading', () => {
    vi.useFakeTimers();
    prepareRigDevice(Expression.TV, 1920, 1080);
    const rig = new LumenAiSearchDemoRigView();
    const setFocusedSubview = vi.spyOn(
      rig as unknown as { setFocusedSubview(id: string): void },
      'setFocusedSubview'
    );

    rig.onWillReuse();
    vi.runAllTimers();

    expect(setFocusedSubview).not.toHaveBeenCalled();
  });
});

describe('Lumen AI Search backdrop details', () => {
  it('starts its reusable story details hidden before lifecycle callbacks run', () => {
    prepareRigDevice(Expression.TV, 1920, 1080);
    const backdrop = new LumenAtmosphericBackdropView();
    backdrop.width = 1920;
    backdrop.height = 1080;
    backdrop.initialDetailsVisible = false;

    const rendered = (
      backdrop as unknown as { getViews(): ViewStruct<ViewState>[] }
    ).getViews();
    const details = findStruct(rendered, 'lumenBackdropDetails');

    expect(details?.state).toMatchObject({
      opacity: 0,
      translation: [90, 82],
    });
  });
});

describe('buildLumenAiSearchResultRow', () => {
  it('orders the fixed recording results and reuses LUMEN fragments', () => {
    const config = {
      stories: LUMEN_AI_SEARCH_RESULT_STORY_IDS.map((id, index) => ({
        id,
        eyebrow: `EYEBROW ${index}`,
        title: `TITLE ${index}`,
        metadata: '4K',
        description: 'Description',
        accentColor: '#4DE6E8',
        backdropUrl: `backdrop-${index}`,
        landscapeUrl: `landscape-${index}`,
        wideUrl: `wide-${index}`,
        portraitUrl: `portrait-${index}`,
      })),
      journeyRows: [],
      rowFocusJourneyRows: [],
      atmosphereRows: [],
      motionRows: [],
      maskedWorldRows: [],
    } satisfies LumenWowContentConfig;

    const row = buildLumenAiSearchResultRow(config);

    expect(row.settingsKey).toBe('rows.wow.journey.bottomShelf');
    expect(row.items.map((item) => item.imageUrl)).toEqual([
      'landscape-0',
      'landscape-1',
      'landscape-2',
      'landscape-3',
    ]);
    expect(row.items.map((item) => item.cellSettingsKey)).toEqual([
      'cells.wow.landscape',
      'cells.wow.landscapeQuiet',
      'cells.wow.landscape',
      'cells.wow.landscapeQuiet',
    ]);
  });
});

describe('LumenAiSearchDemoRig responsive layout', () => {

  

  it('keeps the original 1920x1080 TV composition exact', () => {
    prepareRigDevice(Expression.TV, 1920, 1080);

    const rig = new LumenAiSearchDemoRigView();
    const rendered = renderLoadedRig(rig);
    const backdrop = findStruct(rendered, 'lumenAiSearchBackdrop');
    const startButton = findStruct(rendered, 'lumenAiSearchStartButton');
    const results = findStruct(rendered, 'lumenAiSearchResults');

    expect(backdrop?.state).toMatchObject({
      width: 1920,
      height: 1080,
      initialDetailsVisible: false,
    });
    expect(backdrop?.state.scale).toBeUndefined();
    expect(backdrop?.state.translation).toBeUndefined();
    expect(startButton?.state).toMatchObject({
      width: 360,
      height: 72,
      translation: [0, 292],
    });
    expect(results?.state).toMatchObject({
      viewportHeight: 1080,
      clippingRect: [0, 0, 1920, 1080],
      canReceiveFocus: false,
    });
    expect(results?.state.scale).toBeUndefined();
    expect(results?.state.translation).toBeUndefined();
  });
});
