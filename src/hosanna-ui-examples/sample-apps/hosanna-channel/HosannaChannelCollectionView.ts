// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelCollectionViewViewStruct, HosannaChannelCollectionView } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelCollectionView-generated-struct';

export { HosannaChannelCollectionViewViewStruct, HosannaChannelCollectionView };

import { Key } from '@hs-src/hosanna-bridge-core/api';
import { HsDate } from '@hs-src/hosanna-bridge-core/hs-date';
import type { IFocusable, INextFocusResolutionEvent, HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { ISGROTimespan } from '@hs-src/hosanna-bridge-core/brs-api';
import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { KeyState } from '@hs-src/hosanna-ui/lib/input/input-api';
import { CollectionViewView } from '@hs-src/hosanna-list/CollectionView';
import { HorizontalRowLayout } from '@hs-src/hosanna-list/HorizontalRowLayout';
import { RenderEvent, RenderEventReason } from '@hs-src/hosanna-list/CollectionViewAPI';
import { IHosannaView, NextViewFocus, ViewState } from '@hs-src/hosanna-ui/views/lib/view-api';
import { applyEasing } from './hosanna-channel-animation';

/**
 * Hosanna Channel sample: extends CollectionView to animate rows when the collection
 * loses focus (e.g. side menu gains focus). Row-compact behavior is sample-specific.
 *
 * Focus / list-scroll workarounds (stuck animation recovery, nextFocusMap exit, blur
 * interaction reset) live here so the shared `CollectionView` in `hosanna-list` stays
 * unchanged; other apps use the base list without this behavior.
 */
@view('HosannaChannelCollectionView')
export class HosannaChannelCollectionViewView extends CollectionViewView {
  private static readonly COMPACT_GAP = 85;
  private static readonly COMPACT_ANIM_DURATION = 200;

  private _compactState: 'normal' | 'compact' | 'animating' = 'normal';
  private _compactAnimTimer: ReturnType<typeof setTimeout> | undefined;
  private _preCompactRowY = new Map<number, number>();
  private _compactAnchorRowIdx = -1;
  private _compactProgress = 0;
  private _compactAnimCompact = false;
  private _compactAnimStartProgress = 0;
  private _compactAnimTargetProgress = 0;
  private _compactAnimDuration = 0;
  private _compactAnimClock: ISGROTimespan = CreateObject<ISGROTimespan>("roTimespan");

  /**
   * True when compact was skipped because we navigated to a details screen.
   * Prevents the expand animation from running when focus returns.
   */
  private _compactSkippedForDetails = false;

  /**
   * Returns true when a details screen is currently pushed on top of this
   * view's NavController (numberOfViews > 1 means details is on the stack).
   */
  private isDetailsOnStack(): boolean {
    const nav = this.getNavController();
    return nav != null && nav.numberOfViews > 1;
  }

  /**
   * Wall-clock ms of the last list `_tick` that advanced scroll animation (`currentTimeToNextRow` changed).
   * Used with {@link LIST_ANIMATION_STUCK_MS} when `isAnimating` stays true but the list stops advancing.
   */
  private _lastListAnimationTickAtMs = 0;
  private static readonly LIST_ANIMATION_STUCK_MS = 750;

  private isListAnimationTickStale(): boolean {
    if (!this.isAnimating) {
      return false;
    }
    const last = this._lastListAnimationTickAtMs;
    if (last <= 0) {
      return false;
    }
    const now = HsDate.now() as number;
    return now - last > HosannaChannelCollectionViewView.LIST_ANIMATION_STUCK_MS;
  }

  private markListAnimationTick(): void {
    this._lastListAnimationTickAtMs = HsDate.now() as number;
  }

  /**
   * When list animation appears stuck (`isAnimating` but no scroll progress for {@link LIST_ANIMATION_STUCK_MS}),
   * clear the flag so keys/focus work. Does not reset the interaction queue (see keyboard / long-press tests).
   */
  private recoverStuckAnimationIfNeeded(context: string): void {
    if (!this.isListAnimationTickStale()) {
      return;
    }
    console.warn(`HosannaChannelCollectionView: Stuck animation (${context}), recovering`);
    this.isAnimating = false;
    this._lastListAnimationTickAtMs = 0;
  }

  /**
   * When directional navigation can exit via `nextFocusMap` to a focusable view, but interactions are still
   * queued, clear the queue so focus can leave.
   */
  private maybeResetInteractionsForFocusExit(keyEvent: HsInputEvent): void {
    const key = keyEvent.key;
    const dirKey = key as string;
    if (!(key === Key.Left || key === Key.Right || key === Key.Up || key === Key.Down) || !this.interactions.isInteracting) {
      return;
    }
    if (this.interactions.nextActions.length === 0) {
      return;
    }
    const mapTarget = this.state.nextFocusMap?.[dirKey];
    if (!mapTarget || mapTarget === NextViewFocus.Exit || mapTarget === NextViewFocus.Maintain || mapTarget === NextViewFocus.None) {
      return;
    }
    const exitView = this.viewOwner?.getSubView(mapTarget);
    if (!exitView || exitView.canReceiveFocus === false || exitView.visible === false) {
      return;
    }
    this.interactions.reset();
  }

  /**
   * When `CollectionView` would return `this` but `nextFocusMap` names an exit target, resolve it from ancestors.
   */
  private maybeResolveNextFocusMapExit(
    result: IFocusable | NextViewFocus | undefined,
    event: INextFocusResolutionEvent
  ): IFocusable | NextViewFocus | undefined {
    if (!event.sourceInputEvent) {
      return result;
    }
    const resultView = result as IHosannaView<ViewState> | undefined;
    if (resultView?.id !== this.id) {
      return result;
    }
    const key = event.sourceInputEvent.key;
    const dirKey = key as string;
    const mapTarget = this.state.nextFocusMap?.[dirKey];

    if (mapTarget && mapTarget !== NextViewFocus.Exit && mapTarget !== NextViewFocus.Maintain && mapTarget !== NextViewFocus.None) {
      let ancestor: IHosannaView<ViewState> | undefined = this.viewOwner;
      let depth = 0;
      while (ancestor && depth < 10) {
        const exitView = ancestor.getSubView(mapTarget);
        if (exitView && exitView.canReceiveFocus !== false && exitView.visible !== false) {
          return exitView as IFocusable;
        }
        ancestor = ancestor.parent;
        depth++;
      }
    }
    return result;
  }

  override _tick(delta: number): void {
    const prevTime = this.currentTimeToNextRow;
    super._tick(delta);
    if (this.isAnimating && (this.currentTimeToNextRow !== prevTime || this._lastListAnimationTickAtMs === 0)) {
      this.markListAnimationTick();
    }
  }

  override findNextFocusable(event: INextFocusResolutionEvent): IFocusable | NextViewFocus | undefined {
    this.recoverStuckAnimationIfNeeded('findNextFocusable');
    if (event.sourceInputEvent) {
      this.maybeResetInteractionsForFocusExit(event.sourceInputEvent);
    }
    let result = super.findNextFocusable(event);
    result = this.maybeResolveNextFocusMapExit(result, event);
    return result;
  }

  /**
   * Focus-stuck workaround: Detect stuck animation state on EVERY key event.
   * This catches horizontal navigation within a row (Right/Left) which doesn't
   * trigger findNextFocusable since focus stays within the CollectionView.
   */
  override onInputEvent(event: HsInputEvent): void {
    if (event.keyState === KeyState.LongPressUpdate) {
      event.preventDefault = true;
      return;
    }
    this.recoverStuckAnimationIfNeeded('onInputEvent');
    super.onInputEvent(event);
  }

  override onBlur(): void {
    this.interactions.reset(); // Focus-stuck workaround: clear stale isInteracting when we lose focus

    // Focus-stuck workaround: If we're mid-animation when focus leaves, reset animation state
    // to prevent stuck state where isAnimating=true but _tick never advances currentTimeToNextRow
    if (this.isAnimating) {
      console.debug('HosannaChannelCollectionView: Focus leaving during animation, resetting animation state');
      this.isAnimating = false;
      this._lastListAnimationTickAtMs = 0;
    }

    super.onBlur();
    if (!this.isFocused) {
      if (this.isDetailsOnStack()) {
        // Focus is leaving because a details screen was pushed — skip compact entirely.
        this._compactSkippedForDetails = true;
        return;
      }
      // Defer by one frame so focus resolution completes first, avoiding the ~75ms blocked gap
      setTimeout(() => this.animateCompact(true), 0);
    }
  }

  override onFocus(): void {
    // Focus-stuck workaround: Detect stuck animation state where _tick isn't being called
    // This can happen when focus rapidly switches between CV and other views
    // Symptom: isAnimating=true but currentTimeToNextRow stays at 0 (timer not advancing)
    if (this.isAnimating && this.isListAnimationTickStale()) {
      console.warn('HosannaChannelCollectionView: Recovering from stuck animation state - re-registering tickable');
      this.timerService.registerTickable(this, this.id);
      this.markListAnimationTick();
    }

    if (this._compactSkippedForDetails) {
      // Returning from details — snap rows back to normal instantly (no animation).
      this._compactSkippedForDetails = false;
      if (this._compactState !== 'normal') {
        this._cancelCompactAnim();
        this._snapToNormal();
      }
      super.onFocus();
      return;
    }
    if (this._compactState !== 'normal') {
      this.animateCompact(false);
    }
    super.onFocus();
  }

  private _cancelCompactAnim(): void {
    if (this._compactAnimTimer != null) {
      clearTimeout(this._compactAnimTimer);
      this._compactAnimTimer = undefined;
    }
  }

  /** Instantly resets all rows to their pre-compact positions and clears compact state. */
  private _snapToNormal(): void {
    if (this._preCompactRowY.size > 0) {
      const renderEvent: RenderEvent = {
        delta: 0,
        reason: RenderEventReason.None,
        isForced: true,
      };
      for (const row of this.rows) {
        const origY = this._preCompactRowY.get(row.index);
        if (origY != null && row.isOnScreen) {
          renderEvent.position = origY;
          row.render(renderEvent);
        }
      }
    }
    this.clearCompactState();
    this._compactState = 'normal';
    this._compactProgress = 0;
  }

  private animateCompact(compact: boolean): void {
    if (this._compactAnimTimer != null) {
      clearTimeout(this._compactAnimTimer);
      this._compactAnimTimer = undefined;
    }

    const focusedIdx = this.focusedIndices[0];

    if (compact && this._compactState === 'normal') {
      this._preCompactRowY.clear();
      this._compactAnchorRowIdx = focusedIdx;
      for (const row of this.rows) {
        if (row.index > focusedIdx) {
          this._preCompactRowY.set(row.index, row.lastRenderedY);
        }
      }
    }

    const startProgress = this._compactProgress;
    const targetProgress = compact ? 1 : 0;

    if (startProgress === targetProgress) {
      this._compactState = compact ? 'compact' : 'normal';
      if (!compact) this.clearCompactState();
      return;
    }

    const duration = HosannaChannelCollectionViewView.COMPACT_ANIM_DURATION;
    this._compactState = 'animating';
    this._compactAnimCompact = compact;
    this._compactAnimStartProgress = startProgress;
    this._compactAnimTargetProgress = targetProgress;
    this._compactAnimDuration = duration;
    this._compactAnimClock.Mark();

    this._compactAnimTick();
  }

  /** Tick for compact animation. Uses roTimespan for ms-precision timing (HsDate.now() only has second precision on Roku). */
  private _compactAnimTick(): void {
    const elapsed = this._compactAnimClock.TotalMilliseconds();
    const t = Math.min(elapsed / this._compactAnimDuration, 1);
    const eased = applyEasing(t, 'easeInOut');
    const progress =
      this._compactAnimStartProgress +
      (this._compactAnimTargetProgress - this._compactAnimStartProgress) * eased;

    this._compactProgress = progress;

    if (t < 1) {
      this.applyCompactProgressFast(progress);
      this._compactAnimTimer = setTimeout(() => this._compactAnimTick(), 16);
    } else {
      this.applyCompactProgressFull(this._compactAnimTargetProgress);
      this._compactAnimTimer = undefined;
      this._compactProgress = this._compactAnimTargetProgress;
      this._compactState = this._compactAnimCompact ? 'compact' : 'normal';
      if (!this._compactAnimCompact) this.clearCompactState();
    }
  }

  /**
   * Fast path: repositions each rendered cell's Y translation directly,
   * skipping calculateVisibleCells and full row.render().
   * Only Y changes during compact — X stays the same.
   *
   * Non-horizontal rows (e.g. the Home screen's "Trending" list row) have no
   * getCellPositions/horizontal cell math, so they take a forced row.render at
   * the offset position instead — same per-frame movement, so every row type
   * shrinks with the same animation as the all-horizontal Movies section.
   */
  private applyCompactProgressFast(progress: number): void {
    const gap = HosannaChannelCollectionViewView.COMPACT_GAP;
    const renderEvent: RenderEvent = {
      delta: 0,
      reason: RenderEventReason.None,
      isForced: true,
    };

    for (const row of this.rows) {
      if (row.index > this._compactAnchorRowIdx && row.isOnScreen) {
        const distance = row.index - this._compactAnchorRowIdx;
        const offset = -gap * distance * progress;
        const origY = this._preCompactRowY.get(row.index) ?? row.lastRenderedY;
        const newY = Math.round(origY + offset);

        const layout = row.layout as HorizontalRowLayout;
        if (layout.getCellPositions != null) {
          const cellY = newY + row.headerHeight;
          const virtualX = layout.virtualPosition;
          const xOffset = row.xOffset;
          const cellPositions = layout.getCellPositions();
          const isVariableWidth = cellPositions.length > 0;
          const itemWidth = row.cellSize[0] + row.cellPadding;
          for (const cell of layout.renderedCells) {
            const cellX = isVariableWidth
              ? (cellPositions[cell.index] ?? 0) - virtualX + xOffset
              : cell.index * itemWidth - virtualX + xOffset;
            cell.renderAt(cellX, cellY);
          }
          layout.renderHeader(newY);
        } else {
          renderEvent.position = newY;
          row.render(renderEvent);
        }
      }
    }
  }

  /**
   * Full render on the final frame to sync all row state (lastRenderedY, etc.).
   */
  private applyCompactProgressFull(progress: number): void {
    const gap = HosannaChannelCollectionViewView.COMPACT_GAP;
    const renderEvent: RenderEvent = {
      delta: 0,
      reason: RenderEventReason.None,
      isForced: true,
    };

    for (const row of this.rows) {
      if (row.index > this._compactAnchorRowIdx && row.isOnScreen) {
        const distance = row.index - this._compactAnchorRowIdx;
        const offset = -gap * distance * progress;
        const origY = this._preCompactRowY.get(row.index) ?? row.lastRenderedY;
        renderEvent.position = Math.round(origY + offset);
        row.render(renderEvent);
      }
    }
  }

  private clearCompactState(): void {
    this._preCompactRowY.clear();
    this._compactAnchorRowIdx = -1;
    this._compactProgress = 0;
  }
}
