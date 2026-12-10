import { CollectionViewDirection } from '@hs-src/hosanna-list/CollectionViewAPI';

const DEFAULT_MASKED_WORLDS_RANGE = 96;
const INCOMING_VEIL_OPACITY = 0.22;
const OUTGOING_VEIL_OPACITY = 0.22;
export const MASKED_WORLDS_HERO_RANGE = 170;
export const MASKED_WORLDS_HORIZONTAL_ANIMATION_DURATION = 1400;
export const MASKED_WORLDS_FAST_HORIZONTAL_ANIMATION_DURATION = 700;

export type MaskedWorldsRowRole = 'incoming' | 'outgoing';

export interface MaskedWorldsMotion {
  translationY: number;
  veilOpacity: number;
}

export interface MaskedWorldsHeroMotion {
  translationX: number;
  veilOpacity: number;
}

export function getMaskedWorldsFocusDelta(
  startPosition: number,
  targetPosition: number,
  currentPosition: number
): number {
  const distance = targetPosition - startPosition;
  if (distance === 0) {
    return 1;
  }
  return clampMaskedWorldsProgress(
    (currentPosition - startPosition) / distance
  );
}

export function clampMaskedWorldsProgress(percent: number): number {
  return Math.max(0, Math.min(percent, 1));
}

export function getMaskedWorldsMotion(
  role: MaskedWorldsRowRole,
  percent: number,
  direction: CollectionViewDirection,
  range: number = DEFAULT_MASKED_WORLDS_RANGE
): MaskedWorldsMotion {
  const progress = clampMaskedWorldsProgress(percent);
  const directionSign =
    direction === CollectionViewDirection.Backward ? -1 : 1;

  if (role === 'incoming') {
    const translationY = -directionSign * range * (1 - progress);
    return {
      translationY: translationY === 0 ? 0 : translationY,
      veilOpacity: INCOMING_VEIL_OPACITY * (1 - progress),
    };
  }

  const translationY = directionSign * range * progress;
  return {
    translationY: translationY === 0 ? 0 : translationY,
    veilOpacity: OUTGOING_VEIL_OPACITY * progress,
  };
}

export function getMaskedWorldsRowTransitionMotion(
  rowIndex: number,
  role: MaskedWorldsRowRole,
  percent: number,
  direction: CollectionViewDirection,
  range: number = DEFAULT_MASKED_WORLDS_RANGE
): MaskedWorldsMotion | undefined {
  if (rowIndex === 0) {
    return undefined;
  }
  return getMaskedWorldsMotion(role, percent, direction, range);
}

/**
 * The opening hero deliberately travels between two opposing crops. Its
 * oversized poster remains clipped by the mask while focus feels like a
 * camera move through the scene rather than a scale-only highlight.
 */
export function getMaskedWorldsHeroMotion(
  role: MaskedWorldsRowRole,
  percent: number,
  range: number = MASKED_WORLDS_HERO_RANGE
): MaskedWorldsHeroMotion {
  const progress = clampMaskedWorldsProgress(percent);
  const focusedPosition = range;
  const blurredPosition = -range;
  const start = role === 'incoming' ? blurredPosition : focusedPosition;
  const destination = role === 'incoming' ? focusedPosition : blurredPosition;
  const translationX = start + (destination - start) * progress;

  return {
    translationX: translationX === 0 ? 0 : translationX,
    veilOpacity: role === 'incoming'
      ? INCOMING_VEIL_OPACITY * (1 - progress)
      : OUTGOING_VEIL_OPACITY * progress,
  };
}
