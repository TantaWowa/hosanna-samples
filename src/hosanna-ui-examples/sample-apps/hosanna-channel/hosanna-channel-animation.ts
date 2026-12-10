/**
 * Hosanna Channel – Animation Fixes & Utilities
 * ===============================================
 *
 * This module contains Roku-specific animation fixes discovered while optimizing
 * the Hosanna Channel app. These are isolated here so the channel app can use
 * them immediately; they should be ported into the core Hosanna animation
 * framework (`animation.ts`, `animation-utils.ts`, `BaseView.ts`) in a future
 * release.
 *
 * ## Fixes included
 *
 * ### 1. Easing functions (easeOut, easeIn, easeInOut)
 * **Problem:** `ViewJsonAnimator` only supports linear interpolation, which
 * makes animations feel robotic — especially on Roku where the 30 fps ceiling
 * amplifies the visual difference.
 * **Fix:** `applyEasing()` converts a linear 0→1 fraction into a curved one.
 * The channel uses `easeOutQuad` (t * (2 - t)) for compact-row animation and
 * the menu slide should adopt `easeOut` once ported.
 * **Port target:** Add an `easing` option to `AnimationOptions` in
 * `animation.ts`, and call `applyEasing(linearFraction)` inside
 * `ViewJsonAnimator._tick()` before interpolation.
 *
 * ### 2. Timing fix — use real elapsed time instead of hardcoded delta
 * **Problem:** `ViewJsonAnimator._tick()` discards the `delta` parameter and
 * hardcodes `delta = 16`. On Roku (30 fps, ~33 ms per frame) this means every
 * tick only advances runDuration by 16 ms even though 33 ms actually passed.
 * Animations run ~2× slower than their configured duration.
 * **Fix:** Use `this.frameTimer.TotalMilliseconds()` as the actual elapsed
 * time when advancing `runDuration`:
 * ```
 *   const elapsed = this.frameTimer.TotalMilliseconds();
 *   if (elapsed < 16) return;
 *   this.frameTimer.Mark();
 *   this.runDuration += elapsed;   // was: this.runDuration += 16
 * ```
 * **Port target:** Replace the `delta = 16` line in `ViewJsonAnimator._tick()`
 * with the elapsed-time pattern above.
 *
 * ### 3. interpolatePoint / interpolateRectangle must return integers
 * **Problem:** Roku SceneGraph `translation` fields expect `[integer, integer]`.
 * `interpolatePoint()` returns floats (e.g. `[184.32, 0.0]`), causing a flood
 * of "translation: Type mismatch" errors — one per cell per frame — which
 * destroys animation performance.
 * **Fix:** Wrap results with `Math.round()`:
 * ```
 *   return [Math.round(a[0] + (b[0] - a[0]) * fraction),
 *           Math.round(a[1] + (b[1] - a[1]) * fraction)];
 * ```
 * Same pattern for `interpolateRectangle()`.
 * **Interim workaround:** The channel's call-site fixes in `DynamicCell.renderAt()`,
 * `BaseCollectionViewLayout.renderHeader()`, and `HosannaChannelRowLayout.renderHeader()`
 * already round before assignment. The framework fix would make these redundant.
 * **Port target:** `interpolatePoint()` and `interpolateRectangle()` in
 * `animation-utils.ts`.
 *
 * ### 4. interpolate() default case returns null → Type mismatch
 * **Problem:** `interpolate()` returns `null` from its `default` switch case
 * when value types don't match known categories. When this `null` is assigned
 * to a SceneGraph node field (e.g. `view.translation = null`), Roku throws a
 * type mismatch error.
 * **Fix:** Return a sensible fallback instead of null:
 * ```
 *   default:
 *     return fraction >= 1 ? b : a;
 * ```
 * **Port target:** `interpolate()` in `animation-utils.ts`.
 *
 * ### 5. Null guard on interpolate result in _tick()
 * **Problem:** Even with fix #4, interpolate can theoretically return null for
 * certain edge cases. Assigning null to a SceneGraph field crashes on Roku.
 * **Fix:** Guard the assignment:
 * ```
 *   const value = interpolate(safeFrom, toVal, fraction, ...);
 *   if (value != null) {
 *     (view as JsonData)[field] = value;
 *   }
 * ```
 * **Port target:** `ViewJsonAnimator._tick()` in `animation.ts`.
 *
 * ### 6. console.info in cleanup() is hot-path I/O
 * **Problem:** `ViewJsonAnimator.cleanup()` logs
 * `"ViewJsonAnimator.cleanup: Unregistering ..."` on every animation end.
 * On Roku, `console.info` is synchronous I/O and shows up as measurable
 * overhead in animation traces.
 * **Fix:** Remove or downgrade to `console.debug` behind a debug flag.
 * **Port target:** `ViewJsonAnimator.cleanup()` in `animation.ts`.
 *
 * ### 7. BaseView.animateViews should accept AnimationOptions
 * **Problem:** `BaseView.animateViews()` only forwards `duration` and
 * `onCompleted` — there's no way to pass `easing` or other options.
 * **Fix:** Add an optional `options?: Partial<AnimationOptions>` parameter and
 * spread it into `HosannaViewAnimator.animateViews()`:
 * ```
 *   animateViews(anims, duration, onCompleted?, options?) {
 *     return HosannaViewAnimator.animateViews(this, anims, duration, onCompleted, options);
 *   }
 * ```
 * **Port target:** `BaseView.animateViews()` in `BaseView.ts` and
 * `HosannaViewAnimator.animateViews()` in `animation.ts`.
 *
 * ---
 *
 * ## Utilities exported from this module
 *
 * - `applyEasing(t, easing)` — Easing function utilities
 * - `roundTranslation(point)` — Ensures integer coordinates for SceneGraph
 */

// ─── Diagnostic: SG translation type test ────────────────────────────────────

import type { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';

/**
 * Diagnostic function to test which value types Roku SceneGraph accepts for
 * the `translation` field. Call once from any view's `onMount()` and check the
 * BrightScript debug console (`telnet <roku-ip>:8085`).
 *
 * Each test assigns a value and immediately reads it back. If the assignment
 * throws or is silently rejected, the "PASS" log won't appear — only the Roku
 * error. Compare which tests pass vs fail to determine the exact type constraint.
 *
 * @param renderer  Any mounted ISGNGroup (e.g. `this.renderer`)
 */
export function diagnoseSGTranslationTypes(renderer: ISGNGroup): void {
  const TAG = '[SG-DIAG]';
  const saved = renderer.translation;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = renderer as any;

  console.info(TAG + ' ===== SG translation type diagnosis START =====');
  console.info(TAG + ' Saved original translation: [' + saved[0] + ', ' + saved[1] + ']');

  testTranslation(r, saved, TAG, 'integers', [100, 200]);
  testTranslation(r, saved, TAG, 'floats', [100.5, 200.7]);
  testTranslation(r, saved, TAG, 'precise floats', [100.123456, 200.987654]);
  testTranslation(r, saved, TAG, 'zero', [0, 0]);
  testTranslation(r, saved, TAG, 'negative integers', [-50, -100]);
  testTranslation(r, saved, TAG, 'negative floats', [-50.5, -100.7]);
  testTranslation(r, saved, TAG, 'large integers', [1920, 1080]);
  testTranslation(r, saved, TAG, 'one float one int', [100.5, 200]);
  testTranslation(r, saved, TAG, 'empty array', []);
  testTranslation(r, saved, TAG, 'single element', [100]);
  testTranslation(r, saved, TAG, 'three elements', [100, 200, 300]);

  // BrightScript-unsafe values: NaN, Infinity, null, undefined, wrong types
  // These are tested via computed values to avoid transpiler errors
  const nanVal = 0 / 0; // produces NaN on web, may produce 0 or crash on Roku
  testTranslation(r, saved, TAG, 'NaN (0/0) first', [nanVal, 0]);
  testTranslation(r, saved, TAG, 'NaN (0/0) second', [0, nanVal]);

  const infVal = 1 / 0; // produces Infinity on web
  testTranslation(r, saved, TAG, 'Infinity (1/0)', [infVal, 0]);

  testTranslation(r, saved, TAG, 'string in array', ['100', '200']);
  testTranslation(r, saved, TAG, 'null value', null);
  testTranslation(r, saved, TAG, 'undefined value', undefined);
  testTranslation(r, saved, TAG, 'plain string', '100,200');
  testTranslation(r, saved, TAG, 'plain number', 100);
  testTranslation(r, saved, TAG, 'boolean true', true);

  renderer.translation = saved;
  console.info(TAG + ' ===== SG translation type diagnosis END =====');
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function testTranslation(r: any, saved: [number, number], TAG: string, label: string, value: any): void {
  try {
    r.translation = value;
    const rb = r.translation;
    if (rb != null && rb.length >= 2) {
      console.info(TAG + ' PASS  "' + label + '" -> readBack=[' + rb[0] + ', ' + rb[1] + ']');
    } else {
      console.info(TAG + ' PASS  "' + label + '" -> readBack=' + rb);
    }
  } catch (e) {
    console.info(TAG + ' ERROR "' + label + '" -> threw: ' + e);
  }
  try { r.translation = saved; } catch (_e) { /* reset */ }
}

// ─── Easing ──────────────────────────────────────────────────────────────────

/**
 * Supported easing functions.
 * - `linear`: constant speed, no easing
 * - `easeOut`: decelerates toward the end (snappy start, gentle stop) — best for UI slides
 * - `easeIn`: accelerates from rest
 * - `easeInOut`: accelerates then decelerates (smooth both ends)
 */
export type HCEasingFunction = 'linear' | 'easeOut' | 'easeIn' | 'easeInOut';

/**
 * Applies an easing curve to a linear 0→1 fraction.
 *
 * Uses quadratic curves (cheap to compute on Roku — no trig, no pow):
 * - easeOut:   `1 - (1 - t)²`   — fast start, gentle stop
 * - easeIn:    `t²`              — slow start, fast finish
 * - easeInOut: piecewise quad    — smooth both ends
 *
 * @param t       Linear fraction, clamped to [0, 1]
 * @param easing  Easing type (defaults to 'easeOut')
 * @returns       Eased fraction in [0, 1]
 */
export function applyEasing(t: number, easing: HCEasingFunction = 'easeOut'): number {
  switch (easing) {
    case 'easeOut':
      return 1 - (1 - t) * (1 - t);
    case 'easeIn':
      return t * t;
    case 'easeInOut': {
      // Use if/else instead of ternary for Roku: transpiler may emit a function call
      // for ternaries, which is expensive on device. Explicit branch is faster.
      if (t < 0.5) {
        return 2 * t * t;
      }
      return 1 - (-2 * t + 2) * (-2 * t + 2) / 2;
    }
    case 'linear':
    default:
      return t;
  }
}

// ─── Translation rounding ────────────────────────────────────────────────────

/**
 * Rounds a 2-element point to integers for SceneGraph `translation` fields.
 *
 * Roku's SceneGraph rejects float arrays with "Type mismatch". This helper
 * ensures any computed translation is safe to assign.
 *
 * @param point  [x, y] — may contain floats
 * @returns      [Math.round(x), Math.round(y)]
 */
export function roundTranslation(point: number[]): number[] {
  if (point.length === 2) {
    return [Math.round(point[0]), Math.round(point[1])];
  }
  return point;
}

/**
 * Rounds a 4-element rectangle to integers for SceneGraph rect fields.
 *
 * @param rect  [x, y, w, h] — may contain floats
 * @returns     [Math.round(x), Math.round(y), Math.round(w), Math.round(h)]
 */
export function roundRect(rect: number[]): number[] {
  if (rect.length === 4) {
    return [Math.round(rect[0]), Math.round(rect[1]), Math.round(rect[2]), Math.round(rect[3])];
  }
  return rect;
}

// ─── Integer interpolation for points ────────────────────────────────────────

/**
 * Linearly interpolates between two 2D points, returning integer results.
 *
 * Drop-in replacement for `interpolatePoint()` from `animation-utils.ts` that
 * avoids Roku "Type mismatch" by rounding. Use this when animating `translation`
 * outside the framework animator (e.g. the compact row animation).
 *
 * @param a        Starting point [x, y]
 * @param b        Ending point [x, y]
 * @param fraction Interpolation fraction (0 → a, 1 → b)
 * @returns        Interpolated point with integer components
 */
export function interpolatePointRounded(a: number[], b: number[], fraction: number): number[] {
  if (a.length === 2 && b.length === 2) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * fraction),
      Math.round(a[1] + (b[1] - a[1]) * fraction),
    ];
  }
  return [0, 0];
}
