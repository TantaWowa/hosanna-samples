// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelFreeTVScreenViewStruct, HosannaChannelFreeTVScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelFreeTVScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelFreeTVScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelFreeTVScreen-generated-struct';

export { HosannaChannelFreeTVScreenViewStruct, HosannaChannelFreeTVScreen };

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

@view('HosannaChannelFreeTVScreen')
export class HosannaChannelFreeTVScreenView extends BaseHosannaChannelViewView<HosannaChannelFreeTVScreenState> {
  private dataSource = new CollectionViewDataSource([]);

  protected override loadData(): void {
    this.setLoading(true);
    const myLoadId = this._loadId;
    this.dispatch<IHosannaChannelPageData>(HosannaChannelCommands.LoadPageContent, {
      pageType: HosannaChannelPageType.FreeTV,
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
        rowSpacing: 120,
        translation: [350, 160],
        viewportHeight: 1080,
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


  /** Skeleton for Free TV: 4 rows - liveTv (480x350), liveTv, featured (600x417), liveTv (480x350), rowSpacing 120. */
  protected override getSkeletonViews(): ViewStruct<ViewState>[] {
    
    const cx = 350;
    const cy = 160;
    const contentOffsetY = 51 + 80; // header 51 + contentOffset 80 (liveTv/featured)
    const rowSpacing = 120;
    const skeletons: ViewStruct<ViewState>[] = [];
    // Row 0 & 1: liveTv - 480x350, height 350+131 = 481
    const liveTvRowH = 350 + 131; // content height + header+offset
    const liveTvCellW = 480;
    const liveTvCellH = 350;
    const liveTvSpacing = 20;
    for (let row = 0; row < 2; row++) {
      const y = cy + contentOffsetY + row * (liveTvRowH + rowSpacing);
      for (let col = 0; col < 4; col++) {
        const x = cx + col * (liveTvCellW + liveTvSpacing);
        skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y], width: liveTvCellW, height: liveTvCellH }));
      }
    }
    // Row 2: featured - 600x417, height 417+131 = 548
    const featuredRowH = 417 + 131;
    const featuredCellW = 600;
    const featuredCellH = 417;
    const featuredSpacing = 20;
    const y2 = cy + contentOffsetY + 2 * (liveTvRowH + rowSpacing);
    for (let col = 0; col < 3; col++) {
      const x = cx + col * (featuredCellW + featuredSpacing);
      skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y2], width: featuredCellW, height: featuredCellH }));
    }
    // Row 3: liveTv - 480x350
    const y3 = cy + contentOffsetY + 2 * (liveTvRowH + rowSpacing) + (featuredRowH + rowSpacing);
    for (let col = 0; col < 4; col++) {
      const x = cx + col * (liveTvCellW + liveTvSpacing);
      skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y3], width: liveTvCellW, height: liveTvCellH }));
    }
    return [Group(skeletons).id('skeletonContent').translation([0, 0]).canReceiveFocus(false)];
  }
}
