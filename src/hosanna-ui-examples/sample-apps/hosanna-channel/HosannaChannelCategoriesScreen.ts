// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelCategoriesScreenViewStruct, HosannaChannelCategoriesScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelCategoriesScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelCategoriesScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelCategoriesScreen-generated-struct';

export { HosannaChannelCategoriesScreenViewStruct, HosannaChannelCategoriesScreen };

import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import type { CollectionViewEvent } from '@hs-src/hosanna-list/CollectionView';
import { createHosannaCollectionView } from './HosannaChannelCollectionViewFactory';
import { BaseHosannaChannelViewView, findHosannaChannelApp } from './BaseHosannaChannelView';
import { HosannaChannelDetailsScreen } from './HosannaChannelDetailsScreen';
import { HosannaChannelCommands, HosannaChannelPageType, ViewDataState, HOSANNA_CHANNEL_SKELETON_IMAGE_URI, HOSANNA_CHANNEL_BASE_ANIM_DURATION, HOSANNA_CHANNEL_FAST_SCROLL_DURATION } from './hosanna-channel-api';
import type { IHosannaChannelItem, IHosannaChannelPageData } from './hosanna-channel-api';
import { getItemDetails } from './services/hosanna-channel-mock-data';

@view('HosannaChannelCategoriesScreen')
export class HosannaChannelCategoriesScreenView extends BaseHosannaChannelViewView<HosannaChannelCategoriesScreenState> {
  private dataSource = new CollectionViewDataSource([]);

  protected override loadData(): void {
    this.setLoading(true);
    const myLoadId = this._loadId;
    this.dispatch<IHosannaChannelPageData>(HosannaChannelCommands.LoadPageContent, {
      pageType: HosannaChannelPageType.Categories,
      })
      .then((data: IHosannaChannelPageData) => {
        if (myLoadId !== this._loadId) return;
        this.dataSource.replaceAllRows(data.rows);
        this.setLoading(false);
      })
      .catch(() => {
        if (myLoadId !== this._loadId) return;
        this.setState({ dataState: ViewDataState.Error, isSkeleton: false });
      });
  }

  private onItemSelected = (event: CollectionViewEvent): void => {
    const item = event.view.getFocusedDataSourceItem() as IHosannaChannelItem | undefined;
    if (item?.contentId) {
      const details = getItemDetails(item.contentId);
      if (details) {
        findHosannaChannelApp(this)?.setDetailsOverlayVisible(true);
        this.present(HosannaChannelDetailsScreen({ id: 'detailsScreen', itemDetails: details }), { animated: false });
      }
    }
  };

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      createHosannaCollectionView({
        id: 'collectionView',
        dataSource: this.dataSource,
        rowSpacing: 48,
        translation: [350, 160],
        viewportHeight: 1080,
        floatingFocusAreaHeight: 1080,
        baseAnimationDuration: HOSANNA_CHANNEL_BASE_ANIM_DURATION,
        fastScrollDuration: HOSANNA_CHANNEL_FAST_SCROLL_DURATION,
      })
        .clippingRect([-30, -10, 1580, 2000]) // width 1580: clip at screen edge to hide last cell peek
        .onItemSelected(this.onItemSelected)
        .nextFocusMap({
          left: 'sideMenu',
        }),
    ];
  }



  /** Grid-style skeleton for Categories: hosannaChannelCategories GridRow, 3 cols, cell 480x520, spacing 24, row height 520. */
  protected override getSkeletonViews(): ViewStruct<ViewState>[] {
    
    const cx = 350;
    const cy = 160;
    const contentOffsetY = 51 + 60; // header 51 + contentOffset 60
    const cellW = 480;
    const cellH = 520;
    const spacing = 24;
    const rowHeight = 520;
    const rowSpacing = 48;
    const skeletons: ViewStruct<ViewState>[] = [];
    for (let row = 0; row < 2; row++) {
      const y = cy + contentOffsetY + row * (rowHeight + rowSpacing);
      for (let col = 0; col < 3; col++) {
        const x = cx + col * (cellW + spacing);
        skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y], width: cellW, height: cellH }));
      }
    }
    return [Group(skeletons).id('skeletonContent').translation([0, 0]).canReceiveFocus(false)];
  }
}
