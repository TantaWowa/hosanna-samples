import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Expression, type IHosannaInsets } from '@hs-src/hosanna-bridge-core/api';
import { prepareUITestEnv } from '@hs-src/hosanna-ui/lib/test-utils';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import type {
  ViewState,
  ViewStruct,
} from '@hs-src/hosanna-ui/views/lib/view-api';
import { SafeAreaPresentation } from '@hs-src/hosanna-ui/views/screens/SafeAreaScreen';
import { BaseExampleScreenView } from './BaseExampleScreen';
import {
  BaseLumenScreenView,
  resolveLumenFullBleedHeaderImageUri,
} from './wow-samples/BaseLumenScreen';

function prepareTouchDevice(
  expression: Expression,
  width: number,
  height: number,
  interactionInsets?: IHosannaInsets,
  tvRenderingRegression = false,
): void {
  prepareUITestEnv({
    __hs_container: {
      hosannaDevice: {
        expression,
        resolutionInfo: { width, height },
        screenInfo: interactionInsets
          ? { safeAreaInsets: interactionInsets, interactionInsets }
          : undefined,
      },
      inputAdapterManager: {
        getAdapter: vi.fn((name: string) =>
          name === 'touch' ? { enabled: true } : undefined
        ),
      },
      buildConfig: {
        getConfig: vi.fn((path: string, defaultValue?: unknown) =>
          path === 'testing.tvRenderingRegression'
            ? tvRenderingRegression
            : defaultValue
        ),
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
      viewManager: {
        invalidateViewState: vi.fn(),
        invalidateViewLayout: vi.fn(),
        forceInvalidateViewState: vi.fn(),
        registerControlWithError: vi.fn(),
      },
    },
  });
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

class GenericTouchRigView extends BaseExampleScreenView<ViewState> {
  protected override getViews(): ViewStruct<ViewState>[] {
    return [Rectangle({ id: 'genericTouchRigContent', width: 100, height: 100 })];
  }

  renderDecorated(): ViewStruct<ViewState>[] {
    return this.decorateViews(this.getViews(), false) ?? [];
  }

  designSize(): [number, number] {
    return [this.getRigDesignWidth(), this.getRigDesignHeight()];
  }
}

class OptOutTouchRigView extends GenericTouchRigView {
  protected override showUniversalBackButton = false;
}

class FullBleedTouchRigView extends GenericTouchRigView {
  protected override safeAreaPresentation = SafeAreaPresentation.FullBleed;
}

class LoadingLumenRigView extends BaseLumenScreenView<ViewState> {
  protected readonly bundleName = 'lumen-language-showcase';

  protected getLoadedViews(): ViewStruct<ViewState>[] {
    return [Rectangle({ id: 'loadedLumenContent', width: 100, height: 100 })];
  }

  renderDecoratedLoadingState(): ViewStruct<ViewState>[] {
    return this.decorateViews(this.getViews(), false) ?? [];
  }

  renderDecoratedErrorState(): ViewStruct<ViewState>[] {
    this.bundleLoadError = 'Asset server unavailable';
    return this.renderDecoratedLoadingState();
  }

  renderDecoratedLoadedState(): ViewStruct<ViewState>[] {
    this.isBundleLoaded = true;
    return this.decorateViews(this.getViews(), false) ?? [];
  }

  designSize(): [number, number] {
    return [this.getRigDesignWidth(), this.getRigDesignHeight()];
  }
}

class TvLumenRigView extends LoadingLumenRigView {
  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    return [Rectangle({
      id: 'loadedTvLumenContent',
      width: 1920,
      height: 1080,
    })];
  }
}

describe('BaseExampleScreen universal touch back button', () => {
  beforeEach(() => {
    prepareTouchDevice(Expression.TV, 1920, 1080);
  });

  it('retains the larger touch affordance for TV-sized layouts', () => {
    prepareTouchDevice(Expression.TV, 1920, 1080);

    const rendered = flattenStructs(new GenericTouchRigView().renderDecorated());
    const backButton = rendered.find(
      ({ state }) => state.id === 'exampleRigUniversalBackButton'
    );

    expect(backButton?.state).toMatchObject({
      styleKey: 'controls.Button.wowSampleBack',
      width: 176,
      height: 52,
      translation: [20, 16],
    });
  });

  it('leaves TV layouts at their authored viewport despite platform safe insets', () => {
    prepareTouchDevice(Expression.TV, 1920, 1080, {
      top: 60,
      right: 90,
      bottom: 60,
      left: 90,
    });
    const rig = new GenericTouchRigView();
    const rendered = flattenStructs(rig.renderDecorated());

    expect(rig.designSize()).toEqual([1920, 1080]);
    expect(rendered.find(({ state }) => state.id === 'safeAreaScreenRoot'))
      .toBeUndefined();
  });

  it('does not apply full-device chrome or safe-area roots to nested screens', () => {
    const parent = new GenericTouchRigView();
    const child = new GenericTouchRigView();
    child.parent = parent;
    const rendered = flattenStructs(child.renderDecorated());

    expect(rendered.map(({ state }) => state.id)).toEqual([
      'genericTouchRigContent',
    ]);
    expect(rendered.find(({ state }) => state.id === 'safeAreaScreenRoot'))
      .toBeUndefined();
    expect(rendered.find(
      ({ state }) => state.id === 'exampleRigUniversalBackButton'
    )).toBeUndefined();
  });

  it('honors a subclass opt-out', () => {
    const rendered = flattenStructs(new OptOutTouchRigView().renderDecorated());

    expect(rendered.some(
      ({ state }) => state.id === 'exampleRigUniversalBackButton'
    )).toBe(false);
  });

  it('suppresses developer chrome during TV rendering regression captures', () => {
    prepareTouchDevice(Expression.TV, 1920, 1080, undefined, true);

    const rendered = flattenStructs(new GenericTouchRigView().renderDecorated());

    expect(rendered.some(
      ({ state }) => state.id === 'exampleRigUniversalBackButton'
    )).toBe(false);
  });

  

  it('keeps the physical viewport as the authoring size for full-bleed screens', () => {
    prepareTouchDevice(Expression.TV, 1920, 1080, {
      top: 59,
      right: 0,
      bottom: 34,
      left: 0,
    });

    expect(new FullBleedTouchRigView().designSize()).toEqual([1920, 1080]);
  });

  it.each([
    ['loading', (rig: LoadingLumenRigView) => rig.renderDecoratedLoadingState()],
    ['error', (rig: LoadingLumenRigView) => rig.renderDecoratedErrorState()],
  ])('keeps LUMEN %s chrome free', (_state, render) => {
    const rendered = flattenStructs(render(new LoadingLumenRigView()));

    expect(rendered.some(
      ({ state }) => state.id === 'exampleRigUniversalBackButton'
    )).toBe(false);
  });

  

  it('keeps the authored LUMEN TV canvas intact despite TV safe insets', () => {
    prepareTouchDevice(Expression.TV, 1920, 1080, {
      top: 60,
      right: 90,
      bottom: 60,
      left: 90,
    });
    const rig = new TvLumenRigView();
    const rendered = flattenStructs(rig.renderDecoratedLoadedState());

    expect(rig.designSize()).toEqual([1920, 1080]);
    expect(rendered.find(({ state }) => state.id === 'lumenFullBleedScreenRoot')?.state)
      .toMatchObject({ width: 1920, height: 1080 });
    expect(rendered.find(({ state }) => state.id === 'lumenSafeAreaContent'))
      .toBeUndefined();
    expect(rendered.find(({ state }) => state.id === 'lumenViewportContent')?.state)
      .toMatchObject({ width: 1920, height: 1080 });
    expect(rendered.find(({ state }) => state.id === 'loadedTvLumenContent')?.state)
      .toMatchObject({ width: 1920, height: 1080 });
  });

  it('falls back to the packaged LUMEN preview for future bundles', () => {
    expect(resolveLumenFullBleedHeaderImageUri('lumen-future-experience'))
      .toBe('pkg:/assets/images/wow-samples/previews/atmospheric-browsing.png');
  });
});
