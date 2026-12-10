// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelLiveTVScreenViewStruct, HosannaChannelLiveTVScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelLiveTVScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelLiveTVScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelLiveTVScreen-generated-struct';

export { HosannaChannelLiveTVScreenViewStruct, HosannaChannelLiveTVScreen };

import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import type { CollectionViewEvent } from '@hs-src/hosanna-list/CollectionView';
import { createHosannaCollectionView } from './HosannaChannelCollectionViewFactory';
import { RowCallbackType } from '@hs-src/hosanna-list/CollectionViewAPI';
import type { IRowCallbacksProvider } from '@hs-src/hosanna-list/CollectionViewAPI';
import { BaseHosannaChannelViewView, findHosannaChannelApp } from './BaseHosannaChannelView';
import { HosannaChannelDetailsScreen } from './HosannaChannelDetailsScreen';
import { HosannaChannelCommands, HosannaChannelPageType, ViewDataState, HOSANNA_CHANNEL_SKELETON_IMAGE_URI, HOSANNA_CHANNEL_BASE_ANIM_DURATION, HOSANNA_CHANNEL_FAST_SCROLL_DURATION } from './hosanna-channel-api';
import type { IHosannaChannelItem, IHosannaChannelPageData } from './hosanna-channel-api';
import { getItemDetails } from './services/hosanna-channel-mock-data';

const FIRST_CELL_WIDTH = 320;
const REST_CELL_WIDTH = 480;
const REST_CELL_HEIGHT = 350;
/** Extra gap between first (hero) and second cell to prevent overlap */
const HERO_TO_SECOND_GAP = 40;

@view('HosannaChannelLiveTVScreen')
export class HosannaChannelLiveTVScreenView extends BaseHosannaChannelViewView<HosannaChannelLiveTVScreenState> {
  private dataSource = new CollectionViewDataSource([]);

  @inject() rowCallbacksProvider!: IRowCallbacksProvider;

  constructor() {
    super();
    this.rowCallbacksProvider?.registerRowCallback(
      RowCallbackType.OnVariableWidthContentReady,
      'liveTVHeroVariableWidth',
      (_row, content) => {
        return this.computeHeroRowWidths(_row, content);
      }
    );
  }

  private computeHeroRowWidths(_row: unknown, content: unknown): { widths: number[]; positions: number[] } {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const c = content as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r = _row as any;
    let itemCount = 0;
    if (c != null && c.items != null) {
      itemCount = c.items.length;
    }
    let spacing = 20;
    if (r != null && r.cellPadding != null) {
      spacing = r.cellPadding;
    }
    const widths: number[] = [];
    const positions: number[] = [];
    let currentPosition = 0;
    for (let i = 0; i < itemCount; i++) {
      let w = REST_CELL_WIDTH;
      if (i === 0) {
        w = FIRST_CELL_WIDTH;
      }
      widths.push(w);
      positions.push(currentPosition);
      let gap = spacing;
      if (i === 0) {
        gap = spacing + HERO_TO_SECOND_GAP;
      }
      currentPosition += w + gap;
    }
    return { widths, positions };
  }

  protected override loadData(): void {
    this.setLoading(true);
    const myLoadId = this._loadId;
    this.dispatch<IHosannaChannelPageData>(HosannaChannelCommands.LoadPageContent, {
      pageType: HosannaChannelPageType.LiveTV,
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
        translation: [350, 70],
        viewportHeight: 1080,
        baseAnimationDuration: HOSANNA_CHANNEL_BASE_ANIM_DURATION,
        fastScrollDuration: HOSANNA_CHANNEL_FAST_SCROLL_DURATION,
      })
        .clippingRect([-30, 80, 1580, 2000]) // width 1580: clip at screen edge to hide last cell peek
        .onItemSelected(this.onItemSelected)
        .nextFocusMap({
          left: 'sideMenu',
        }),
    ];
  }


  /** Skeleton matches Live TV collection: [350, 70], rowSpacing 120, first row has first cell 320x267 then 480x350. */
  protected override getSkeletonViews(): ViewStruct<ViewState>[] {
    
    const cx = 350;
    const cy = 160;
    const contentOffsetY = 51 + 80; // header 51 + contentOffset 80 (same as liveTv config)
    const rowSpacing = 120;
    const liveTvCellW = REST_CELL_WIDTH;
    const liveTvCellH = REST_CELL_HEIGHT;
    const liveTvSpacing = 20;
    const heroToSecondGap = HERO_TO_SECOND_GAP;
    const firstCellW = 320;
    const firstCellH = REST_CELL_HEIGHT;
    const skeletons: ViewStruct<ViewState>[] = [];
    // Row 0: liveTvWithHero - first cell 320x267, extra gap, rest 480x350
    const liveTvRowH = 51 + 80 + REST_CELL_HEIGHT;
    let rowTop = 0;
    skeletons.push(Image({ translation: [cx, cy + contentOffsetY + rowTop], width: firstCellW, height: firstCellH, imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI }));
    for (let col = 1; col < 5; col++) {
      const x = cx + firstCellW + heroToSecondGap + liveTvSpacing + (col - 1) * (liveTvCellW + liveTvSpacing);
      skeletons.push(Image({ translation: [x, cy + contentOffsetY + rowTop], width: liveTvCellW, height: liveTvCellH, imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI }));
    }
    rowTop += liveTvRowH + rowSpacing;
    // Row 1: liveTv - 480x350
    for (let col = 0; col < 4; col++) {
      const x = cx + col * (liveTvCellW + liveTvSpacing);
      skeletons.push(Image({ translation: [x, cy + contentOffsetY + rowTop], width: liveTvCellW, height: liveTvCellH, imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI }));
    }
    rowTop += liveTvRowH + rowSpacing;
    // Row 2: liveTv
    for (let col = 0; col < 3; col++) {
      const x = cx + col * (liveTvCellW + liveTvSpacing);
      skeletons.push(Image({ translation: [x, cy + contentOffsetY + rowTop], width: liveTvCellW, height: liveTvCellH, imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI }));
    }
    rowTop += liveTvRowH + rowSpacing;
    // Row 3: featured - 600x417
    const featuredCellW = 600;
    const featuredCellH = 417;
    const featuredSpacing = 20;
    const featuredRowH = 51 + 80 + 417;
    for (let col = 0; col < 3; col++) {
      const x = cx + col * (featuredCellW + featuredSpacing);
      skeletons.push(Image({ translation: [x, cy + contentOffsetY + rowTop], width: featuredCellW, height: featuredCellH, imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI }));
    }
    rowTop += featuredRowH + rowSpacing;
    // Row 4: liveTv
    for (let col = 0; col < 4; col++) {
      const x = cx + col * (liveTvCellW + liveTvSpacing);
      skeletons.push(Image({ translation: [x, cy + contentOffsetY + rowTop], width: liveTvCellW, height: liveTvCellH, imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI }));
    }
    return [Group(skeletons).id('skeletonContent').translation([0, 0]).canReceiveFocus(false)];
  }
}
