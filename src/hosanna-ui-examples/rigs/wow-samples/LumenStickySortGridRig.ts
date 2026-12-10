// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenStickySortGridRigViewStruct, LumenStickySortGridRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenStickySortGridRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenStickySortGridRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenStickySortGridRig-generated-struct';

export { LumenStickySortGridRigViewStruct, LumenStickySortGridRig };

import { CollectionView } from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import {
  ICollectionViewDataSourceRow,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseLumenScreenView } from './BaseLumenScreen';
import {
  addLumenHorizontalItemCopies,
  loadLumenWowContent,
  LumenWowContentConfig,
  LumenWowStory,
} from './LumenWowContent';


export type LumenLibrarySortKey =
  | 'curated'
  | 'newest'
  | 'title'
  | 'runtime';

export interface LumenLibraryItem extends LumenWowStory {
  imageUrl: string;
  year: number;
  yearLabel: string;
  runtimeMinutes: number;
  runtimeLabel: string;
  category: string;
  curatedRank: number;
}

interface LumenLibraryDefinition {
  storyId: string;
  year: number;
  runtimeMinutes: number;
  category: string;
}

interface LumenSortItem {
  id: string;
  tabId: string;
  title: string;
  eyebrow: string;
  accentColor: string;
}

interface LumenLibraryHeroItem extends LumenWowStory {
  imageUrl: string;
  resultCount: string;
}

interface LumenLibraryCtaItem extends LumenWowStory {
  imageUrl: string;
  actionLabel: string;
}

interface LumenLibraryFeaturedItem extends LumenWowStory {
  imageUrl: string;
}

const LIBRARY_TAB_GROUP = 'lumenLibrarySort';

const LUMEN_LIBRARY_FEATURED_STORY_IDS = [
  'glass-garden',
  'cloud-monastery',
  'coral-cathedral',
  'ember-archive',
  'silver-forest',
];

const LIBRARY_DEFINITIONS: LumenLibraryDefinition[] = [
  { storyId: 'ocean-luminescence', year: 2025, runtimeMinutes: 44, category: 'OCEAN' },
  { storyId: 'glass-garden', year: 2026, runtimeMinutes: 54, category: 'WORLDS' },
  { storyId: 'storm-canyon', year: 2022, runtimeMinutes: 49, category: 'WEATHER' },
  { storyId: 'silver-forest', year: 2023, runtimeMinutes: 35, category: 'DREAMSCAPE' },
  { storyId: 'aurora-coast', year: 2026, runtimeMinutes: 48, category: 'NATURE' },
  { storyId: 'ember-archive', year: 2022, runtimeMinutes: 46, category: 'DISCOVERY' },
  { storyId: 'forest-whispers', year: 2024, runtimeMinutes: 58, category: 'MINDFULNESS' },
  { storyId: 'desert-observatory', year: 2023, runtimeMinutes: 52, category: 'COSMOS' },
  { storyId: 'coral-cathedral', year: 2024, runtimeMinutes: 39, category: 'OCEAN' },
  { storyId: 'urban-reflections', year: 2021, runtimeMinutes: 33, category: 'CITY' },
  { storyId: 'glacial-cave', year: 2021, runtimeMinutes: 36, category: 'EXPEDITION' },
  { storyId: 'cloud-monastery', year: 2025, runtimeMinutes: 61, category: 'ARCHITECTURE' },
  { storyId: 'volcanic-night', year: 2020, runtimeMinutes: 41, category: 'EARTH' },
  { storyId: 'sintel-whiteout', year: 2019, runtimeMinutes: 12, category: 'OPEN MOVIE' },
  { storyId: 'sintel-ember-city', year: 2019, runtimeMinutes: 14, category: 'OPEN MOVIE' },
  { storyId: 'sintel-dragonflight', year: 2019, runtimeMinutes: 15, category: 'OPEN MOVIE' },
];

const SORTS: { key: LumenLibrarySortKey; title: string; eyebrow: string }[] = [
  { key: 'curated', title: 'CURATED', eyebrow: 'LUMEN ORDER' },
  { key: 'newest', title: 'NEWEST', eyebrow: 'YEAR DESC' },
  { key: 'title', title: 'A-Z', eyebrow: 'TITLE ASC' },
  { key: 'runtime', title: 'RUNTIME', eyebrow: 'SHORTEST FIRST' },
];

@view('LumenStickySortGridRig')
export class LumenStickySortGridRigView extends BaseLumenScreenView<LumenStickySortGridRigState> {
  @state private dataSource = new CollectionViewDataSource([]);

  protected readonly bundleName = 'lumen-sticky-sort-grid';

  

  protected override onBundleLoaded(): void {
    
    this.dataSource.replaceAllRows(buildLumenLibraryRows());
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    
    return [
      Group([
        Rectangle({
          color: '#03070C',
          width: 1920,
          height: 1080,
        }),
        Rectangle({
          color: '#102033',
          width: 720,
          height: 1080,
          opacity: 0.14,
        }),
        CollectionView({
          id: 'lumenStickySortCollection',
          dataSource: this.dataSource,
          rowSpacing: 0,
          viewportHeight: 1080,
          verticalFocusAnimationType: VerticalFocusAnimationType.Fixed,
          baseAnimationDuration: 460,
          fastScrollDuration: 220,
          clippingRect: [0, 0, 1920, 1080],
        }).isInitialFocus(),
      ]),
    ];
  }

  
}

export function buildLumenLibraryRows(
  config: LumenWowContentConfig = loadLumenWowContent()
): ICollectionViewDataSourceRow[] {
  const libraryItems = buildLumenLibraryItems(config.stories);
  const sortItems: LumenSortItem[] = [];
  const rows: ICollectionViewDataSourceRow[] = [];
  const heroStory = findLumenStory(config.stories, 'ocean-luminescence');
  const heroItems: LumenLibraryHeroItem[] = [];
  if (heroStory) {
    heroItems.push({
      ...heroStory,
      id: 'lumen-library-hero-card',
      imageUrl: heroStory.backdropUrl,
      resultCount: `${libraryItems.length} FILMS`,
    });
  }

  rows.push({
    id: 'lumen-library-hero',
    settingsKey: 'rows.wow.stickyLibrary.hero',
    data: {
      label: 'THE LUMEN ARCHIVE',
      accentColor: '#4DE6E8',
    },
    items: addLumenHorizontalItemCopies(heroItems),
  });

  for (const sort of SORTS) {
    sortItems.push({
      id: `lumen-sort-${sort.key}`,
      tabId: `lumen-library-${sort.key}`,
      title: sort.title,
      eyebrow: sort.eyebrow,
      accentColor: '#4DE6E8',
    });
  }

  rows.push({
    id: 'lumen-library-sorter',
    settingsKey: 'rows.wow.stickyLibrary.sorter',
    data: {
      label: `${libraryItems.length} FILMS  /  SORT BY`,
      accentColor: '#4DE6E8',
    },
    items: addLumenHorizontalItemCopies(sortItems),
    selectTriggers: [`ds://selectTabItem:${LIBRARY_TAB_GROUP}`],
    focusTriggers: [`ds://selectTabItem:${LIBRARY_TAB_GROUP}`],
  });

  for (const sort of SORTS) {
    rows.push({
      id: `lumen-library-${sort.key}`,
      settingsKey: 'rows.wow.stickyLibrary.results',
      data: {
        label: `THE LUMEN ARCHIVE  /  ${sort.title}`,
        accentColor: '#4DE6E8',
      },
      items: sortLumenLibraryItems(libraryItems, sort.key),
    });
  }

  const ctaStory = findLumenStory(config.stories, 'cloud-monastery');
  if (ctaStory) {
    const ctaItems: LumenLibraryCtaItem[] = [{
      ...ctaStory,
      id: 'lumen-library-worlds-cta-card',
      eyebrow: 'LUMEN WORLDS  /  IMMERSIVE COLLECTION',
      title: "DON'T JUST WATCH. ENTER.",
      metadata: 'FIVE CINEMATIC WORLDS  /  4K  /  LUMEN ORIGINAL',
      description: 'Lose the room. Keep the wonder. Step inside places built for stillness, scale and the biggest screen in the house.',
      accentColor: '#4DE6E8',
      imageUrl: ctaStory.backdropUrl,
      actionLabel: 'EXPLORE LUMEN WORLDS',
    }];
    rows.push({
      id: 'lumen-library-worlds-cta',
      settingsKey: 'rows.wow.stickyLibrary.cta',
      data: {
        label: 'LUMEN WORLDS',
        accentColor: '#4DE6E8',
      },
      items: ctaItems,
    });
  }

  const featuredItems: LumenLibraryFeaturedItem[] = [];
  for (const storyId of LUMEN_LIBRARY_FEATURED_STORY_IDS) {
    const story = findLumenStory(config.stories, storyId);
    if (!story) {
      continue;
    }
    featuredItems.push({
      ...story,
      id: `lumen-library-featured-${story.id}`,
      eyebrow: 'LUMEN FEATURED WORLD',
      imageUrl: story.wideUrl,
    });
  }
  if (featuredItems.length > 0) {
    rows.push({
      id: 'lumen-library-featured-worlds',
      settingsKey: 'rows.wow.stickyLibrary.featured',
      data: {
        label: 'FEATURED WORLDS  /  SELECTED BY LUMEN',
        accentColor: '#4DE6E8',
      },
      items: featuredItems,
    });
  }

  return rows;
}

export function buildLumenLibraryItems(
  stories: LumenWowStory[]
): LumenLibraryItem[] {
  const items: LumenLibraryItem[] = [];
  for (let definitionIndex = 0; definitionIndex < LIBRARY_DEFINITIONS.length; definitionIndex++) {
    const definition = LIBRARY_DEFINITIONS[definitionIndex];
    const story = findLumenStory(stories, definition.storyId);
    if (!story) {
      continue;
    }
    items.push({
      ...story,
      id: `lumen-library-item-${story.id}`,
      imageUrl: story.landscapeUrl,
      year: definition.year,
      yearLabel: `${definition.year}`,
      runtimeMinutes: definition.runtimeMinutes,
      runtimeLabel: `${definition.runtimeMinutes} MIN`,
      category: definition.category,
      curatedRank: definitionIndex,
    });
  }
  return items;
}

export function sortLumenLibraryItems(
  items: LumenLibraryItem[],
  sortKey: LumenLibrarySortKey
): LumenLibraryItem[] {
  const sorted = items.slice();
  sorted.sort((left, right) => {
    switch (sortKey) {
      case 'newest':
        return right.year - left.year || left.curatedRank - right.curatedRank;
      case 'title':
        if (left.title < right.title) {
          return -1;
        }
        if (left.title > right.title) {
          return 1;
        }
        return 0;
      case 'runtime':
        return left.runtimeMinutes - right.runtimeMinutes || left.curatedRank - right.curatedRank;
      case 'curated':
      default:
        return left.curatedRank - right.curatedRank;
    }
  });

  return sorted;
}

function findLumenStory(
  stories: LumenWowStory[],
  storyId: string
): LumenWowStory | undefined {
  for (const story of stories) {
    if (story.id === storyId) {
      return story;
    }
  }
  return undefined;
}
