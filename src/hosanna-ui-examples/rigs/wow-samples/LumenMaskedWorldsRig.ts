// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenMaskedWorldsRigViewStruct, LumenMaskedWorldsRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenMaskedWorldsRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenMaskedWorldsRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenMaskedWorldsRig-generated-struct';

export { LumenMaskedWorldsRigViewStruct, LumenMaskedWorldsRig };

import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { ITickable, TimerService } from '@hs-src/hosanna-bridge-core/TimerService';
import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import {
  CollectionView,
  CollectionViewEvent,
  CollectionViewLayoutSettledEvent,
  CollectionViewView,
} from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import {
  CollectionEventType,
  CollectionViewDirection,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import {
  ViewFragmentCallbackHandler,
  ViewFragmentCallbackType,
} from '@hs-src/hosanna-ui/views/lib/AppConfig';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { IViewFragmentProvider } from '@hs-src/hosanna-ui/views/lib/ViewFragmentProvider';
import { findNode } from '@hs-src/hosanna-ui/views/lib/utils';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseLumenScreenView } from './BaseLumenScreen';
import {
  LUMEN_MASKED_WORLD_RESET_CALLBACK,
  resetLumenMaskedWorldCell,
} from './LumenMaskedWorldsCallbacks';
import {
  getMaskedWorldsHeroMotion,
  getMaskedWorldsFocusDelta,
  getMaskedWorldsMotion,
  MASKED_WORLDS_FAST_HORIZONTAL_ANIMATION_DURATION,
  MASKED_WORLDS_HERO_RANGE,
  MASKED_WORLDS_HORIZONTAL_ANIMATION_DURATION,
  MaskedWorldsRowRole,
} from './LumenMaskedWorldsMotion';
import {
  buildLumenWowRows,
  LumenWowDataSourceRow,
  loadLumenWowContent,
} from './LumenWowContent';

const PARALLAX_RANGE = 96;
const RESTING_VEIL_OPACITY = 0.22;
const HERO_ROW_INDEX = 0;
const MASKED_WORLDS_TICK_ID = 'lumen-masked-worlds-hero-motion';

interface MaskedWorldCellMotion {
  translationX?: number;
  translationY?: number;
  veilOpacity: number;
}

interface HighFidelityCollectionViewStruct {
  onItemFocusing?: (
    handler: (event: CollectionViewEvent) => void
  ) => unknown;
  onItemBlurring?: (
    handler: (event: CollectionViewEvent) => void
  ) => unknown;
}

@view('LumenMaskedWorldsRig')
export class LumenMaskedWorldsRigView
  extends BaseLumenScreenView<LumenMaskedWorldsRigState>
  implements ITickable
{
  protected readonly bundleName = 'lumen-masked-worlds';

  @state private dataSource = new CollectionViewDataSource([]);

  @inject() private viewFragmentProvider!: IViewFragmentProvider;
  @inject() private timerService!: TimerService;

  private sourceRows: LumenWowDataSourceRow[] = [];
  
  

  constructor() {
    super();
    this.registerFragmentCallbacks();
  }

  protected override onBundleLoaded(): void {
    this.sourceRows = buildLumenWowRows(
      loadLumenWowContent().maskedWorldRows
    );
    
    
    this.dataSource.replaceAllRows(this.sourceRows);
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    const screenWidth = 1920;
    const screenHeight = 1080;
    const sideWashWidth = 720;
    const collection = CollectionView({
      id: 'lumenMaskedWorldsCollection',
      dataSource: this.dataSource,
      rowSpacing: 24,
      viewportHeight: screenHeight,
      verticalFocusAnimationType: VerticalFocusAnimationType.Fixed,
      baseAnimationDuration: 650,
      fastScrollDuration: 280,
      clippingRect: [0, 0, screenWidth, screenHeight],
      layoutSettledDelayMs: 32,
      onLayoutSettled: (event: CollectionViewLayoutSettledEvent) =>
        this.onLayoutSettled(event),
    }).onRowFocus((event) => this.onRowFocus(event));
    const highFidelityCollection = collection as unknown as HighFidelityCollectionViewStruct;
    if (
      highFidelityCollection.onItemFocusing
      && highFidelityCollection.onItemBlurring
    ) {
      highFidelityCollection.onItemFocusing(
        (event) => this.onItemFocusProgress(event)
      );
      highFidelityCollection.onItemBlurring(
        (event) => this.onItemFocusProgress(event)
      );
    } else {
      collection.onItemFocus((event) => this.onItemFocusProgress(event));
    }
    collection.isInitialFocus();
    return [
      Group([
        Rectangle({
          color: '#020508',
          width: screenWidth,
          height: screenHeight,
        }),
        Rectangle({
          color: '#0B1C29',
          width: sideWashWidth,
          height: screenHeight,
          opacity: 0.16,
        }),
        collection,
      ]),
    ];
  }


  override onAppear(): void {
    super.onAppear();
    const collectionView = this.getCollectionView();
    if (collectionView) {
      this.configureHorizontalAnimation(collectionView);
    }
    this.timerService.registerTickable(this, MASKED_WORLDS_TICK_ID);
  }

  override onDisappear(): void {
    this.timerService.unregisterTickable(this, MASKED_WORLDS_TICK_ID);
    const collectionView = this.getCollectionView();
    if (collectionView) {
      this.resetRenderedRows(collectionView);
    }
    super.onDisappear();
  }

  _tick(_delta: number): void {
    const collectionView = this.getCollectionView();
    const heroRow = collectionView?.getRowForIndex(HERO_ROW_INDEX);
    if (!collectionView || !heroRow?.isAnimating || heroRow.direction === 0) {
      return;
    }

    const incomingItemIndex = heroRow.nextItemIndex;
    const outgoingItemIndex = incomingItemIndex - heroRow.direction;
    if (incomingItemIndex < 0 || outgoingItemIndex < 0) {
      return;
    }

    const startPosition = heroRow.layout
      .getHorizontalVirtualPositionForIndex(outgoingItemIndex);
    const targetPosition = heroRow.layout
      .getHorizontalVirtualPositionForIndex(incomingItemIndex);
    const progress = getMaskedWorldsFocusDelta(
      startPosition,
      targetPosition,
      heroRow.layout.virtualPosition
    );

    this.applyCellMotion(
      collectionView,
      HERO_ROW_INDEX,
      outgoingItemIndex,
      getMaskedWorldsHeroMotion(
        'outgoing',
        progress,
        this.getHeroParallaxRange()
      )
    );
    this.applyCellMotion(
      collectionView,
      HERO_ROW_INDEX,
      incomingItemIndex,
      getMaskedWorldsHeroMotion(
        'incoming',
        progress,
        this.getHeroParallaxRange()
      )
    );
  }

  private onRowFocus(event: CollectionViewEvent): void {
    if (event.type === CollectionEventType.RowFocusing) {
      const direction = event.direction ?? CollectionViewDirection.None;
      if (direction === CollectionViewDirection.None) {
        return;
      }

      const outgoingRowIndex = event.view.focusedIndices[0];
      this.applyTransitionMotion(
        event.view,
        outgoingRowIndex,
        'outgoing',
        event.percent ?? 0,
        direction
      );
      this.applyTransitionMotion(
        event.view,
        event.rowIndex,
        'incoming',
        event.percent ?? 0,
        direction
      );
      return;
    }

    if (event.type === CollectionEventType.RowFocused) {
      this.primeRenderedRows(event.view, event.rowIndex);
    }
  }

  private onLayoutSettled(event: CollectionViewLayoutSettledEvent): void {
    this.primeRenderedRows(event.view, event.view.focusedIndices[0]);
  }

  private onItemFocusProgress(event: CollectionViewEvent): void {
    const itemIndex = event.itemIndex;
    if (
      itemIndex === undefined ||
      event.rowIndex !== HERO_ROW_INDEX ||
      (event.type !== CollectionEventType.ItemFocusing &&
        event.type !== CollectionEventType.ItemBlurring)
    ) {
      return;
    }

    const percent = Math.max(0, Math.min(1, event.percent ?? 0));
    const role = event.type === CollectionEventType.ItemFocusing
      ? 'incoming'
      : 'outgoing';
    this.applyCellMotion(
      event.view,
      event.rowIndex,
      itemIndex,
      getMaskedWorldsHeroMotion(role, percent, this.getHeroParallaxRange())
    );
  }

  private primeRenderedRows(
    collectionView: CollectionViewView,
    focusedRowIndex: number
  ): void {
    this.configureHorizontalAnimation(collectionView);
    const parallaxRange = this.getVerticalParallaxRange();
    const heroParallaxRange = this.getHeroParallaxRange();
    const rowCount = collectionView.getRows().length;
    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      const isHeroRow = rowIndex === HERO_ROW_INDEX;
      const translationY = isHeroRow
        ? 0
        : rowIndex < focusedRowIndex
        ? parallaxRange
        : rowIndex > focusedRowIndex
          ? -parallaxRange
          : 0;
      const row = collectionView.getDataSourceRowForIndex(rowIndex);
      if (!row) {
        continue;
      }

      for (let itemIndex = 0; itemIndex < row.items.length; itemIndex++) {
        const isFocusedItem = rowIndex === focusedRowIndex &&
          itemIndex === collectionView.focusedIndices[1];
        const horizontalRestingPosition = isHeroRow && isFocusedItem
          ? heroParallaxRange
          : isHeroRow
            ? -heroParallaxRange
            : 0;
        this.applyCellMotion(collectionView, rowIndex, itemIndex, {
          translationX: horizontalRestingPosition,
          translationY,
          veilOpacity: isFocusedItem ? 0 : RESTING_VEIL_OPACITY,
        });
      }
    }
  }

  private configureHorizontalAnimation(
    collectionView: CollectionViewView
  ): void {
    const heroRow = collectionView.getRowForIndex(HERO_ROW_INDEX);
    if (!heroRow) {
      return;
    }

    heroRow.baseAnimationDuration =
      MASKED_WORLDS_HORIZONTAL_ANIMATION_DURATION;
    heroRow.fastScrollDuration =
      MASKED_WORLDS_FAST_HORIZONTAL_ANIMATION_DURATION;
  }

  private resetRenderedRows(collectionView: CollectionViewView): void {
    const heroParallaxRange = this.getHeroParallaxRange();
    const rowCount = collectionView.getRows().length;
    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      this.applyRowMotion(collectionView, rowIndex, {
        translationX: rowIndex === HERO_ROW_INDEX
          ? -heroParallaxRange
          : 0,
        translationY: 0,
        veilOpacity: RESTING_VEIL_OPACITY,
      });
    }
  }

  private applyTransitionMotion(
    collectionView: CollectionViewView,
    rowIndex: number,
    role: MaskedWorldsRowRole,
    percent: number,
    direction: CollectionViewDirection
  ): void {
    if (rowIndex === HERO_ROW_INDEX) {
      this.applyRowMotion(
        collectionView,
        rowIndex,
        getMaskedWorldsHeroMotion(
          role,
          percent,
          this.getHeroParallaxRange()
        )
      );
      return;
    }

    this.applyRowMotion(
      collectionView,
      rowIndex,
      getMaskedWorldsMotion(
        role,
        percent,
        direction,
        this.getVerticalParallaxRange()
      )
    );
  }

  private getVerticalParallaxRange(): number {
    return this.getResponsiveMotionRange(PARALLAX_RANGE);
  }

  private getHeroParallaxRange(): number {
    return this.getResponsiveMotionRange(MASKED_WORLDS_HERO_RANGE);
  }

  private getResponsiveMotionRange(tvRange: number): number{
return tvRange;
}

  private applyRowMotion(
    collectionView: CollectionViewView,
    rowIndex: number,
    motion: MaskedWorldCellMotion
  ): void {
    const row = collectionView.getDataSourceRowForIndex(rowIndex);
    if (!row) {
      return;
    }

    for (let itemIndex = 0; itemIndex < row.items.length; itemIndex++) {
      this.applyCellMotion(collectionView, rowIndex, itemIndex, motion);
    }
  }

  private applyCellMotion(
    collectionView: CollectionViewView,
    rowIndex: number,
    itemIndex: number,
    motion: MaskedWorldCellMotion
  ): void {
    const focusHolder = collectionView
      .getCellForIndex(rowIndex, itemIndex)
      ?.getFocusHolder();
    if (!focusHolder) {
      return;
    }

    const parallaxLayer = findNode<ISGNGroup>(focusHolder, 'parallaxLayer');
    if (parallaxLayer) {
      parallaxLayer.translation = [
        motion.translationX ?? parallaxLayer.translation[0],
        motion.translationY ?? parallaxLayer.translation[1],
      ];
    }

    const veil = findNode<ISGNGroup>(focusHolder, 'parallaxVeil');
    if (veil) {
      veil.opacity = motion.veilOpacity;
    }
  }

  private getCollectionView(): CollectionViewView | undefined {
    return this.getSubView<CollectionViewView>(
      'lumenMaskedWorldsCollection'
    );
  }

  private registerFragmentCallbacks(): void {
    this.viewFragmentProvider.registerViewFragmentCallback<ViewFragmentCallbackHandler>(
      ViewFragmentCallbackType.OnDataChange,
      LUMEN_MASKED_WORLD_RESET_CALLBACK,
      resetLumenMaskedWorldCell
    );
    this.viewFragmentProvider.registerViewFragmentCallback<ViewFragmentCallbackHandler>(
      ViewFragmentCallbackType.OnUnmount,
      LUMEN_MASKED_WORLD_RESET_CALLBACK,
      resetLumenMaskedWorldCell
    );
  }
}
