import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { HosannaChannelAppView } from './HosannaChannelApp';
import { getHosannaChannelLayout } from './HosannaChannelLayout';
import { HosannaEpisodeDetailsScreenView } from './HosannaEpisodeDetailsScreen';
import { HosannaChannelSearchScreenView } from './HosannaChannelSearchScreen';
import { SGImageLoadDisplayMode } from '@hs-src/hosanna-bridge-targets/common/sg-api';

const mocks = vi.hoisted(() => ({
  device: {
    expression: 'tv',
    deviceLayoutOrientation: 'landscape',
    devicePreset: undefined as string | undefined,
    resolutionInfo: {
      width: 1920,
      height: 1080,
    },
    screenInfo: {
      viewportWidth: 1920,
      viewportHeight: 1080,
      safeAreaInsets: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
    },
  },
  app: {
    getNavController: vi.fn(),
  },
  notificationCenter: {
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
  },
  instancePool: {
    get: vi.fn((_key: string, Clazz: new() => unknown) => new Clazz()),
  },
}));

vi.stubGlobal('hs_native_roku', vi.fn());

vi.mock('@hs-src/hosanna-bridge-lib/AppUtils', () => ({
  AppUtils: {
    resolve: vi.fn((key: string) => {
      if (key === 'hosannaDevice') {
        return mocks.device;
      }
      if (key === 'notificationCenter') {
        return mocks.notificationCenter;
      }
      if (key === 'instancePool') {
        return mocks.instancePool;
      }
      return undefined;
    }),
    getApp: vi.fn(() => mocks.app),
  },
}));

vi.mock('@hs-src/hosanna-bridge-core/AppUtils', () => ({
  AppUtils: {
    resolve: vi.fn((key: string) => {
      if (key === 'hosannaDevice') {
        return mocks.device;
      }
      if (key === 'notificationCenter') {
        return mocks.notificationCenter;
      }
      if (key === 'instancePool') {
        return mocks.instancePool;
      }
      return undefined;
    }),
    getApp: vi.fn(() => mocks.app),
  },
}));

vi.mock('@hs-src/hosanna-ui/lib/HosannaAppUtils', () => ({
  HosannaAppUtils: {
    getApp: vi.fn(() => mocks.app),
  },
}));

class TestHosannaChannelApp extends HosannaChannelAppView {
  render(): ViewStruct<ViewState>[] {
    return this.getViews();
  }
}

class TestHosannaEpisodeDetailsScreen extends HosannaEpisodeDetailsScreenView {
  render(): ViewStruct<ViewState>[] {
    return this.getViews();
  }

  resolveInitialFocusIdForTest(): string {
    return this.getInitialFocusId();
  }
}

class TestHosannaChannelSearchScreen extends HosannaChannelSearchScreenView {
  render(): ViewStruct<ViewState>[] {
    return this.getViews();
  }
}

function viewIds(views: ViewStruct<ViewState>[]): string[] {
  return views.map(view => view.state.id ?? '');
}

describe('HosannaChannelApp layout', () => {
  beforeEach(() => {
    mocks.app.getNavController.mockReset();
    mocks.device.expression = 'tv';
    mocks.device.deviceLayoutOrientation = 'landscape';
    mocks.device.devicePreset = undefined;
    mocks.device.resolutionInfo = { width: 1920, height: 1080 };
    mocks.device.screenInfo = {
      viewportWidth: 1920,
      viewportHeight: 1080,
      safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
    };
  });

  

  

  

  

  

  

  

  

  

  

  

  

  it('keeps the TV side menu chrome for TV expressions', () => {
    const app = new TestHosannaChannelApp();

    expect(viewIds(app.render())).toEqual([
      'background',
      'sideMenu',
      'tabController',
      'topBar',
    ]);
  });
});
