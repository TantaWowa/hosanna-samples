/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';

vi.mock('@hs-platform/PlatformTaskAppInitializer', () => ({
  PlatformTaskAppInitializer: {},
  default: {}
}));
vi.mock('@hs-platform/PlatformAppInitializer', () => ({ default: {} }));
vi.mock('../../../hosanna-ui/async/AsyncApi.ts', () => ({
  AsyncCommand: { inject: vi.fn() },
}));

import { BaseVideoRigView } from './BaseVideoRig';
import { VideoControl } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { prepareUITestEnv } from '../../../hosanna-ui/lib/test-utils';
import { ViewManager } from '../../../hosanna-ui/lib/ViewManager';

describe('BaseVideoRigView.onWillReuse', () => {
  beforeAll(() => {
    prepareUITestEnv({
      __hs_container: {
        viewManager: new ViewManager(),
        instancePool: { get: vi.fn(), release: vi.fn(), getClassDefaults: vi.fn(() => ({})) },
        notificationCenter: { subscribe: vi.fn(), unsubscribe: vi.fn(), dispatch: vi.fn() },
      },
      __hs_ioc: {
        resolve: vi.fn().mockImplementation((key: string) => {
          if (key === 'focusManager') {
            return { setFocus: vi.fn(), focusedView: { isDescendantOf: vi.fn().mockReturnValue(false) } };
          }
          if (key === 'notificationCenter') {
            return { subscribe: vi.fn(), unsubscribe: vi.fn(), dispatch: vi.fn() };
          }
          return undefined;
        }),
      },
    });
    (global as any).CreateObject = vi.fn().mockReturnValue({});
  });

  let rig: BaseVideoRigView;

  beforeEach(() => {
    rig = new BaseVideoRigView() as any;
    (rig as any)._cacheKey = 'BaseVideoRig';
  });

  it('stops the video component and nulls both SG refs when a session was active', () => {
    const videoComponent: any = { control: VideoControl.Play };
    const videoContent: any = { url: 'https://example.com/video.m3u8' };
    (rig as any).videoComponent = videoComponent;
    (rig as any).videoContent = videoContent;

    rig.onWillReuse();

    expect(videoComponent.control).toBe(VideoControl.Stop);
    expect((rig as any).videoComponent).toBeUndefined();
    expect((rig as any).videoContent).toBeUndefined();
  });

  it('is a safe no-op when there was no active session', () => {
    expect((rig as any).videoComponent).toBeUndefined();
    expect((rig as any).videoContent).toBeUndefined();

    expect(() => rig.onWillReuse()).not.toThrow();

    expect((rig as any).videoComponent).toBeUndefined();
    expect((rig as any).videoContent).toBeUndefined();
  });

  it('invokes super.onWillReuse() so framework internals get reset', () => {
    // BaseView.onWillReuse resets pendingState and clears subViews. We assert a
    // couple of observable framework side-effects rather than coupling to a specific
    // private field — enough to confirm super ran.
    (rig as any).subViews = [{ id: 'stale' }];
    (rig as any).isDirty = true;

    rig.onWillReuse();

    expect((rig as any).subViews).toEqual([]);
    expect((rig as any).isDirty).toBe(false);
  });

  it('regression: pool release → onWillReuse cycle leaves the rig clean for the next session', () => {
    // Session 1
    const firstComponent: any = { control: VideoControl.Play };
    (rig as any).videoComponent = firstComponent;
    (rig as any).videoContent = { url: 'first' };

    // Simulate what InstancePool does when popping: calls onWillReuse on the cached instance
    rig.onWillReuse();

    // Session 2: caller assigns new SG refs via createRenderer equivalent
    const secondComponent: any = { control: VideoControl.Play };
    (rig as any).videoComponent = secondComponent;
    (rig as any).videoContent = { url: 'second' };

    // Session 2 teardown
    rig.onWillReuse();

    expect(firstComponent.control).toBe(VideoControl.Stop);
    expect(secondComponent.control).toBe(VideoControl.Stop);
    expect((rig as any).videoComponent).toBeUndefined();
    expect((rig as any).videoContent).toBeUndefined();
  });
});
