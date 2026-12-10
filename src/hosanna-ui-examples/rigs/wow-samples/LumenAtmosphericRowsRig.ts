// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenAtmosphericRowsRigViewStruct, LumenAtmosphericRowsRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenAtmosphericRowsRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenAtmosphericRowsRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenAtmosphericRowsRig-generated-struct';

export { LumenAtmosphericRowsRigViewStruct, LumenAtmosphericRowsRig };

import {
  CollectionEventType,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import {
  CollectionView,
  CollectionViewEvent,
  CollectionViewView,
} from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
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

@view('LumenAtmosphericRowsRig')
export class LumenAtmosphericRowsRigView extends BaseLumenScreenView<LumenAtmosphericRowsRigState> {
  @state private dataSource = new CollectionViewDataSource([]);

  protected override readonly bundleName = 'lumen-atmospheric-rows';

  private initialItem!: LumenWowItem;
  private sourceRows: LumenWowDataSourceRow[] = [];
  
  

  protected override onBundleLoaded(): void {
    const rows = buildLumenWowRows(loadLumenWowContent().atmosphereRows);
    const initialItem = rows[0]?.items[0];
    if (!initialItem) {
      throw new Error('LUMEN atmosphere bundle has no initial item');
    }
    this.sourceRows = rows;
    this.initialItem = initialItem;
    
    
    this.dataSource.replaceAllRows(rows);
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    const screenWidth = 1920;
    const screenHeight = 1080;
    const background = LumenAtmosphericBackdrop({
        id: 'lumenAtmosphericBackdrop',
        initialBackdropUrl: this.initialItem.backdropUrl,
        initialRowLabel: this.initialItem.rowLabel,
        initialEyebrow: this.initialItem.eyebrow,
        initialTitle: this.initialItem.title,
        initialMetadata: this.initialItem.metadata,
        initialDescription: this.initialItem.description,
        initialAccentColor: this.initialItem.accentColor,
        width: screenWidth,
        height: screenHeight,
      });
    return [
      Group([
        background,
        CollectionView({
          id: 'lumenAtmosphericCollection',
          dataSource: this.dataSource,
          rowSpacing: 0,
          viewportHeight: screenHeight,
          verticalFocusAnimationType: VerticalFocusAnimationType.Fixed,
          pointerScrollSnapToFocus: false,
          baseAnimationDuration: 440,
          fastScrollDuration: 220,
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

  override onDisappear(): void {
    const collectionView = this.getCollectionView();
    if (collectionView) {
      this.restoreAllCellOpacity(collectionView);
    }
    super.onDisappear();
  }

  private onRowFocus(event: CollectionViewEvent): void {
    if (event.type === CollectionEventType.RowFocusing) {
      const outgoingRowIndex = event.view.focusedIndices[0];
      const progress = Math.max(0, Math.min(1, event.percent ?? 0));
      const outgoingOpacity = 1 - Math.min(1, progress * 3.2);
      this.setRowCellOpacity(event.view, outgoingRowIndex, outgoingOpacity);
      this.setRowCellOpacity(event.view, event.rowIndex, 1);
      return;
    }

    if (event.type === CollectionEventType.RowFocused) {
      this.setRowCellOpacity(event.view, event.rowIndex, 1);
      const itemIndex = event.view.focusedIndices[1];
      this.showItemAt(event.view, event.rowIndex, itemIndex);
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
      this.getBackdrop()?.showStory(item);
    }
  }

  private setRowCellOpacity(
    collectionView: CollectionViewView,
    rowIndex: number,
    opacity: number
  ): void {
    const row = collectionView.getDataSourceRowForIndex(rowIndex);
    if (!row) {
      return;
    }
    for (let itemIndex = 0; itemIndex < row.items.length; itemIndex++) {
      const focusHolder = collectionView
        .getCellForIndex(rowIndex, itemIndex)
        ?.getFocusHolder();
      if (focusHolder) {
        focusHolder.opacity = opacity;
      }
    }
  }

  private restoreAllCellOpacity(collectionView: CollectionViewView): void {
    const rows = collectionView.getRows();
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      this.setRowCellOpacity(collectionView, rowIndex, 1);
    }
  }

  private getBackdrop(): LumenAtmosphericBackdropView | undefined {
    return this.getSubView<LumenAtmosphericBackdropView>(
      'lumenAtmosphericBackdrop'
    );
  }

  private getCollectionView(): CollectionViewView | undefined {
    return this.getSubView<CollectionViewView>('lumenAtmosphericCollection');
  }
}
