// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelHomeScreenViewStruct, HosannaChannelHomeScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelHomeScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelHomeScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelHomeScreen-generated-struct';

export { HosannaChannelHomeScreenViewStruct, HosannaChannelHomeScreen };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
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
import { getHosannaChannelContentFrame, overrideContentFrame, type HosannaChannelContentFrame } from './HosannaChannelLayout';

const LOG_TAG = '[HCHomeScreen]';

@view('HosannaChannelHomeScreen')
export class HosannaChannelHomeScreenView extends BaseHosannaChannelViewView<HosannaChannelHomeScreenState> {
  @state selectedTabId = 'home';
  private dataSource = new CollectionViewDataSource([]);


  protected override loadData(): void {
    console.info(`${LOG_TAG} loadData() starting`);
    this.setLoading(true);
    const myLoadId = this._loadId;
    const pageType = this.getPageTypeForTab(this.selectedTabId);
    this.dispatch<IHosannaChannelPageData>(HosannaChannelCommands.LoadPageContent, {
      pageType,
      })
      .then((data: IHosannaChannelPageData) => {
        if (myLoadId !== this._loadId) return;
        this.dataSource.replaceAllRows(data.rows);
        this.setLoading(false);
        console.info(`${LOG_TAG} loadData() DONE isSkeleton=false rows=${data.rows?.length ?? 0}`);
        // Defer focus change until after setState triggers rebuild and CollectionView is mounted
        setTimeout(() => {
          if (myLoadId !== this._loadId) return;
          const collectionView = this.getSubView('collectionView');
          if (collectionView && collectionView.canReceiveFocus !== false) {
            this.focusManager.setFocus(collectionView as Parameters<typeof this.focusManager.setFocus>[0]);
          }
        }, 0);
      })
      .catch(() => {
        if (myLoadId !== this._loadId) return;
        this.setState({ dataState: ViewDataState.Error, isSkeleton: false });
        console.info(`${LOG_TAG} loadData() FAILED`);
      });
  }

  private getPageTypeForTab(tabId: string): HosannaChannelPageType {
    switch (tabId) {
      case 'search':
        return HosannaChannelPageType.Search;
      case 'home':
        return HosannaChannelPageType.Home;
      case 'movies':
        return HosannaChannelPageType.Movies;
      case 'tvSeries':
        return HosannaChannelPageType.TVSeries;
      case 'liveTV':
        return HosannaChannelPageType.LiveTV;
      case 'premium':
        return HosannaChannelPageType.Premium;
      case 'freeTV':
        return HosannaChannelPageType.FreeTV;
      case 'categories':
        return HosannaChannelPageType.Categories;
      default:
        return HosannaChannelPageType.Home;
    }
  }

  override onAppear(): void {
    super.onAppear();
    console.info(`${LOG_TAG} onAppear() isSkeleton=${this.isSkeleton}`);
  }

  override onFocus(): void {
    console.info(`${LOG_TAG} onFocus() isSkeleton=${this.isSkeleton}`);
    super.onFocus();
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

  private getContentFrame(): HosannaChannelContentFrame {
const frame = getHosannaChannelContentFrame();
{
      return overrideContentFrame(frame, 350, 70, 1640, 2060);
    }
}

  protected override getViews(): ViewStruct<ViewState>[] {
    const frame = this.getContentFrame();
    return [
      createHosannaCollectionView({
        id: 'collectionView',
        dataSource: this.dataSource,
        rowSpacing: 100,
        viewportHeight: 1080,
        translation: [frame.x, frame.y],
        baseAnimationDuration: HOSANNA_CHANNEL_BASE_ANIM_DURATION,
        fastScrollDuration: HOSANNA_CHANNEL_FAST_SCROLL_DURATION,
      })
        .clippingRect([-10, 60, 1640, 2060]) // slightly larger to fully clip scrolled images
        .isInitialFocus()
        .onItemSelected(this.onItemSelected)
        .nextFocusMap({
          left: 'sideMenu',
        }),
    ];
  }

  /** Skeleton matches Home collection: [350, 160], rowSpacing 80, mixed row types. */
  protected override getSkeletonViews(): ViewStruct<ViewState>[] {
    
    const cx = 350;
    const cy = 160;
    const contentOffsetY = 51 + 80; // header 51 + contentOffset 80
    const rowSpacing = 100;
    const skeletons: ViewStruct<ViewState>[] = [];
    // Row 0: liveTv - 480x350, row height 51+80+350 = 481
    const liveTvRowH = 51 + 80 + 350;
    const liveTvCellW = 480;
    const liveTvCellH = 350;
    const liveTvSpacing = 20;
    let rowTop = 0;
    for (let col = 0; col < 5; col++) {
      const x = cx + col * (liveTvCellW + liveTvSpacing);
      skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, cy + contentOffsetY + rowTop], width: liveTvCellW, height: liveTvCellH }));
    }
    rowTop += liveTvRowH + rowSpacing;
    // Row 1: featured - 600x417, row height 51+80+417 = 548
    const featuredRowH = 51 + 80 + 417;
    const featuredCellW = 600;
    const featuredCellH = 417;
    const featuredSpacing = 20;
    for (let col = 0; col < 3; col++) {
      const x = cx + col * (featuredCellW + featuredSpacing);
      skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, cy + contentOffsetY + rowTop], width: featuredCellW, height: featuredCellH }));
    }
    rowTop += featuredRowH + rowSpacing;
    // Row 2: New This Month portrait - 317x475, row height 51+36+475 = 562
    const portraitRowH = 51 + 36 + 475;
    const portraitCellW = 317;
    const portraitCellH = 475;
    const portraitSpacing = 20;
    for (let col = 0; col < 4; col++) {
      const x = cx + col * (portraitCellW + portraitSpacing);
      skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, cy + contentOffsetY + rowTop], width: portraitCellW, height: portraitCellH }));
    }
    rowTop += portraitRowH + rowSpacing;
    // Rows 3-5: liveTv - 480x350
    const newRowH = 51 + 80 + 350;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const x = cx + col * (liveTvCellW + liveTvSpacing);
        skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, cy + contentOffsetY + rowTop], width: liveTvCellW, height: liveTvCellH }));
      }
      rowTop += newRowH + rowSpacing;
    }
    return [Group(skeletons).id('skeletonContent').translation([0, 0]).canReceiveFocus(false)];
  }
}
