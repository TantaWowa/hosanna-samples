import { describe, expect, it } from 'vitest';
import { resolveWowResponsiveBreakpoint } from './WowResponsiveBreakpoints';

describe('WOW responsive breakpoints', () => {
  it('keeps TV presentation independent of browser viewport dimensions', () => {
    const layout = resolveWowResponsiveBreakpoint(393, 852);

    expect(layout.breakpoint).toBe('tv');
    expect(layout.contentWidth).toBe(393);
  });
});
