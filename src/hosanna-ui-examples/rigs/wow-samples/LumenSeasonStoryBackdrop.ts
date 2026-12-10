// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenSeasonStoryBackdropViewStruct, LumenSeasonStoryBackdrop } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenSeasonStoryBackdrop-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenSeasonStoryBackdropState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenSeasonStoryBackdrop-generated-struct';

export { LumenSeasonStoryBackdropViewStruct, LumenSeasonStoryBackdrop };

import { SGImageLoadDisplayMode } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group, GroupView } from '@hs-src/hosanna-ui/views/groups/Group';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image, ImageView } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label, LabelView } from '@hs-src/hosanna-ui/views/primitives/Label';
import {
  Rectangle,
  RectangleView,
} from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { LumenWowItem } from './LumenWowContent';

const BACKDROP_URI =
  'cachefs:/hosanna-assets/lumen-wow/images/lumen-season-story/aurora-plain.png';
const SKIFF_URI =
  'cachefs:/hosanna-assets/lumen-wow/images/lumen-season-story/lantern-skiff-trim.png';
const CITY_URI =
  'cachefs:/hosanna-assets/lumen-wow/images/lumen-season-story/observatory-city-trim.png';
const NAVIGATOR_URI =
  'cachefs:/hosanna-assets/lumen-wow/images/lumen-season-story/sky-navigator.png';

export interface LumenSeasonStoryChapter {
  label: string;
  title: string;
  description: string;
  accentColor: string;
}

export const LUMEN_SEASON_STORY_CHAPTERS: LumenSeasonStoryChapter[] = [
  {
    label: 'SEASON 01 / THE SIGNAL',
    title: 'A light in the quiet',
    description: 'The cartographer receives a signal from beyond the ice plain.',
    accentColor: '#83F2F0',
  },
  {
    label: 'SEASON 02 / THE CROSSING',
    title: 'Follow the lantern',
    description: 'A tiny skiff answers the call and crosses beneath the aurora.',
    accentColor: '#FFC56D',
  },
  {
    label: 'SEASON 03 / THE HIGH CITY',
    title: 'A world lifts into view',
    description: 'The observatory city arrives, carrying its hidden maps overhead.',
    accentColor: '#FFE3A5',
  },
  {
    label: 'SEASON 04 / THE WEATHER',
    title: 'Hold the course',
    description: 'A violet front rolls through; the journey bends but does not stop.',
    accentColor: '#B69CFF',
  },
  {
    label: 'SEASON 05 / FIRST LIGHT',
    title: 'The way home',
    description: 'Night opens into dawn, and the story finds the horizon it was seeking.',
    accentColor: '#FFD98A',
  },
];

/**
 * A manual, scrubbable story layer. Every value is derived from the list's
 * normalized row focus progress, so there is no secondary animation timeline
 * to keep in sync with CollectionView.
 */
@view('LumenSeasonStoryBackdrop')
export class LumenSeasonStoryBackdropView extends BaseView<LumenSeasonStoryBackdropState> {
  @state initialProgress = 0;
  @state initialEpisodeTitle = '';
  @state initialEpisodeMetadata = '';
  @state initialEpisodeDescription = '';

  private progress = -1;

  protected override getViews(): ViewStruct<ViewState>[] {
    const screenWidth = this.width || 1920;
    const screenHeight = this.height || 1080;
    const compact = screenWidth < 1200;
    const shortCompact = compact && screenHeight < 700;
    const copyWidth = compact ? screenWidth - 40 : 740;
    return [
      Group([
        Image({
          id: 'seasonStorySky',
          imageUri: BACKDROP_URI,
          width: screenWidth,
          height: screenHeight,
          loadDisplayMode: compact
            ? SGImageLoadDisplayMode.ScaleToZoom
            : SGImageLoadDisplayMode.ScaleToFill,
          loadSync: true,
        }),
        Rectangle({
          id: 'seasonStoryNightVeil',
          color: '#020712',
          width: screenWidth,
          height: screenHeight,
          opacity: 0.12,
        }),
        Rectangle({
          id: 'seasonStoryStorm',
          color: '#3D176F',
          width: screenWidth,
          height: screenHeight,
          opacity: 0,
        }),
        Rectangle({
          id: 'seasonStoryDawn',
          color: '#FFB454',
          width: screenWidth,
          height: screenHeight,
          opacity: 0,
        }),
        Image({
          id: 'seasonStoryOverlay',
          imageUri:
            'cachefs:/hosanna-assets/lumen-wow/images/masks/product-page-mask-fhd.png',
          width: screenWidth,
          height: screenHeight,
          loadSync: true,
        }),
        Image({
          id: 'seasonStoryCity',
          imageUri: CITY_URI,
          width: compact ? 220 : 740,
          height: compact ? 124 : 416,
          loadDisplayMode: SGImageLoadDisplayMode.ScaleToFit,
          loadSync: true,
          opacity: 0,
          translation: compact
            ? [screenWidth - 170, 92]
            : [1260, 130],
        }),
        Image({
          id: 'seasonStorySkiff',
          imageUri: SKIFF_URI,
          width: compact ? 260 : 780,
          height: compact ? 146 : 439,
          loadDisplayMode: SGImageLoadDisplayMode.ScaleToFit,
          loadSync: true,
          opacity: 0,
          translation: compact
            ? [screenWidth + 30, Math.round(screenHeight * 0.43)]
            : [1940, 470],
        }),
        Image({
          id: 'seasonStoryNavigator',
          imageUri: NAVIGATOR_URI,
          width: compact ? 430 : 1450,
          height: compact ? 300 : 920,
          loadDisplayMode: SGImageLoadDisplayMode.ScaleToFit,
          loadSync: true,
          opacity: 0,
          translation: compact
            ? [screenWidth + 50, screenHeight + 80]
            : [2160, 1180],
        }),
        Group([
          ...(compact
            ? [
              Rectangle({
                id: 'seasonStoryDetailsWash',
                color: '#020712',
                width: screenWidth,
                height: shortCompact ? 370 : 410,
                opacity: 0.62,
                translation: [-20, -14],
              }),
            ]
            : []),
          Rectangle({
            id: 'seasonStoryAccent',
            color: LUMEN_SEASON_STORY_CHAPTERS[0].accentColor,
            width: compact ? 5 : 7,
            height: compact ? 52 : 78,
            translation: [0, compact ? 2 : 4],
          }),
          Label({
            text: 'LUMEN / THE LANTERN CARTOGRAPHER',
            color: '#FFFFFFB8',
            width: compact ? copyWidth - 24 : 700,
            height: compact ? 22 : 34,
            fontKey: compact
              ? '~theme.fonts.text-bold-12'
              : '~theme.fonts.text-bold-18',
            translation: [compact ? 22 : 32, 0],
          }),
          Label({
            id: 'seasonStoryLabel',
            text: LUMEN_SEASON_STORY_CHAPTERS[0].label,
            color: LUMEN_SEASON_STORY_CHAPTERS[0].accentColor,
            width: compact ? copyWidth - 24 : 700,
            height: compact ? 24 : 40,
            fontKey: compact
              ? '~theme.fonts.text-bold-14'
              : '~theme.fonts.text-bold-24',
            translation: [compact ? 22 : 32, compact ? 26 : 42],
          }),
          Label({
            id: 'seasonStoryTitle',
            text: LUMEN_SEASON_STORY_CHAPTERS[0].title,
            color: '#F8FBFF',
            width: copyWidth,
            height: compact ? (shortCompact ? 84 : 76) : 156,
            fontKey: compact
              ? shortCompact
                ? '~theme.fonts.heading-28'
                : '~theme.fonts.heading-32'
              : '~theme.fonts.wow-heading-64',
            wrap: true,
            maxLines: 2,
            translation: [0, compact ? (shortCompact ? 58 : 64) : 104],
          }),
          Label({
            id: 'seasonStoryDescription',
            text: LUMEN_SEASON_STORY_CHAPTERS[0].description,
            color: '#C4D0DF',
            width: compact ? copyWidth : 720,
            height: compact ? (shortCompact ? 48 : 56) : 100,
            fontKey: compact
              ? '~theme.fonts.text-regular-16'
              : '~theme.fonts.text-regular-28',
            wrap: true,
            maxLines: 3,
            translation: [0, compact ? 146 : 270],
          }),
          Label({
            id: 'seasonStoryEpisodeTitle',
            text: `EPISODE SUMMARY  /  ${this.initialEpisodeTitle.toUpperCase()}`,
            color: LUMEN_SEASON_STORY_CHAPTERS[0].accentColor,
            width: copyWidth,
            height: compact ? 22 : 34,
            fontKey: compact
              ? '~theme.fonts.text-bold-12'
              : '~theme.fonts.text-bold-20',
            translation: [0, compact ? (shortCompact ? 200 : 214) : 390],
          }),
          Label({
            id: 'seasonStoryEpisodeMetadata',
            text: this.initialEpisodeMetadata,
            color: '#D6E0EA',
            width: copyWidth,
            height: compact ? 22 : 34,
            fontKey: compact
              ? '~theme.fonts.text-medium-16'
              : '~theme.fonts.text-medium-20',
            translation: [0, compact ? (shortCompact ? 224 : 240) : 426],
          }),
          Label({
            id: 'seasonStoryEpisodeDescription',
            text: this.initialEpisodeDescription,
            color: '#C4D0DF',
            width: compact ? copyWidth : 720,
            height: compact ? (shortCompact ? 44 : 58) : 96,
            fontKey: compact
              ? '~theme.fonts.text-regular-16'
              : '~theme.fonts.text-regular-28',
            wrap: true,
            maxLines: shortCompact ? 2 : 3,
            translation: [0, compact ? (shortCompact ? 250 : 268) : 464],
          }),
          Label({
            id: 'seasonStoryProgress',
            text: '01  -----  05',
            color: '#FFFFFF9E',
            width: compact ? copyWidth : 360,
            height: compact ? 24 : 36,
            fontKey: compact
              ? '~theme.fonts.text-bold-14'
              : '~theme.fonts.text-bold-20',
            translation: [0, compact ? (shortCompact ? 300 : 334) : 576],
          }),
          Label({
            text: 'MOVE BETWEEN SEASONS TO SCRUB THE STORY',
            color: '#FFFFFF7A',
            width: compact ? copyWidth : 700,
            height: compact ? 22 : 32,
            fontKey: compact
              ? '~theme.fonts.text-bold-10'
              : '~theme.fonts.text-bold-18',
            translation: [0, compact ? (shortCompact ? 328 : 364) : 622],
          }),
        ])
          .id('seasonStoryDetails')
          .translation(compact ? [20, 60] : [88, 68]),
      ]),
    ];
  }

  override onAppear(): void {
    super.onAppear();
    this.setJourneyProgress(this.initialProgress);
  }

  setJourneyProgress(progress: number): void {
    const nextProgress = Math.max(0, Math.min(progress, 1.25));
    if (Math.abs(nextProgress - this.progress) < 0.001) {
      return;
    }
    this.progress = nextProgress;

    const storyProgress = clamp(nextProgress);
    const outro = smoothStep(range(nextProgress, 1, 1.25));
    const skiffEntrance = easeOutCubic(range(storyProgress, 0.08, 0.38));
    const skiffExit = range(storyProgress, 0.7, 0.95);
    const cityEntrance = easeOutCubic(range(storyProgress, 0.35, 0.64));
    const cityExit = range(storyProgress, 0.72, 1);
    const navigatorEntrance = easeOutCubic(range(storyProgress, 0.72, 1));
    const storm = smoothStep(range(storyProgress, 0.64, 0.86));
    const dawn = easeOutCubic(range(storyProgress, 0.82, 1));
    const screenWidth = this.width || 1920;
    const screenHeight = this.height || 1080;
    const compact = screenWidth < 1200;
    const artworkOpacity = compact ? 0.48 : 1;

    this.getSubView<ImageView>('seasonStorySkiff')?.setState({
      opacity: skiffEntrance * (1 - skiffExit) * artworkOpacity,
      translation: compact
        ? [
          lerp(screenWidth + 30, 70, skiffEntrance) - skiffExit * (screenWidth + 250),
          lerp(screenHeight * 0.48, screenHeight * 0.42, skiffEntrance),
        ]
        : [
          lerp(1950, 720, skiffEntrance) - skiffExit * 980,
          lerp(470, 420, skiffEntrance),
        ],
      scale: [lerp(0.76, 1, skiffEntrance), lerp(0.76, 1, skiffEntrance)],
    });
    this.getSubView<ImageView>('seasonStoryCity')?.setState({
      opacity: cityEntrance * (1 - cityExit) * artworkOpacity,
      translation: compact
        ? [
          lerp(screenWidth + 20, screenWidth - 105, cityEntrance) - cityExit * 240,
          lerp(48, 92, cityEntrance),
        ]
        : [
          lerp(1360, 1050, cityEntrance) - cityExit * 740,
          lerp(72, 130, cityEntrance),
        ],
      scale: [lerp(0.74, 1, cityEntrance), lerp(0.74, 1, cityEntrance)],
    });
    this.getSubView<ImageView>('seasonStoryNavigator')?.setState({
      opacity: navigatorEntrance * (1 - outro) * artworkOpacity,
      translation: compact
        ? [
          lerp(screenWidth + 60, -18, navigatorEntrance),
          lerp(screenHeight + 90, screenHeight * 0.33, navigatorEntrance) + outro * screenHeight,
        ]
        : [
          lerp(2200, 610, navigatorEntrance),
          lerp(1200, 180, navigatorEntrance) + outro * 1400,
        ],
      scale: [
        lerp(0.62, 1.12, navigatorEntrance),
        lerp(0.62, 1.12, navigatorEntrance),
      ],
    });
    this.getSubView<RectangleView>('seasonStoryStorm')?.setState({
      opacity: storm * 0.34 * (1 - dawn * 0.75) * (1 - outro),
    });
    this.getSubView<RectangleView>('seasonStoryDawn')?.setState({
      opacity: dawn * 0.25 * (1 - outro),
    });
    this.getSubView<RectangleView>('seasonStoryNightVeil')?.setState({
      opacity: lerp(0.13, 0.03, dawn) * (1 - outro),
    });
    this.getSubView<ImageView>('seasonStorySky')?.setState({
      opacity: 1 - outro,
    });
    this.getSubView<ImageView>('seasonStoryOverlay')?.setState({
      opacity: 1 - outro,
    });
    this.getSubView<GroupView>('seasonStoryDetails')?.setState({
      opacity: 1 - outro,
    });
    this.applyChapter(storyProgress);
  }

  showEpisodeSummary(item: LumenWowItem): void {
    this.getSubView<LabelView>('seasonStoryEpisodeTitle')?.setState({
      text: `EPISODE SUMMARY  /  ${item.title.toUpperCase()}`,
    });
    this.getSubView<LabelView>('seasonStoryEpisodeMetadata')?.setState({
      text: item.metadata,
    });
    this.getSubView<LabelView>('seasonStoryEpisodeDescription')?.setState({
      text: item.description,
    });
  }

  private applyChapter(progress: number): void {
    const chapterIndex = Math.min(
      LUMEN_SEASON_STORY_CHAPTERS.length - 1,
      Math.round(progress * (LUMEN_SEASON_STORY_CHAPTERS.length - 1))
    );
    const chapter = LUMEN_SEASON_STORY_CHAPTERS[chapterIndex];
    if (!chapter) {
      return;
    }
    this.getSubView<RectangleView>('seasonStoryAccent')?.setState({
      color: chapter.accentColor,
    });
    this.getSubView<LabelView>('seasonStoryLabel')?.setState({
      text: chapter.label,
      color: chapter.accentColor,
    });
    this.getSubView<LabelView>('seasonStoryTitle')?.setState({
      text: chapter.title,
    });
    this.getSubView<LabelView>('seasonStoryDescription')?.setState({
      text: chapter.description,
    });
    this.getSubView<LabelView>('seasonStoryEpisodeTitle')?.setState({
      color: chapter.accentColor,
    });
    this.getSubView<LabelView>('seasonStoryProgress')?.setState({
      text: `${String(chapterIndex + 1).padStart(2, '0')}  -----  05`,
    });
  }
}

function clamp(value: number): number {
  return Math.max(0, Math.min(value, 1));
}

function range(value: number, start: number, rangeEnd: number): number {
  return clamp((value - start) / (rangeEnd - start));
}

function lerp(from: number, destination: number, progress: number): number {
  return from + (destination - from) * progress;
}

function easeOutCubic(value: number): number {
  return 1 - Math.pow(1 - value, 3);
}

function smoothStep(value: number): number {
  return value * value * (3 - 2 * value);
}
