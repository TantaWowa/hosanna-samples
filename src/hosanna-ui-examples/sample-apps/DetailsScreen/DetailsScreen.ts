// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { DetailsScreenViewStruct, DetailsScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/DetailsScreen-generated-struct';

export { DetailsScreenViewStruct, DetailsScreen };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { getUniqueViewId, IHosannaView, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { IListItem, IProductContentItem, IProductData, IProgramInfo, SelectedViewType } from './details-screen-api';
import { ScrollHorizontalAlignment, ScrollVerticalAlignment, ScrollView } from '@hs-src/hosanna-ui/views/controls/ScrollView';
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
export interface DetailsScreenState extends ViewState {
}

@view('DetailsScreen')
export class DetailsScreenView extends BaseExampleScreenView<DetailsScreenState> {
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

  @state isDetailsScrolled = false;
  @state programInfo: IProgramInfo = this.sourceProgram;


  private selectedViewType: SelectedViewType = SelectedViewType.None;

  private programSummaryInitialYOffset = 90;
  private contentGroupinitialYOffset = 630;
  private commonXOffset = 120;
  private extrasColumnNum = 4;


  protected override getViews(): ViewStruct<ViewState>[] {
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

      ProgramSummary({
        id: 'programSummary',
        programInfo: this.programInfo,
        isInMyList: true,
        height: 500,
        opacity: this.isDetailsScrolled ? 0.3 : 1,
        onPlayPress: () => {
          // Monotonic global id — per-screen counters collide across stacked instances (duplicate id → blank nav).
          this.present(DetailsScreen({ id: `detailsHibernate-${getUniqueViewId()}` }));
        },
      })
        .isInitialFocus()
        .translation([this.commonXOffset, this.programSummaryInitialYOffset])
        .nextFocusMap({
          down: 'tabBar',
        }),

      Group([
        TabSelector({
          id: 'tabBar',
          tabs: this.tabs,
          buttonStyleKey: 'controls.Button.ProgramTabButton',
          selectedItemIndex: this.selectedTabIndex,
        })
          .onTabSelected((event) => this.selectedTabIndex = event.tabIndex)
          .canReceiveFocus(this.tabs.length > 0)
          // .onFocus(() => this.programSummaryCollapsed = true)
          .nextFocusMap({
            up: 'programSummary',
            down: 'activeView',
          }),

        this.getActiveView()
          .id('activeView')
          .translation([0, 102])
          .nextFocusMap({
            up: 'tabBar',
          })
      ])
        .id('contentGroup')
        .translation([this.commonXOffset, this.contentGroupinitialYOffset])
    ];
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
            seasonNames.map((item: IListItem, index: number) => {
              return Button({
                text: item.title,
                styleKey: 'controls.Button.ProgramTabButton',
                audioGuideItem: `${item.title}, Item ${index + 1} of ${seasonNames.length}`,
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
                    audioGuideItem: `${item.title}, Item ${index + 1} of ${episodes.length}`,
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
    console.debug('items', items);
    return items.map((item: IProductContentItem) => {
      return {
        title: this.translate(item.data?.title ?? ''),
        value: item
      }
    });
  }

  private onProductDetailsToggleScroll(isDetailsScrolled: boolean, hiddenHeight: number) {
    this.isDetailsScrolled = isDetailsScrolled;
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