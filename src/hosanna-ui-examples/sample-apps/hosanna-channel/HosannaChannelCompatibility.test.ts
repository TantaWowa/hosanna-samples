import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { diagnoseSGTranslationTypes } from './hosanna-channel-animation';
import { HosannaChannelLiveTVScreenView } from './HosannaChannelLiveTVScreen';

describe('Channel hero layout', () => {
  const view: HosannaChannelLiveTVScreenView = Object.create(HosannaChannelLiveTVScreenView.prototype);

  it('uses the hero gap once and preserves zero padding', () => {
    const content = { items: [{}, {}, {}] };
    expect(view['computeHeroRowWidths']({ cellPadding: 0 }, content)).toEqual({
      widths: [320, 480, 480],
      positions: [0, 360, 840],
    });
    expect(view['computeHeroRowWidths'](undefined, content).positions).toEqual([0, 380, 880]);
  });

  it('does not create a phantom hero for empty content', () => {
    expect(view['computeHeroRowWidths']({}, undefined)).toEqual({ widths: [], positions: [] });
    expect(view['computeHeroRowWidths']({}, { items: [] })).toEqual({ widths: [], positions: [] });
  });
});

describe('SceneGraph translation diagnostic', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports readback for invalid probes and restores the same translation after rejected writes', () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const saved: [number, number] = [7, 11];
    let current: unknown = saved;
    const writes: unknown[] = [];
    const renderer = {
      get translation() { return current; },
      set translation(value: unknown) {
        writes.push(value);
        if (value === null) throw new Error('Rejected');
        current = value;
      },
    };

    diagnoseSGTranslationTypes(renderer as ISGNGroup);

    expect(current).toBe(saved);
    expect(writes.filter(value => value !== saved)).toHaveLength(20);
    for (const [index, value] of writes.entries()) {
      if (value !== saved) expect(writes[index + 1]).toBe(saved);
    }
    expect(log).toHaveBeenCalledWith(expect.stringContaining('"null value" -> threw: Error: Rejected'));
    expect(log).toHaveBeenCalledWith(expect.stringContaining('"plain string" -> readBack=[1, 0]'));
    expect(log).toHaveBeenCalledWith(expect.stringContaining('"boolean true" -> readBack=true'));
  });
});
