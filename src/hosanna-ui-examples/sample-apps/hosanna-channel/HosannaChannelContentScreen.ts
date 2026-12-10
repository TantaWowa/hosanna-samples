// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelContentScreenViewStruct, HosannaChannelContentScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelContentScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelContentScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelContentScreen-generated-struct';

export { HosannaChannelContentScreenViewStruct, HosannaChannelContentScreen };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import type { CollectionViewEvent } from '@hs-src/hosanna-list/CollectionView';
import { CollectionEventType } from '@hs-src/hosanna-list/CollectionViewAPI';
import { createHosannaCollectionView } from './HosannaChannelCollectionViewFactory';
import { BaseHosannaChannelViewView, findHosannaChannelApp } from './BaseHosannaChannelView';
import { HosannaChannelDetailsScreen } from './HosannaChannelDetailsScreen';
import { HosannaChannelCommands, HosannaChannelPageType, ViewDataState, HOSANNA_CHANNEL_SKELETON_IMAGE_URI, HOSANNA_CHANNEL_BASE_ANIM_DURATION, HOSANNA_CHANNEL_FAST_SCROLL_DURATION } from './hosanna-channel-api';
import type { IHosannaChannelItem, IHosannaChannelPageData, IHosannaChannelPageDataLoadMore } from './hosanna-channel-api';
import { getItemDetails, getMoviesSkeletonRows } from './services/hosanna-channel-mock-data';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';

const MOVIES_LOAD_MORE_COUNT = 20;
const MOVIES_LOAD_MORE_THRESHOLD = 2; // Trigger when within 2 rows of the end

@view('HosannaChannelContentScreen')
export class HosannaChannelContentScreenView extends BaseHosannaChannelViewView<HosannaChannelContentScreenState> {
  @state pageType: HosannaChannelPageType = HosannaChannelPageType.Home;
  private dataSource = new CollectionViewDataSource([]);

  /** For Movies: offset for next load-more batch (initial load has 30 rows). */
  private _moviesLoadMoreOffset = 30;
  /** Prevents multiple simultaneous load-more requests. */
  private _isLoadingMore = false;

  protected override loadData(): void {
    this.setLoading(true);
    this._isLoadingMore = false;
    if (this.pageType === HosannaChannelPageType.Movies) {
      this._moviesLoadMoreOffset = 30;
    }
    const myLoadId = this._loadId;
    this.dispatch<IHosannaChannelPageData>(HosannaChannelCommands.LoadPageContent, {
      pageType: this.pageType,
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

  private loadMoreMovies(): void {
    if (this._isLoadingMore || this.pageType !== HosannaChannelPageType.Movies) return;
    const offset = this._moviesLoadMoreOffset;
    this._isLoadingMore = true;

    const skeletonRows = getMoviesSkeletonRows(offset, MOVIES_LOAD_MORE_COUNT);
    this.dataSource.appendRows(skeletonRows, undefined, true);

    this.dispatch<IHosannaChannelPageDataLoadMore>(HosannaChannelCommands.LoadMoviesMore, {
      offset,
      count: MOVIES_LOAD_MORE_COUNT,
    })
      .then((data: IHosannaChannelPageDataLoadMore) => {
        this._isLoadingMore = false;
        this._moviesLoadMoreOffset = offset + MOVIES_LOAD_MORE_COUNT;
        const loadedRows = data.rows;
        for (let i = 0; i < loadedRows.length; i++) {
          const skeletonRowId = `row-movies-skeleton-${offset + i}`;
          const loadedRow = loadedRows[i];
          if (loadedRow?.items && loadedRow.items.length > 0) {
            this.dataSource.addLoadedItemsToRow(skeletonRowId, loadedRow.items, true);
          }
        }
      })
      .catch(() => {
        this._isLoadingMore = false;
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

  private onRowFocus = (event: CollectionViewEvent): void => {
    if (this.pageType !== HosannaChannelPageType.Movies || event.type !== CollectionEventType.RowFocused) return;
    const rowIndex = event.rowIndex;
    const totalRows = this.dataSource.getRows().length;
    if (rowIndex >= totalRows - MOVIES_LOAD_MORE_THRESHOLD) {
      this.loadMoreMovies();
    }
  };

  protected override getViews(): ViewStruct<ViewState>[] {
    const translation = this.getCollectionTranslation();
    const rowSpacing = this.pageType === HosannaChannelPageType.TVSeries ? 60 : 120;
    const clipTop = 150 - translation[1]; // topBar height - translationY, prevents scroll-up overlap
    return [
      createHosannaCollectionView({
        id: 'collectionView',
        dataSource: this.dataSource,
        rowSpacing,
        viewportHeight: 1080,
        baseAnimationDuration: HOSANNA_CHANNEL_BASE_ANIM_DURATION,
        fastScrollDuration: HOSANNA_CHANNEL_FAST_SCROLL_DURATION,
      })
        .translation(translation)
        .clippingRect([-10, clipTop, 1595, 2000]) // width 1595: clip at screen edge (1920-350+25) to hide last cell peek
        .onItemSelected(this.onItemSelected)
        .onRowFocus(this.onRowFocus)
        .nextFocusMap({ left: 'sideMenu' }),
    ];
  }


  private getCollectionTranslation(): [number, number] {
    if (this.pageType === HosannaChannelPageType.Premium) {
      return [350, 140];
    }
    return [350, 160];
  }

  /** Skeleton matches collection structure per pageType. Uses row config: header 51 + contentOffset 60 = 111. */
  protected override getSkeletonViews(): ViewStruct<ViewState>[] {
    
    const translation = this.getCollectionTranslation();
    const [cx, cy] = translation;
    const contentOffsetY = 111; // header 51 + contentOffset 60 from row configs
    const rowSpacing = this.pageType === HosannaChannelPageType.TVSeries ? 60 : 120;
    const skeletons: ViewStruct<ViewState>[] = [];

    if (this.pageType === HosannaChannelPageType.Premium) {
      // Premium: one row, premiumCarousel 520x293, spacing 24, row height 360
      const cellW = 520;
      const cellH = 293;
      const spacing = 24;
      const y = cy + contentOffsetY;
      for (let col = 0; col < 5; col++) {
        const x = cx + col * (cellW + spacing);
        skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y], width: cellW, height: cellH }));
      }
    } else if (this.pageType === HosannaChannelPageType.Movies) {
      // Movies: 30 rows, 3 types - movies (480x370), featured (600x417), portrait (317x475)
      const rowConfigs = [
        { cellW: 480, cellH: 370, spacing: 20, rowHeight: 370 },
        { cellW: 600, cellH: 417, spacing: 20, rowHeight: 548 },
        { cellW: 317, cellH: 475, spacing: 20, rowHeight: 500 },
      ];
      let rowTop = 0;
      for (let row = 0; row < 30; row++) {
        const config = rowConfigs[row % 3];
        const y = cy + contentOffsetY + rowTop;
        for (let col = 0; col < 6; col++) {
          const x = cx + col * (config.cellW + config.spacing);
          skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y], width: config.cellW, height: config.cellH }));
        }
        rowTop += config.rowHeight + rowSpacing;
      }
    } else if (this.pageType === HosannaChannelPageType.TVSeries) {
      // TV Series: 4 rows - searchLandscape (490x350, h437), searchPortrait (317x475, h562), searchLandscape, searchPortrait
      const rowHeights = [437, 562, 437, 562];
      let rowTop = 0;
      for (let row = 0; row < 4; row++) {
        const y = cy + contentOffsetY + rowTop;
        const isPortrait = row === 1 || row === 3;
        const cellW = isPortrait ? 317 : 490;
        const cellH = isPortrait ? 475 : 350;
        const spacing = 20;
        for (let col = 0; col < 4; col++) {
          const x = cx + col * (cellW + spacing);
          skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y], width: cellW, height: cellH }));
        }
        rowTop += rowHeights[row] + rowSpacing;
      }
    } else {
      // Fallback: generic Movies-style skeleton
      const cellW = 480;
      const cellH = 270;
      const spacing = 20;
      const rowHeight = 320;
      for (let row = 0; row < 4; row++) {
        const y = cy + contentOffsetY + row * (rowHeight + rowSpacing);
        for (let col = 0; col < 4; col++) {
          const x = cx + col * (cellW + spacing);
          skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y], width: cellW, height: cellH }));
        }
      }
    }

    return [Group(skeletons).id('skeletonContent').translation([0, 0]).canReceiveFocus(false)];
  }
}
