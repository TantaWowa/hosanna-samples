import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@hs-platform/PlatformTaskAppInitializer', () => ({ PlatformTaskAppInitializer: {}, default: {} }));
vi.mock('@hs-platform/PlatformAppInitializer', () => ({ default: {} }));
vi.mock('dashjs', () => ({ default: {}, MediaPlayer: vi.fn(() => ({})) }));
vi.mock('@hs-src/hosanna-bridge-targets/web/lib/video/dash/DashManager', () => ({ DashManager: {} }));
const animation = vi.hoisted(() => ({ start: vi.fn(), stop: vi.fn(), resume: vi.fn(), pause: vi.fn() }));
vi.mock('@hs-src/hosanna-ui/lib/animation', async importOriginal => ({
  ...await importOriginal<typeof import('@hs-src/hosanna-ui/lib/animation')>(),
  ViewAnimator: vi.fn(function () { return animation; }),
}));

import { prepareUITestEnv } from '@hs-src/hosanna-ui/lib/test-utils';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewPhase } from '@hs-src/hosanna-ui/lib/renderer-api';
import { LoadingSpinnerView } from './LoadingSpinner';

class TestableSpinner extends LoadingSpinnerView {
  declarations() { return this.getViews(); }
}

describe('LoadingSpinner lifecycle', () => {
  let view: TestableSpinner;
  let renderer: { visible: boolean; rotation: number };

  beforeEach(() => {
    vi.clearAllMocks();
    prepareUITestEnv({ __hs_container: { instancePool: { get: vi.fn((_key: string, ViewClass: new () => unknown) => new ViewClass()) }, viewManager: { invalidateViewState: vi.fn(), invalidateViewLayout: vi.fn() } }, __hs_ioc: { resolve: vi.fn() } });
    vi.useFakeTimers();
    view = new TestableSpinner();
    renderer = { visible: true, rotation: 0 };
    vi.spyOn(view, 'getSubViewRenderer').mockReturnValue(renderer as ReturnType<LoadingSpinnerView['getSubViewRenderer']>);
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('does not start timers or touch renderers while building declarations', () => {
    view.declarations();
    view.declarations();
    expect(vi.getTimerCount()).toBe(0);
    expect(view.getSubViewRenderer).not.toHaveBeenCalled();
    expect(animation.start).not.toHaveBeenCalled();
  });

  it('starts on the next timer turn after mount and declaration rebuilds do not add work', () => {
    view.viewPhase = ViewPhase.Mounted;
    expect(renderer.visible).toBe(false);
    expect(animation.start).not.toHaveBeenCalled();
    view.declarations();
    view.declarations();
    expect(vi.getTimerCount()).toBe(1);
    expect(animation.start).not.toHaveBeenCalled();
    vi.advanceTimersByTime(0);
    expect(renderer.visible).toBe(true);
    expect(animation.start).toHaveBeenCalledTimes(1);
  });

  it('cancels pending activation when active changes, then schedules a fresh activation on reactivation', () => {
    view.viewPhase = ViewPhase.Mounted;

    view.active = false;
    view.onWillApplyStateChanges();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(4000);
    expect(animation.start).not.toHaveBeenCalled();
    view.active = true;
    view.onWillApplyStateChanges();
    vi.advanceTimersByTime(0);
    expect(animation.start).toHaveBeenCalledTimes(1);
    view.active = false;
    view.onWillApplyStateChanges();
    expect(animation.stop).toHaveBeenCalledTimes(1);
    expect(renderer.visible).toBe(false);
  });

  it('does not schedule before mount and cancels a pending timer on unmount', () => {
    view.onWillApplyStateChanges();
    expect(vi.getTimerCount()).toBe(0);
    view.viewPhase = ViewPhase.Mounted;
    const inheritedUnmount = vi.spyOn(BaseView.prototype, 'onUnmount').mockImplementation(() => {});
    view.onUnmount();
    expect(inheritedUnmount).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(0);
    expect(animation.start).not.toHaveBeenCalled();
  });

  it('stops the animation on unmount and starts a fresh animation after remount', () => {
    view.viewPhase = ViewPhase.Mounted;
    vi.advanceTimersByTime(0);
    view.viewPhase = ViewPhase.Unmounted;
    expect(animation.stop).toHaveBeenCalledTimes(1);
    view.viewPhase = ViewPhase.Mounted;
    expect(renderer.visible).toBe(false);
    vi.advanceTimersByTime(0);
    expect(animation.start).toHaveBeenCalledTimes(2);
  });
});
