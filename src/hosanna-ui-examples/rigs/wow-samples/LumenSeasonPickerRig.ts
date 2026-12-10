// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenSeasonPickerRigViewStruct, LumenSeasonPickerRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenSeasonPickerRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenSeasonPickerRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenSeasonPickerRig-generated-struct';

export { LumenSeasonPickerRigViewStruct, LumenSeasonPickerRig };

import { CollectionView } from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import {
  ICollectionViewDataSourceRow,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseLumenScreenView } from './BaseLumenScreen';
import { loadLumenWowContent, LumenWowStory } from './LumenWowContent';


interface LumenSeasonDefinition {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  accentColor: string;
  storyIds: string[];
}

interface LumenSeasonPickerItem {
  id: string;
  tabId: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  episodeCount: string;
  accentColor: string;
}

interface LumenSeasonEpisodeItem extends LumenWowStory {
  imageUrl: string;
  episodeLabel: string;
  seasonLabel: string;
}

const SEASONS: LumenSeasonDefinition[] = [
  {
    id: 'lumen-season-origin',
    indexLabel: '01',
    title: 'ORIGINS',
    subtitle: 'THE SIGNAL',
    accentColor: '#4DE6E8',
    storyIds: [
      'aurora-coast',
      'glacial-cave',
      'ocean-luminescence',
      'forest-whispers',
    ],
  },
  {
    id: 'lumen-season-crossing',
    indexLabel: '02',
    title: 'THE CROSSING',
    subtitle: 'BEYOND THE HORIZON',
    accentColor: '#FFB24A',
    storyIds: [
      'desert-observatory',
      'storm-canyon',
      'volcanic-night',
      'urban-reflections',
    ],
  },
  {
    id: 'lumen-season-worlds',
    indexLabel: '03',
    title: 'SECRET WORLDS',
    subtitle: 'THE IMPOSSIBLE ARCHIVE',
    accentColor: '#67F2DD',
    storyIds: [
      'glass-garden',
      'cloud-monastery',
      'coral-cathedral',
      'ember-archive',
    ],
  },
  {
    id: 'lumen-season-afterlight',
    indexLabel: '04',
    title: 'AFTERLIGHT',
    subtitle: 'STORIES AFTER DARK',
    accentColor: '#9B7CFF',
    storyIds: [
      'silver-forest',
      'urban-reflections',
      'storm-canyon',
      'aurora-coast',
    ],
  },
];

const SEASON_TAB_GROUP = 'lumenSeasonPicker';

@view('LumenSeasonPickerRig')
export class LumenSeasonPickerRigView extends BaseLumenScreenView<LumenSeasonPickerRigState> {
  @state private dataSource = new CollectionViewDataSource([]);

  protected readonly bundleName = 'lumen-season-picker';

  

  protected override onBundleLoaded(): void {
    
    this.dataSource.replaceAllRows(buildLumenSeasonPickerRows());
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    
    return [
      Group([
        Rectangle({
          color: '#07131F',
          width: 1920,
          height: 1080,
        }),
        Label({
          text: 'LUMEN  /  ORIGINAL SERIES',
          color: '#83F2F0',
          width: 620,
          height: 30,
          fontKey: '~theme.fonts.text-bold-16',
          translation: [96, 58],
        }),
        Label({
          text: 'SEASONS OF LIGHT',
          color: '#F3F5F7',
          width: 1120,
          height: 94,
          fontKey: '~theme.fonts.wow-heading-72',
          translation: [92, 106],
        }),
        Label({
          text: 'Four chapters. Sixteen journeys beyond the edge of the visible world.',
          color: '#B9C6D1',
          width: 1040,
          height: 42,
          fontKey: '~theme.fonts.text-regular-24',
          translation: [98, 214],
        }),
        Label({
          text: 'UP/DOWN: CHOOSE A SEASON     RIGHT: EXPLORE EPISODES',
          color: '#FFFFFF8A',
          width: 720,
          height: 28,
          fontKey: '~theme.fonts.text-bold-14',
          translation: [100, 278],
        }),
        Label({
          text: '16 FILMS  /  4K HDR',
          color: '#FFFFFFA3',
          width: 420,
          height: 30,
          fontKey: '~theme.fonts.text-bold-16',
          translation: [1470, 70],
        }),
        CollectionView({
          id: 'lumenSeasonPickerCollection',
          dataSource: this.dataSource,
          rowSpacing: 0,
          viewportHeight: 750,
          verticalFocusAnimationType: VerticalFocusAnimationType.Floating,
          floatingFocusAreaHeight: 750,
          baseAnimationDuration: 240,
          fastScrollDuration: 120,
          clippingRect: [0, 0, 1920, 750],
        })
          .translation([0, 330])
          .isInitialFocus(),
      ]),
    ];
  }

  
}

export function buildLumenSeasonPickerRows(): ICollectionViewDataSourceRow[] {
  const stories = loadLumenWowContent().stories;
  const selectorItems: LumenSeasonPickerItem[] = [];
  const rows: ICollectionViewDataSourceRow[] = [];

  for (const season of SEASONS) {
    selectorItems.push({
      id: `${season.id}-selector`,
      tabId: season.id,
      indexLabel: season.indexLabel,
      title: season.title,
      subtitle: season.subtitle,
      episodeCount: `${season.storyIds.length} EPISODES`,
      accentColor: season.accentColor,
    });
  }

  rows.push({
    id: 'lumen-season-selector',
    settingsKey: 'rows.wow.seasonPicker.selector',
    data: {
      label: 'SEASONS',
      accentColor: '#4DE6E8',
    },
    items: selectorItems,
    selectTriggers: [`ds://selectTabItem:${SEASON_TAB_GROUP}`],
    focusTriggers: [`ds://selectTabItem:${SEASON_TAB_GROUP}`],
    rightKeyTriggers: ['cv://focusRow:next'],
  });

  for (const season of SEASONS) {
    const episodes: LumenSeasonEpisodeItem[] = [];
    for (let storyIndex = 0; storyIndex < season.storyIds.length; storyIndex++) {
      const story = findLumenStory(stories, season.storyIds[storyIndex]);
      if (!story) {
        continue;
      }
      const episodeNumber = storyIndex + 1;
      episodes.push({
        ...story,
        id: `${season.id}-episode-${episodeNumber}`,
        imageUrl: story.landscapeUrl,
        accentColor: season.accentColor,
        episodeLabel: `EPISODE 0${episodeNumber}`,
        seasonLabel: `SEASON ${season.indexLabel}`,
      });
    }
    rows.push({
      id: season.id,
      settingsKey: 'rows.wow.seasonPicker.episodes',
      data: {
        label: `${season.title}  /  ${season.subtitle}`,
        accentColor: season.accentColor,
      },
      items: episodes,
      leftKeyTriggers: ['cv://focusRow:previous'],
    });
  }

  return rows;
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
