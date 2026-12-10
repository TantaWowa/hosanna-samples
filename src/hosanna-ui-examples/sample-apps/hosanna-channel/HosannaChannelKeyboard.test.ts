import { describe, expect, it, vi } from 'vitest';
import { Direction, Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { KeyState } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import type { ViewState } from '@hs-src/hosanna-ui/views/lib/view-api';
import { HosannaChannelKeyboardView } from './HosannaChannelKeyboard';

const mocks = vi.hoisted(() => ({
  viewFragmentProvider: {
    registerViewFragmentCallback: vi.fn(),
  },
  notificationCenter: {
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
  },
  device: {
    expression: 'tv',
    resolutionInfo: { width: 1920, height: 1080 },
    screenInfo: {
      viewportWidth: 1920,
      viewportHeight: 1080,
      safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
    },
  },
}));

vi.mock('@hs-src/hosanna-bridge-core/AppUtils', () => ({
  AppUtils: {
    resolve: vi.fn((key: string) => {
      if (key === 'viewFragmentProvider') return mocks.viewFragmentProvider;
      if (key === 'hosannaDevice') return mocks.device;
      if (key === 'notificationCenter') return mocks.notificationCenter;
      return undefined;
    }),
    getApp: vi.fn(),
  },
}));

vi.mock('@hs-src/hosanna-bridge-lib/AppUtils', () => ({
  AppUtils: {
    resolve: vi.fn((key: string) => {
      if (key === 'viewFragmentProvider') return mocks.viewFragmentProvider;
      if (key === 'hosannaDevice') return mocks.device;
      if (key === 'notificationCenter') return mocks.notificationCenter;
      return undefined;
    }),
    getApp: vi.fn(),
  },
}));

interface KeyboardTestAccess {
  compact: boolean;
  getKeyAtKeyboardPoint(localX: number, localY: number): { key: string } | undefined;
  resolveKeyInputData(event: HsInputEvent, explicitKey?: { key: string; styleKey: string; fragmentStyleKey: string; index: [number, number] }): { key: string } | undefined;
  getSubView<T = unknown>(id: string, recursive?: boolean): T | undefined;
}

function makeTouchOkEvent(sceneX: number, sceneY: number): HsInputEvent {
  return {
    type: 'key',
    key: Key.Ok,
    rawKey: 'OK',
    keyState: KeyState.Press,
    direction: Direction.None,
    isKeyPress: true,
    isKeyRelease: false,
    timestamp: 1,
    sourceAdapter: 'touch',
    sceneX,
    sceneY,
    consumed: false,
    preventDefault: false,
    view: {
      getCustomData: () => ({ key: 'a', styleKey: '', fragmentStyleKey: '', index: [0, 0] }),
    },
  } as unknown as HsInputEvent;
}

describe('HosannaChannelKeyboard touch targeting', () => {
  

  it('uses touch coordinates before stale focused key data', () => {
    const keyboard = new HosannaChannelKeyboardView() as unknown as KeyboardTestAccess;
    keyboard.compact = true;
    keyboard.getSubView = <T = unknown>(_id: string, _recursive?: boolean): T | undefined => ({
      getBoundsInApp: () => ({ x: 100, y: 200 }),
    }) as T;

    const explicitFocusedKey = { key: 'a', styleKey: '', fragmentStyleKey: '', index: [0, 0] as [number, number] };
    const event = makeTouchOkEvent(100 + 115, 200 + 10);

    expect(keyboard.resolveKeyInputData(event, explicitFocusedKey)?.key).toBe('c');
  });
});
