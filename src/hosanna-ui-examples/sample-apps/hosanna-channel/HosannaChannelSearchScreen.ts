// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelSearchScreenViewStruct, HosannaChannelSearchScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelSearchScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelSearchScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelSearchScreen-generated-struct';

export { HosannaChannelSearchScreenViewStruct, HosannaChannelSearchScreen };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import type { IHosannaView } from '@hs-src/hosanna-ui/views/lib/view-api';
import { NextViewFocus, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import type { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import type { CollectionViewEvent } from '@hs-src/hosanna-list/CollectionView';
import { createHosannaCollectionView } from './HosannaChannelCollectionViewFactory';
import { HosannaChannelKeyboard } from './HosannaChannelKeyboard';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { HosannaChannelCommands, HOSANNA_CHANNEL_SKELETON_IMAGE_URI, HOSANNA_CHANNEL_BASE_ANIM_DURATION, HOSANNA_CHANNEL_FAST_SCROLL_DURATION } from './hosanna-channel-api';
import type { IHosannaChannelItem, IHosannaChannelSearchData } from './hosanna-channel-api';
import { getItemDetails, getSearchMockData } from './services/hosanna-channel-mock-data';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { findAppRoot, findHosannaChannelApp } from './BaseHosannaChannelView';
import { HosannaChannelDetailsScreen } from './HosannaChannelDetailsScreen';
import { getHosannaChannelContentFrame, overrideContentFrame, type HosannaChannelContentFrame } from './HosannaChannelLayout';
import { isHosannaChannelTouchOnlyMode } from './HosannaChannelInteractionMode';



@view('HosannaChannelSearchScreen')
export class HosannaChannelSearchScreenView extends BaseExampleScreenView<HosannaChannelSearchScreenState> {
  @state searchText = '';
  private dataSource = new CollectionViewDataSource([]);
  private debounceTimer: ReturnType<typeof setTimeout> | undefined;
  private lastSearchText = '';
  private _loadId = 0;

  override onDisappear(): void {
    super.onDisappear();
    this._loadId++;
  }

  override onAppear(): void {
    super.onAppear();
    if (this.isSkeleton) {
      this.loadInitialContent();
    }
  }

  override onMount(parent: IHosannaView<ViewState> | BaseApp, childIndex = -1): void {
    super.onMount(parent, childIndex);
    this.loadInitialContent();
  }

  private loadInitialContent(): void {
    this.setState({ isSkeleton: true });
    const myLoadId = this._loadId;
    this.dispatch<IHosannaChannelSearchData>(HosannaChannelCommands.Search, { query: '' })
      .then((data: IHosannaChannelSearchData) => {
        if (myLoadId !== this._loadId) return;
        this.dataSource.replaceAllRows(data.rows);
        this.setState({ isSkeleton: false });
      })
      .catch(() => {
        if (myLoadId !== this._loadId) return;
        this.setState({ isSkeleton: false });
      });
  }

  private onSearchTextChange = (event: { data?: string }): void => {
    this.lastSearchText = event.data ?? '';
    this.searchText = this.lastSearchText;
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      const rows = getSearchMockData(this.lastSearchText);
      this.dataSource.replaceAllRows(rows);
    }, 500);
  };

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

  override onFocus(): void {
    const hcApp = findHosannaChannelApp(this);
    const menuOpen = hcApp != null && hcApp.isMenuExpanded();
    console.info(`[HCSearch] onFocus isSkeleton=${this.isSkeleton} menuOpen=${menuOpen}`);
    if (this.isSkeleton || menuOpen) {
      const appRoot = findAppRoot(this);
      const bottomTabBar = appRoot?.getSubView('bottomTabBar');
      if (bottomTabBar && bottomTabBar.canReceiveFocus !== false && bottomTabBar.visible !== false) {
        this.focusManager.setFocus(bottomTabBar);
        return;
      }
      const sideMenu = appRoot?.getSubView('sideMenu');
      if (sideMenu && sideMenu.canReceiveFocus !== false && sideMenu.visible !== false) {
        console.info(`[HCSearch] redirect -> setFocus(sideMenu) reason=${this.isSkeleton ? 'skeleton' : 'menuOpen'}`);
        this.focusManager.setFocus(sideMenu);
        return;
      }
    }
    super.onFocus();
  }

  protected override getInitialFocusId(): string | undefined {
    if (this.isSkeleton) return undefined;
    return 'searchMainGroup';
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const frame = this.getContentFrame();
    
    
    return this.getViewsForTv(frame);
  }

  private getViewsForTv(_frame: HosannaChannelContentFrame): ViewStruct<ViewState>[] {
    const contentChildren: ViewStruct<ViewState>[] = [
      createHosannaCollectionView({
        id: 'collectionView',
        dataSource: this.dataSource,
        rowSpacing: 24,
        baseAnimationDuration: HOSANNA_CHANNEL_BASE_ANIM_DURATION,
        fastScrollDuration: HOSANNA_CHANNEL_FAST_SCROLL_DURATION,
      })
        .isInitialFocus()
        .translation([30, 50])
        .clippingRect([-10, 0, 1595, 2000]) // width 1595: clip at screen edge to hide last cell peek
        .onItemSelected(this.onItemSelected)
        .canReceiveFocus(true)
        .nextFocusMap({
          up: 'textEditBox',
          left: 'searchKeyboard',
          default: NextViewFocus.Maintain,
        })
        .onFocusedChildChange(() => {}),
    ];

    return [
      HGroup([
        HosannaChannelKeyboard({
          id: 'searchKeyboard',
          letterFontStyleKey: 'controls.Label.hosannaChannelKeyboardLetter',
          numberFontStyleKey: 'controls.Label.hosannaChannelKeyboardNumber',
          focusBackgroundColor: '#ffffff',
          showFocusIndicator: !isHosannaChannelTouchOnlyMode(),
        })
          .isInitialFocus()
          .nextFocusMap({
            up: 'textEditBox',
            right: 'collectionView',
            left: 'sideMenu',
          })
          .onTextChange(this.onSearchTextChange),

      ])
        .id('searchMainGroup')
        .itemSpacing(36)
        .translation([170, 220])
        .nextFocusMap({
          down: 'collectionView',
          right: 'collectionView',
          left: 'sideMenu',
        }),
      Group(contentChildren)
        .id('searchContentGroup')
        .translation([600, 0])
        .nextFocusMap({
          down: 'collectionView',
          up: 'textEditBox',
          left: 'searchKeyboard',
          default: NextViewFocus.Maintain,
        })
        .onFocusedChildChange(() => {}),
    ];
  }

  private getContentFrame(): HosannaChannelContentFrame {
    const frame = getHosannaChannelContentFrame();
    return overrideContentFrame(frame, 600, 0, 1595, 2000);
    return frame;
  }

  

  

  

  

  

  


  /** Skeleton matches search CollectionView: row 0 featured 600x417, rows 1-2 searchLandscape 490x350, rowSpacing 24. */
  protected override getSkeletonViews(): ViewStruct<ViewState>[] {
    
    
    return this.getSkeletonViewsForTv();
  }

  

  

  

  

  

  private getSkeletonViewsForTv(): ViewStruct<ViewState>[] {
    const cx = 630;
    const baseY = 100;
    const headerH = 51;
    const rowSpacing = 24;
    const skeletons: ViewStruct<ViewState>[] = [];
    // Row 0: featured - 600x417, contentOffset 80
    const featContentOffset = 80;
    const featCellW = 600;
    const featCellH = 417;
    const featColSpacing = 20;
    const featRowH = headerH + featContentOffset + featCellH;
    const featY = baseY + headerH + featContentOffset;
    for (let col = 0; col < 4; col++) {
      const x = cx + col * (featCellW + featColSpacing);
      skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, featY], width: featCellW, height: featCellH }));
    }
    // Rows 1-2: searchLandscape - 490x350, contentOffset 36
    const searchContentOffset = 36;
    const searchCellW = 490;
    const searchCellH = 350;
    const searchColSpacing = 20;
    const searchRowH = headerH + searchContentOffset + searchCellH;
    let rowTop = baseY + featRowH + rowSpacing;
    for (let row = 1; row < 3; row++) {
      const y = rowTop + headerH + searchContentOffset;
      for (let col = 0; col < 3; col++) {
        const x = cx + col * (searchCellW + searchColSpacing);
        skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y], width: searchCellW, height: searchCellH }));
      }
      rowTop += searchRowH + rowSpacing;
    }
    return [Group(skeletons).id('skeletonContent').translation([0, 0]).canReceiveFocus(false)];
  }
}
