// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { PooledCustomViewFocusRigViewStruct, PooledCustomViewFocusRig } from '@hs-generated/hosanna-ui-examples/rigs/collection-view/PooledCustomViewFocusRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { PooledCustomViewFocusRigState } from '@hs-generated/hosanna-ui-examples/rigs/collection-view/PooledCustomViewFocusRig-generated-struct';

export {
  PooledCustomViewFocusRigViewStruct,
  PooledCustomViewFocusRig,
};

import { CollectionView } from '@hs-src/hosanna-list/CollectionView';
import type { ICollectionViewDataSourceRow } from '@hs-src/hosanna-list/CollectionViewAPI';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { ViewPhase } from '@hs-src/hosanna-ui/lib/renderer-api';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import {
  POOLED_CUSTOM_VIEW_TYPE,
  PooledCustomViewFocusRowData,
} from './PooledCustomViewFocusContent';

export const POOLED_CUSTOM_VIEW_COLLECTION_ID = 'pooledCustomViewFocusCollection';

const CUSTOM_ROW_SETTINGS = {
  rowType: 'CustomViewRow',
  customViewType: POOLED_CUSTOM_VIEW_TYPE,
  height: 320,
  cellSize: [1640, 320] as [number, number],
  contentOffset: [0, 0] as [number, number],
  screenPosition: [0, 0] as [number, number],
  viewportWidth: 1920,
  spacing: 0,
  hideFocusIndicator: true,
};

function makeRow(phase: PooledCustomViewFocusRowData['phase']): ICollectionViewDataSourceRow<PooledCustomViewFocusRowData> {
  return {
    id: `pooled-custom-view-${phase}`,
    data: { phase },
    items: [],
    settings: CUSTOM_ROW_SETTINGS,
  };
}

@view('PooledCustomViewFocusRig')
export class PooledCustomViewFocusRigView extends BaseExampleScreenView<PooledCustomViewFocusRigState> {
  @state private dataSource = new CollectionViewDataSource([makeRow('loading')]);

  private didQueueReplacement = false;
  private lifecycleGeneration = 0;

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Group([
        Rectangle({
          id: 'pooledCustomViewFocusBackground',
          width: 1920,
          height: 1080,
          color: '#081426FF',
        }),
        Label({
          id: 'pooledCustomViewFocusTitle',
          text: 'Pooled Custom View Focus Lifecycle',
          width: 1680,
          height: 60,
          color: '#FFFFFFFF',
          fontKey: 'LargeBold,42',
        }).translation([120, 84]),
        Label({
          id: 'pooledCustomViewFocusInstructions',
          text: 'The loading custom view is replaced once while focused. Then move Right between the loaded actions.',
          width: 1680,
          height: 44,
          color: '#B9C9DAFF',
          fontKey: 'Medium,24',
        }).translation([120, 150]),
        CollectionView({
          id: POOLED_CUSTOM_VIEW_COLLECTION_ID,
          dataSource: this.dataSource,
          viewportHeight: 480,
          floatingFocusAreaHeight: 480,
        })
          .translation([0, 250])
          .isInitialFocus(),
      ]),
    ];
  }

  override onAppear(): void {
    super.onAppear();
    if (this.didQueueReplacement) {
      return;
    }

    this.didQueueReplacement = true;
    const generation = ++this.lifecycleGeneration;
    Promise.resolve().then(() => {
      if (
        generation !== this.lifecycleGeneration
        || this.viewPhase !== ViewPhase.Mounted
      ) {
        return;
      }
      this.dataSource.replaceAllRows([makeRow('loaded')]);
    });
  }

  override onDisappear(): void {
    this.lifecycleGeneration++;
    super.onDisappear();
  }
}
