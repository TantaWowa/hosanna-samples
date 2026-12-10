import { AppUtils } from '@hs-src/hosanna-bridge-lib/AppUtils';
import { type IHosannaDevice } from '@hs-src/hosanna-bridge-lib/api';

/** Layout for the Roku reference channel in full-HD design coordinates. */
export type HosannaChannelLayoutMode = 'tv';

export interface HosannaChannelContentFrame {
  screenWidth: number;
  screenHeight: number;
  safeTop: number;
  safeRight: number;
  safeBottom: number;
  safeLeft: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HosannaChannelLayout extends HosannaChannelContentFrame {
  mode: HosannaChannelLayoutMode;
}

const TV_WIDTH = 1920;
const TV_HEIGHT = 1080;
export function getHosannaDevice(): IHosannaDevice | undefined {
  return AppUtils.resolve<IHosannaDevice>('hosannaDevice');
}

function getPositiveNumber(value: number | undefined, fallback: number): number {
  return value !== undefined && value > 0 ? value : fallback;
}

export function getHosannaChannelLayout(): HosannaChannelLayout {
  const device = getHosannaDevice();
  const screenInfo = device?.screenInfo;
  const resolutionInfo = device?.resolutionInfo;
  const viewportWidth = getPositiveNumber(screenInfo?.viewportWidth, TV_WIDTH);
  const viewportHeight = getPositiveNumber(screenInfo?.viewportHeight, TV_HEIGHT);
  const width = Math.max(1, Math.min(getPositiveNumber(resolutionInfo?.width, viewportWidth), viewportWidth));
  const height = Math.max(1, Math.min(getPositiveNumber(resolutionInfo?.height, viewportHeight), viewportHeight));
  const safeTop = screenInfo?.safeAreaInsets?.top ?? 0;
  const safeRight = screenInfo?.safeAreaInsets?.right ?? 0;
  const safeBottom = screenInfo?.safeAreaInsets?.bottom ?? 0;
  const safeLeft = screenInfo?.safeAreaInsets?.left ?? 0;
  return {
    mode: 'tv',
    screenWidth: width,
    screenHeight: height,
    safeTop,
    safeRight,
    safeBottom,
    safeLeft,
    x: 350,
    y: 160,
    width: 1580,
    height: 2000,
  };
}

export function getHosannaChannelContentFrame(): HosannaChannelContentFrame {
  return getHosannaChannelLayout();
}

/**
 * Returns a copy of `frame` with screen-specific x/y/width/height. Used by TV screens
 * whose content frame differs from the central TV default. Explicit field copy —
 * no object spread (HS-1005/HS-1006 transpiler restriction).
 */
export function overrideContentFrame(
  frame: HosannaChannelContentFrame,
  x: number,
  y: number,
  width: number,
  height: number
): HosannaChannelContentFrame {
  return {
    screenWidth: frame.screenWidth,
    screenHeight: frame.screenHeight,
    safeTop: frame.safeTop,
    safeRight: frame.safeRight,
    safeBottom: frame.safeBottom,
    safeLeft: frame.safeLeft,
    x,
    y,
    width,
    height,
  };
}
