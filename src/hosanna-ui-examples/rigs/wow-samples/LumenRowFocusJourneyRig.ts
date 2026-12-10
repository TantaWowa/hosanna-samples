// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenRowFocusJourneyRigViewStruct, LumenRowFocusJourneyRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenRowFocusJourneyRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenRowFocusJourneyRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenRowFocusJourneyRig-generated-struct';

export { LumenRowFocusJourneyRigViewStruct, LumenRowFocusJourneyRig };

import {
  CollectionView,
  CollectionViewEvent,
  CollectionViewView,
} from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import {
  CollectionEventType,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseLumenScreenView } from './BaseLumenScreen';
import {
  LumenAtmosphericBackdrop,
  LumenAtmosphericBackdropView,
} from './LumenAtmosphericBackdrop';
import {
  buildLumenWowRows,
  loadLumenWowContent,
  LumenWowDataSourceRow,
  LumenWowItem,
} from './LumenWowContent';

/**
 * A Journey companion which puts the focus treatment entirely on the row.
 * The cell styles deliberately contain no focus-border view.
 */
@view('LumenRowFocusJourneyRig')
export class LumenRowFocusJourneyRigView extends BaseLumenScreenView<LumenRowFocusJourneyRigState> {
  @state private dataSource = new CollectionViewDataSource([]);

  protected override readonly bundleName = 'lumen-row-focus-journey';

  private initialItem!: LumenWowItem;
  private sourceRows: LumenWowDataSourceRow[] = [];
  
  

  protected override onBundleLoaded(): void {
    const rows = buildLumenWowRows(
      loadLumenWowContent().rowFocusJourneyRows
    );
    const initialItem = rows[0]?.items[0];
    if (!initialItem) {
      throw new Error('LUMEN row-focus journey bundle has no initial item');
    }
    this.sourceRows = rows;
    this.initialItem = initialItem;
    
    
    this.dataSource.replaceAllRows(rows);
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    const screenWidth = 1920;
    const screenHeight = 1080;
    return [
      Group([
        LumenAtmosphericBackdrop({
          id: 'lumenRowFocusJourneyBackdrop',
          initialBackdropUrl: this.initialItem.backdropUrl,
          initialRowLabel: this.initialItem.rowLabel,
          initialEyebrow: this.initialItem.eyebrow,
          initialTitle: this.initialItem.title,
          initialMetadata: this.initialItem.metadata,
          initialDescription: this.initialItem.description,
          initialAccentColor: this.initialItem.accentColor,
          width: screenWidth,
          height: screenHeight,
        }),
        CollectionView({
          id: 'lumenRowFocusJourneyCollection',
          dataSource: this.dataSource,
          rowSpacing: 56,
          viewportHeight: screenHeight,
          verticalFocusAnimationType: VerticalFocusAnimationType.Fixed,
          baseAnimationDuration: 430,
          fastScrollDuration: 240,
          clippingRect: [0, 0, screenWidth, screenHeight],
        })
          .onRowFocus((event) => this.onRowFocus(event))
          .onItemFocus((event) => this.onItemFocus(event))
          .isInitialFocus(),
      ]),
    ];
  }


  override onAppear(): void {
    super.onAppear();
    this.getBackdrop()?.showStory(this.initialItem, false);
  }

  private onRowFocus(event: CollectionViewEvent): void {
    if (event.type === CollectionEventType.RowFocused) {
      this.showItemAt(event.view, event.rowIndex, event.view.focusedIndices[1]);
    }
  }

  private onItemFocus(event: CollectionViewEvent): void {
    if (event.type === CollectionEventType.ItemBlurred) {
      const nextIndices = event.view.getNextItemIndices();
      this.showItemAt(event.view, nextIndices[0], nextIndices[1]);
      return;
    }

    if (event.type === CollectionEventType.ItemFocused) {
      this.showItemAt(event.view, event.rowIndex, event.itemIndex ?? 0);
    }
  }

  private showItemAt(
    collectionView: CollectionViewView,
    rowIndex: number,
    itemIndex: number
  ): void {
    const item = collectionView.getDataSourceItemForIndex(
      rowIndex,
      itemIndex
    ) as LumenWowItem | undefined;
    if (item) {
      const backdrop = this.getBackdrop();
      backdrop?.setDetailsVisible(rowIndex === 0);
      backdrop?.showStory(item);
    }
  }

  private getBackdrop(): LumenAtmosphericBackdropView | undefined {
    return this.getSubView<LumenAtmosphericBackdropView>(
      'lumenRowFocusJourneyBackdrop'
    );
  }

  getCollectionView(): CollectionViewView | undefined {
    return this.getSubView<CollectionViewView>('lumenRowFocusJourneyCollection');
  }
}
