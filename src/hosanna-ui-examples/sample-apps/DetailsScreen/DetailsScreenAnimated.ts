// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { DetailsScreenAnimatedViewStruct, DetailsScreenAnimated } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/DetailsScreenAnimated-generated-struct';

export { DetailsScreenAnimatedViewStruct, DetailsScreenAnimated };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { IHosannaView, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { IListItem, IProductContentItem, IProductData, IProgramInfo, SelectedViewType } from './details-screen-api';
import { ScrollHorizontalAlignment, ScrollVerticalAlignment, ScrollView, ScrollViewView } from '@hs-src/hosanna-ui/views/controls/ScrollView';
import { ITabItem, TabSelector } from '@hs-src/hosanna-ui/views/controls/TabSelector';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { ProgramSummary } from './ProgramSummary';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { GridGroup } from '@hs-src/hosanna-ui/views/groups/GridGroup';
import { ProductEpisodeCard } from './cards/ProductEpisodeCard';
import { ProductExtrasCard } from './cards/ProductExtrasCard';
import { BaseCard } from './cards/BaseCard';
import { ProductDetails } from './ProductDetails';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface DetailsScreenAnimatedState extends ViewState {
}

@view('DetailsScreenAnimated')
export class DetailsScreenAnimatedView extends BaseExampleScreenView<DetailsScreenAnimatedState> {
  @state pageData: IProductData | undefined = undefined;
  @state selectedTabIndex?: number = undefined;

  @state sourceProgram!: IProgramInfo;
  @state seasonNumber = 0;

  @state tabs: ITabItem[] = [
    { title: 'Episodes', value: SelectedViewType.Episodes },
    { title: 'More Like This', value: SelectedViewType.MoreLikeThis },
    { title: 'Extras', value: SelectedViewType.Extras },
    { title: 'Details', value: SelectedViewType.Details },
  ];

  @state programSummaryCollapsed = false;
  @state isDetailsScrolled = false;
  @state programInfo: IProgramInfo = this.sourceProgram;


  private selectedViewType: SelectedViewType = SelectedViewType.None;

  private programSummaryInitialYOffset = 258;
  private contentGroupinitialYOffset = 969;
  private commonXOffset = 255;
  private hiddenDetailsHeight = 0;

  private collapsedLayoutConfig = {
    programSummaryYOffset: 111,
    contentGroupYOffsetWithTitleLabel: 453,
    contentGroupYOffsetWithTitleImage: 522,
  }

  private uncollapsedLayoutConfig = {
    programSummaryYOffset: this.programSummaryInitialYOffset,
    contentGroupYOffsetWithTitleLabel: this.contentGroupinitialYOffset,
    contentGroupYOffsetWithTitleImage: this.contentGroupinitialYOffset,
  }

  private animationDuration = 500;
  private extrasColumnNum = 4;


  protected override getViews(): ViewStruct<ViewState>[] {
    this.arrangeViews();
    return [
      Image({
        id: 'backgroundImage',
        imageUri: this.programInfo?.imageSet?.fhd,
        width: 1920,
        height: 1080,
      }),

      Image({
        id: 'backgroundImageMask',
        imageUri: 'pkg:/assets/images/sampleApps/detailsScreen/product-page-mask@res.png',
        width: 1920,
        height: 1080,
      }),

      ScrollView([
        ProgramSummary({
          id: 'programSummary',
          programInfo: this.programInfo,
          isInMyList: true,
          height: 500,
          collapsed: this.programSummaryCollapsed,
          opacity: this.isDetailsScrolled ? 0.3 : 1,
        })
          .isInitialFocus()
          .onFocus(() => this.programSummaryCollapsed = false)
          .nextFocusMap({
            down: 'tabBar',
          }),
      ])
        .id('programSummaryScrollView')
        .translation([this.commonXOffset, this.programSummaryInitialYOffset])
        .autoScroll(false),

      ScrollView([
        TabSelector({
          id: 'tabBar',
          tabs: this.tabs,
          buttonStyleKey: 'controls.Button.ProgramTabButton',
          selectedItemIndex: this.selectedTabIndex,
        })
          .onTabSelected((event) => this.selectedTabIndex = event.tabIndex)
          .canReceiveFocus(this.tabs.length > 0)
          .onFocus(() => this.programSummaryCollapsed = true)
          .nextFocusMap({
            up: 'programSummary',
            down: 'activeView',
          }),

        this.getActiveView()
          .id('activeView')
          .translation([0, 117])
          .nextFocusMap({
            up: 'tabBar',
          })
      ])
        .id('contentGroup')
        .translation([this.commonXOffset, this.contentGroupinitialYOffset])
        .autoScroll(false)
    ];
  }

  private arrangeViews() {
    const programSummaryScrollView = this.getSubView<ScrollViewView>('programSummaryScrollView');
    const contentGroup = this.getSubView<ScrollViewView>('contentGroup');
    const layoutConfig = this.programSummaryCollapsed
      ? this.isDetailsScrolled
        ? this.defineLayoutConfigForDetailsScrolled()
        : this.collapsedLayoutConfig
      : this.uncollapsedLayoutConfig;
    const isTitleImage = this.programInfo?.titleTreament;
    programSummaryScrollView?.animateToPosition([255, layoutConfig.programSummaryYOffset], this.animationDuration);
    contentGroup?.animateToPosition([255, isTitleImage ? layoutConfig.contentGroupYOffsetWithTitleImage : layoutConfig.contentGroupYOffsetWithTitleLabel], this.animationDuration);
  }

  private defineLayoutConfigForDetailsScrolled() {
    const collapsedLayoutConfig = this.collapsedLayoutConfig;
    const hiddenDetailsHeight = this.hiddenDetailsHeight;
    return {
      programSummaryYOffset: collapsedLayoutConfig.programSummaryYOffset - hiddenDetailsHeight,
      contentGroupYOffsetWithTitleLabel: collapsedLayoutConfig.contentGroupYOffsetWithTitleLabel - hiddenDetailsHeight,
      contentGroupYOffsetWithTitleImage: collapsedLayoutConfig.contentGroupYOffsetWithTitleImage - hiddenDetailsHeight,
    }
  }

  getActiveView(): ViewStruct<ViewState> {
    if (this.selectedTabIndex === undefined) {
      return Group([]);
    }

    this.selectedViewType = (this.tabs[this.selectedTabIndex].value as IProductContentItem)?.viewType || SelectedViewType.None;
    const tabData = this.tabs[this.selectedTabIndex].value as IProductContentItem;

    switch (this.selectedViewType) {
      case SelectedViewType.Episodes: {
        const seasonNames = this.getSeasonNames(tabData);
        const seasonData = this.getSeasonData(tabData, this.seasonNumber);
        const episodes = seasonData?.items?.[0]?.items;
        if (!episodes || episodes.length === 0) {
          return Group([]);
        }
        return HGroup([
          VGroup(
            seasonNames.map((item: IListItem) => {
              return Button({
                text: item.title,
                styleKey: 'controls.Button.ProgramTabButton',
              })
                .onClick(() => {
                  this.seasonNumber = this.getSeasonIndex(item);
                })
            })
          )
            .id('seasonsGroup')
            .itemSpacing(3)
            .width(288),

          Group([
            ScrollView([
              VGroup(
                episodes.map((item: IProductContentItem, index: number) => {
                  let title = item.title ?? '';
                  if (item.duration) {
                    title += ` (${item.duration})`;
                  }
                  return ProductEpisodeCard({
                    id: `season_${this.seasonNumber}_episode_${index}`,
                    title: title,
                    subTitleStyleKey: item.heading?.styleKey ?? '',
                    description: item.shortDescription,
                    backgroundUri: item.imageSet?.fhd,
                    styleKey: 'items.product.episode',
                    customData: { item, index, seasonNumber: this.seasonNumber },
                  })
                })
              )
                .id('episodeList')
                .itemSpacing(33)
            ])
              .id('episodeScrollView')
          ])
            .translation([299, 0])
            .clippingRect([0, 0, 1920, 1080])
        ])
          .id('episodesGroup' + '-season-' + this.seasonNumber)
      }

      case SelectedViewType.MoreLikeThis: {
        const moreLikeThis = tabData?.items[0]?.items;
        return Group([
          ScrollView([
            HGroup(
              moreLikeThis.map((item: IProductContentItem, index: number) => {
                return BaseCard({
                  backgroundUri: item.imageSet?.fhd,
                  styleKey: 'items.product.moreLikeThis',
                  customData: { item, index }
                })
              })
            )
              .id('moreLikeThisList')
              .itemSpacing(21)
          ]).id('moreLikeThisScrollView')
            .viewportWidth(1599)
            .verticalAlignment(ScrollVerticalAlignment.None)
            .horizontalAlignment(ScrollHorizontalAlignment.Floating)
        ])
          .id('moreLikeThisGroup')
      }

      case SelectedViewType.Extras: {
        const extras = tabData?.items[0]?.items;
        return Group([
          ScrollView([
            GridGroup(
              extras.map((item: IProductContentItem, index: number) => {
                return ProductExtrasCard({
                  title: item.title,
                  backgroundUri: item.imageSet?.fhd,
                  styleKey: 'items.product.extras',
                  customData: { item, index }
                })
              })
            )
              .id('extrasList')
              .columns(this.extrasColumnNum)
              .itemSpacing([21, 33])
          ])
            .id('extrasScrollView')
            .horizontalAlignment(ScrollHorizontalAlignment.None)
        ])
          .clippingRect([0, 0, 1920, 1080])
      }

      case SelectedViewType.Details: {
        return ProductDetails({
          id: 'details',
          pageData: (this.tabs[this.selectedTabIndex].value as IProductContentItem).items[0],
          onToggleScroll: this.onProductDetailsToggleScroll.bind(this),
        })
      }
    }
    return Group([]);
  }

  private getSeasonNames(tabData: IProductContentItem): IListItem[] {
    return tabData.items[0].items[0].items.map((item: IProductContentItem) => {
      return {
        title: item.data?.title ?? '',
      }
    }) as IListItem[];
  }

  private getSeasonData(tabData: IProductContentItem, seasonNumber: number): IProductContentItem {
    return tabData.items[0].items[0].items[seasonNumber] ?? {} as unknown as IProductContentItem;
  }

  private getSeasonIndex(item: IListItem): number {
    const index = ((this.tabs[this.selectedTabIndex ?? 0] as IProductContentItem).items[0].items[0].items as IProductContentItem[]).findIndex((season: IProductContentItem) => season.data.title === item.title);
    return index;
  }

  getTabsFromPageData(pageData: IProductData): ITabItem[] {
    const items = pageData?.content?.[1]?.items as IProductContentItem[]; //|| this.tabs;
    if (!items || items.length === 0) {
      return [];
    }
    return items.map((item: IProductContentItem) => {
      return {
        title: this.translate(item.data?.title ?? ''),
        value: item
      }
    });
  }

  private onProductDetailsToggleScroll(isDetailsScrolled: boolean, hiddenHeight: number) {
    this.isDetailsScrolled = isDetailsScrolled;
    this.hiddenDetailsHeight = hiddenHeight;
  }

  override onMount(parent: IHosannaView<ViewState> | BaseApp, childIndex?: number): void {
    super.onMount(parent, childIndex);
    this.loadData();
  }

  private loadData(): void {
    setTimeout(() => {
      const pageData: IProductData = JSON.parse(ReadAsciiFile('pkg:/assets/meta/mock-data/detailsScreenData.json'));
      this.tabs = this.getTabsFromPageData(pageData)
      if (this.selectedTabIndex === undefined && this.tabs.length > 0) {
        this.selectedTabIndex = 0;
      }
      const programInfo = pageData?.content?.[0]?.data;
      if (programInfo) {
        this.programInfo = programInfo as unknown as IProgramInfo;
      }
      this.pageData = pageData;
      console.info('DetailsScreen data loaded:', this.pageData !== undefined);
    }, 1500);
  }
}
