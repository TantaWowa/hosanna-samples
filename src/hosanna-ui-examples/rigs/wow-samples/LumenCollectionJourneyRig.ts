// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenCollectionJourneyRigViewStruct, LumenCollectionJourneyRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenCollectionJourneyRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenCollectionJourneyRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenCollectionJourneyRig-generated-struct';

export { LumenCollectionJourneyRigViewStruct, LumenCollectionJourneyRig };

import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import {
  CollectionView,
  CollectionViewView,
} from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import {
  TriggerEntry,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import {
  ViewFragmentCallbackHandler,
  ViewFragmentCallbackType,
} from '@hs-src/hosanna-ui/views/lib/AppConfig';
import { IViewFragmentProvider } from '@hs-src/hosanna-ui/views/lib/ViewFragmentProvider';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseLumenScreenView } from './BaseLumenScreen';
import {
  buildLumenWowRows,
  loadLumenWowContent,
  LumenWowDataSourceRow,
} from './LumenWowContent';
import {
  configureLumenVideoCell,
  LUMEN_VIDEO_DATA_CALLBACK,
  LUMEN_VIDEO_UNMOUNT_CALLBACK,
  playLumenFocusedPreview,
  releaseLumenVideoCell,
  stopAllRenderedLumenPreviews,
  stopLumenBlurredPreview,
} from './LumenVideoCellCallbacks';

@view('LumenCollectionJourneyRig')
export class LumenCollectionJourneyRigView extends BaseLumenScreenView<LumenCollectionJourneyRigState> {
  @state private dataSource = new CollectionViewDataSource([]);

  @inject() private viewFragmentProvider!: IViewFragmentProvider;

  protected override readonly bundleName = 'lumen-collection-journey';

  private sourceRows: LumenWowDataSourceRow[] = [];
  
  

  constructor() {
    super();
    this.registerVideoFragmentCallbacks();
  }

  protected override onBundleLoaded(): void {
    const rows = buildLumenWowRows(loadLumenWowContent().journeyRows);
    const videoRow = rows.find((row) => row.id === 'lumen-living-previews');
    if (videoRow) {
      for (const item of videoRow.items) {
        item.focusTriggers = [playLumenFocusedPreview as unknown as TriggerEntry];
        item.blurTriggers = [stopLumenBlurredPreview as unknown as TriggerEntry];
      }
    }
    this.sourceRows = rows;
    
    
    this.dataSource.replaceAllRows(rows);
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    const screenWidth = 1920;
    const screenHeight = 1080;
    return [
      Group([
        Rectangle({
          color: '#050A10',
          width: screenWidth,
          height: screenHeight,
        }),
        CollectionView({
          id: 'lumenJourneyCollection',
          dataSource: this.dataSource,
          rowSpacing: 56,
          viewportHeight: screenHeight,
          verticalFocusAnimationType: VerticalFocusAnimationType.Fixed,
          baseAnimationDuration: 430,
          fastScrollDuration: 240,
          clippingRect: [0, 0, screenWidth, screenHeight],
        }).isInitialFocus(),
      ]),
    ];
  }


  override onDisappear(): void {
    const collectionView = this.getSubView<CollectionViewView>(
      'lumenJourneyCollection'
    );
    if (collectionView) {
      stopAllRenderedLumenPreviews(collectionView);
    }
    super.onDisappear();
  }

  private registerVideoFragmentCallbacks(): void {
    this.viewFragmentProvider.registerViewFragmentCallback<ViewFragmentCallbackHandler>(
      ViewFragmentCallbackType.OnDataChange,
      LUMEN_VIDEO_DATA_CALLBACK,
      configureLumenVideoCell
    );
    this.viewFragmentProvider.registerViewFragmentCallback<ViewFragmentCallbackHandler>(
      ViewFragmentCallbackType.OnUnmount,
      LUMEN_VIDEO_UNMOUNT_CALLBACK,
      releaseLumenVideoCell
    );
  }
}
