// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { SearchScreenViewStruct, SearchScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/search/SearchScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { SearchScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/search/SearchScreen-generated-struct';
export { SearchScreenViewStruct, SearchScreen };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { FocusChildChangeEvent, ViewDataEvent, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { JsonData } from '@hs-src/hosanna-ui/async/AsyncApi';
import { HsCancellationToken } from '@hs-src/hosanna-bridge-core/api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ScrollHorizontalAlignment, ScrollVerticalAlignment, ScrollView } from '@hs-src/hosanna-ui/views/controls/ScrollView';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { SearchResultCard } from './SearchResultCard';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { SmallKeyboard } from './SmallKeyboard';
import { Repeater } from '@hs-src/hosanna-ui/views/groups/Repeater';
import { Direction } from '@hs-src/hosanna-ui/hosanna-api';
import { RepeaterView } from '@hs-src/hosanna-ui/views/groups/Repeater';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';


export interface ISearchResults {
  id: string;
  settingsKey: string;
  data: Record<string, JsonData>;
  items: ISearchTab[];
}

export interface ISearchTab {
  id: string;
  styleKey: string;
  data: {
    label: string;
  };
  items: ISearchContentItem[];
}

export interface ISearchContentItem {
  contentId: string;
  imageUrl?: string;
  label: string;
  shortDescription: string;
  program?: string; // Only present for episodes
}

export enum ViewDataState {
  None = 'none',
  Loading = 'loading',
  Loaded = 'loaded',
  Error = 'error',
  LoadingMore = 'loadingMore',
  Empty = 'empty',
  NotAuthenticated = 'notAuthenticated',
  Initialized = 'initialized',
}

@view('SearchScreen')
export class SearchScreenView extends BaseExampleScreenView<SearchScreenState> {
  // @state suggestedItems: IIdentifiable[] = [];
  @state results?: ISearchResults;
  @state activeTabIndex = 0;
  @state dataState: ViewDataState = ViewDataState.None;

  private debounce?: ReturnType<typeof setTimeout>;
  private lastSearchText = '';
  private searchCancellationToken: HsCancellationToken = new HsCancellationToken();

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Image({
        id: 'backgroundImage',
        width: 1920,
        height: 1080
      }),

      VGroup([
        SmallKeyboard()
          .isInitialFocus()
          .onTextChange((event) => this.onSearchTextChange(event))
      ])
        .id('searchGroup')
        .translation([255, 111])
        .nextFocusMap({
          right: 'mainSubview',
        }),

      this.getMainSubview()
        .id('mainSubview')
        .nextFocusMap({
          left: 'searchGroup',
        }),
    ];
  }

  onSearchTextChange(event: ViewDataEvent<string>): void {
    this.lastSearchText = event.data!;
    console.info('started typing, searching for text', this.lastSearchText)
    clearTimeout(this.debounce);
    this.searchCancellationToken.cancel(true);
    this.debounce = setTimeout(() => {
      if (this.lastSearchText === '') {
        this.dataState = ViewDataState.Initialized;
        return;
      }
      this.dataState = ViewDataState.Loading;
      const mockResult = this.getMockSearchResult(this.lastSearchText);
      if (!this.searchCancellationToken.isCancellationRequested()) {
        this.onSearchComplete(mockResult);
      }
    }, 2500);
  }
  getMockSearchResult(lastSearchText: string): ISearchResults {
    const randomCount = Math.floor(Math.random() * 40) + 15; // 3 to 20 items
    const generateItem = (i: number) => ({
      contentId: `item-${i}`,
      imageUrl: `https://via.assets.so/movie.png?id=${i}&q=95&w=360&h=360`,
      label: `Search Result ${i}`,
      shortDescription: `This is a short description for search result ${i}.`,
      program: `Program ${i}`
    });


    //This transpiles badly
    const tab1Items = [];
    for (let i = 1; i <= Math.floor(randomCount / 2); i++) {
      tab1Items.push(generateItem(i));
    }
    const tab2Items = [];
    for (let i = Math.floor(randomCount / 2) + 1; i <= randomCount; i++) {
      tab2Items.push(generateItem(i));
    }
    // const tab1Items = Array.from({ length: Math.floor(randomCount / 2) }, (_, i) => generateItem(i + 1));
    // const tab2Items = Array.from({ length: randomCount }, (_, i) => generateItem(tab1Items.length + i + 1));

    return {
      id: 'search-results',
      settingsKey: 'rows.regular',
      data: {},
      items: [
        {
          id: 'tab-1',
          styleKey: 'cells.regular',
          data: { label: 'Movies' },
          items: tab1Items
        },
        {
          id: 'tab-2',
          styleKey: 'cells.regular',
          data: { label: 'Shows' },
          items: tab2Items
        }
      ]
    };
  }


  onSearchComplete(results: ISearchResults): void {
    this.results = results;
    this.dataState = ViewDataState.Loaded;
  }

  private getMainSubview(): ViewStruct<ViewState> {
    switch (this.dataState) {
      case ViewDataState.Loading:
        return Group([])
          .id('loadingGroup');

      case ViewDataState.Initialized:
        return Group([
        ])
          .id('initGroup')
          .clippingRect([0, 0, 1920, 1080])
          .translation([735, 225]);

      case ViewDataState.Loaded:
        return VGroup([
          HGroup(
            this.results?.items
              ? this.results.items.map((item: ISearchTab, index: number) => {
                return Button({
                  text: `${item.data.label},  ${item.items.length} results`,
                  id: `tab-${index}`,
                })
                  .onClick(() => this.activeTabIndex = index)
              })
              : []
          )
            .id('tabGroup')
            .isInitialFocus()
            .height(66),
          Spacer({ height: 80 }),
          this.getResultsView(this.results!.items[this.activeTabIndex]),
        ])
          .id('loadedGroup')
          .translation([735, 111])

      default:
        return Group([])
          .id('defaultGroup');
    }
  }

  getResultsView(selectedTab: ISearchTab): ViewStruct<ViewState> {

    return Group([
      ScrollView([
        Repeater({
          id: `rowRepeater-${selectedTab.id}`,
          items: selectedTab.items || [],
          direction: Direction.Vertical,
          itemSpacing: 20,
          minNumberItemsBefore: 5,
          minNumberItemsAfter: 1,
          visibleSizeInDirection: 800,
          constantViewSize: [700, 300],
          showBuffers: false
        })
          .getView((item: JsonData, index: number) =>
            SearchResultCard({
              id: `searchResultCard-${selectedTab.id}-${index}`,
              title: item.label,
              subTitle: item.program,
              description: item.shortDescription,
              width: 700,
              height: 300,
              imageWidth: 300,
              imageUri: item.imageUrl,
              customData: { item, index }
            })
        )
          .onFocusedChildChange((event: FocusChildChangeEvent) => {
            const view = event.focusTarget;
            const repeater = this.getSubView<RepeaterView>(`rowRepeater-${selectedTab.id}`, true);
            repeater?.updateLayout([view.calculatedX, view.calculatedY]);
          })
      ])
        // .scale([0.3, 0.3])
        .id('resultsScrollView')
        .horizontalAlignment(ScrollHorizontalAlignment.Left)
        .verticalAlignment(ScrollVerticalAlignment.Top)
        .viewportWidth(1240)
        .viewportHeight(800)
        .animationDuration(100)
    ]).clippingRect([0, 0, 1240, 800])
  }

}