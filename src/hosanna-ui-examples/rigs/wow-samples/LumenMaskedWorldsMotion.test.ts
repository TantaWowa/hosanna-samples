import { describe, expect, it } from 'vitest';
import { CollectionViewDirection } from '@hs-src/hosanna-list/CollectionViewAPI';
import {
  clampMaskedWorldsProgress,
  getMaskedWorldsFocusDelta,
  getMaskedWorldsHeroMotion,
  getMaskedWorldsMotion,
  getMaskedWorldsRowTransitionMotion,
  MASKED_WORLDS_FAST_HORIZONTAL_ANIMATION_DURATION,
  MASKED_WORLDS_HERO_RANGE,
  MASKED_WORLDS_HORIZONTAL_ANIMATION_DURATION,
} from './LumenMaskedWorldsMotion';

describe('LumenMaskedWorldsMotion', () => {
  it('uses a deliberately slow horizontal hero transition', () => {
    expect(MASKED_WORLDS_HORIZONTAL_ANIMATION_DURATION).toBe(1400);
    expect(MASKED_WORLDS_FAST_HORIZONTAL_ANIMATION_DURATION).toBe(700);
  });

  it('clamps transition progress to the animation interval', () => {
    expect(clampMaskedWorldsProgress(-0.4)).toBe(0);
    expect(clampMaskedWorldsProgress(0.45)).toBe(0.45);
    expect(clampMaskedWorldsProgress(1.6)).toBe(1);
  });

  it('derives proportional focus delta from forward and backward row travel', () => {
    expect(getMaskedWorldsFocusDelta(0, 100, 25)).toBe(0.25);
    expect(getMaskedWorldsFocusDelta(100, 0, 75)).toBe(0.25);
    expect(getMaskedWorldsFocusDelta(0, 100, 160)).toBe(1);
    expect(getMaskedWorldsFocusDelta(100, 100, 100)).toBe(1);
  });

  it('moves forward rows through the default masked range', () => {
    expect(
      getMaskedWorldsMotion(
        'incoming',
        0,
        CollectionViewDirection.Forward
      )
    ).toEqual({ translationY: -96, veilOpacity: 0.22 });
    expect(
      getMaskedWorldsMotion(
        'incoming',
        1,
        CollectionViewDirection.Forward
      )
    ).toEqual({ translationY: 0, veilOpacity: 0 });
    expect(
      getMaskedWorldsMotion(
        'outgoing',
        0,
        CollectionViewDirection.Forward
      )
    ).toEqual({ translationY: 0, veilOpacity: 0 });
    expect(
      getMaskedWorldsMotion(
        'outgoing',
        1,
        CollectionViewDirection.Forward
      )
    ).toEqual({ translationY: 96, veilOpacity: 0.22 });
  });

  it('interpolates position and veil opacity at half progress', () => {
    const incoming = getMaskedWorldsMotion(
      'incoming',
      0.5,
      CollectionViewDirection.Forward
    );
    const outgoing = getMaskedWorldsMotion(
      'outgoing',
      0.5,
      CollectionViewDirection.Forward
    );

    expect(incoming.translationY).toBe(-48);
    expect(incoming.veilOpacity).toBeCloseTo(0.11);
    expect(outgoing.translationY).toBe(48);
    expect(outgoing.veilOpacity).toBeCloseTo(0.11);
  });

  it('reverses travel while moving backward', () => {
    expect(
      getMaskedWorldsMotion(
        'incoming',
        0.25,
        CollectionViewDirection.Backward
      ).translationY
    ).toBe(72);
    expect(
      getMaskedWorldsMotion(
        'outgoing',
        0.25,
        CollectionViewDirection.Backward
      ).translationY
    ).toBe(-24);
  });

  it('honors a custom travel range and clamps before interpolation', () => {
    expect(
      getMaskedWorldsMotion(
        'incoming',
        -1,
        CollectionViewDirection.Forward,
        140
      )
    ).toEqual({ translationY: -140, veilOpacity: 0.22 });
    expect(
      getMaskedWorldsMotion(
        'outgoing',
        2,
        CollectionViewDirection.Backward,
        140
      )
    ).toEqual({ translationY: -140, veilOpacity: 0.22 });
  });

  it('keeps row zero still during vertical row transitions', () => {
    expect(
      getMaskedWorldsRowTransitionMotion(
        0,
        'outgoing',
        0.5,
        CollectionViewDirection.Forward
      )
    ).toBeUndefined();
    expect(
      getMaskedWorldsRowTransitionMotion(
        1,
        'incoming',
        0.5,
        CollectionViewDirection.Backward
      )
    ).toEqual({ translationY: 48, veilOpacity: 0.11 });
  });

  it('pans the hero between opposite crops as focus arrives and leaves', () => {
    expect(getMaskedWorldsHeroMotion('incoming', 0)).toEqual({
      translationX: -MASKED_WORLDS_HERO_RANGE,
      veilOpacity: 0.22,
    });
    expect(getMaskedWorldsHeroMotion('incoming', 1)).toEqual({
      translationX: MASKED_WORLDS_HERO_RANGE,
      veilOpacity: 0,
    });
    expect(getMaskedWorldsHeroMotion('outgoing', 0)).toEqual({
      translationX: MASKED_WORLDS_HERO_RANGE,
      veilOpacity: 0,
    });
    expect(getMaskedWorldsHeroMotion('outgoing', 1)).toEqual({
      translationX: -MASKED_WORLDS_HERO_RANGE,
      veilOpacity: 0.22,
    });
  });

  it('crosses the hero midpoint cleanly and clamps custom travel', () => {
    expect(getMaskedWorldsHeroMotion('incoming', 0.5)).toEqual({
      translationX: 0,
      veilOpacity: 0.11,
    });
    expect(getMaskedWorldsHeroMotion('outgoing', 2, 220)).toEqual({
      translationX: -220,
      veilOpacity: 0.22,
    });
  });
});
