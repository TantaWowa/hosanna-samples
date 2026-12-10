import { describe, expect, it } from 'vitest';
import {
  tvRenderingChangedPixelBudget,
  tvRenderingVisualThreshold,
} from '../integration/support/tv-rendering-contract';

describe('native TV rendering visual contract sensitivity', () => {
  it.each([
    ['rendering-groups', 100, 'a one-pixel group edge across one child'],
    ['rendering-posters', 300, 'a one-pixel poster edge across one surface'],
    ['rendering-shapes', 420, 'a one-pixel shape edge across one surface'],
    ['rendering-clipping', 260, 'a one-pixel clipping edge across the contract width'],
    ['rendering-masks', 4_829, 'a 150px circle mask rendered as a square'],
    ['rendering-nine-patch', 80, 'a one-pixel seam across the smallest nine-patch height'],
  ] as const)('rejects %s when %s representative pixels change', (checkpoint, changedPixels) => {
    expect(tvRenderingChangedPixelBudget(checkpoint)).toBeLessThan(changedPixels);
  });

  it('rejects an unreviewed checkpoint name instead of applying a fallback tolerance', () => {
    expect(() => tvRenderingVisualThreshold('unreviewed-frame')).toThrow(/Unknown TV rendering checkpoint/);
  });
});
