export type WowResponsiveBreakpoint = 'tv';

export interface WowResponsiveBreakpointLayout {
  breakpoint: WowResponsiveBreakpoint;
  isPortrait: boolean;
  width: number;
  height: number;
  margin: number;
  contentWidth: number;
}

export function resolveWowResponsiveBreakpoint(
  width: number,
  height: number
): WowResponsiveBreakpointLayout {
  const safeWidth = Math.max(320, width || 1920);
  const safeHeight = Math.max(320, height || 1080);
  return {
    breakpoint: 'tv',
    isPortrait: false,
    width: safeWidth,
    height: safeHeight,
    margin: 0,
    contentWidth: safeWidth,
  };
}
