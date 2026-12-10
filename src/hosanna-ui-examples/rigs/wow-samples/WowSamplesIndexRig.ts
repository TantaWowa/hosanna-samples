// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { WowSamplesIndexRigViewStruct, WowSamplesIndexRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/WowSamplesIndexRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { WowSamplesIndexRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/WowSamplesIndexRig-generated-struct';

export { WowSamplesIndexRigViewStruct, WowSamplesIndexRig };

import {
  SGHorizontalAlignment,
  SGImageLoadDisplayMode,
  SGVerticalAlignment,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import {
  ScrollHorizontalAlignment,
  ScrollVerticalAlignment,
  ScrollView,
} from '@hs-src/hosanna-ui/views/controls/ScrollView';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { NextViewFocus, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { SafeAreaPresentation } from '@hs-src/hosanna-ui/views/screens/SafeAreaScreen';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import { LumenAiSearchDemoRig } from './LumenAiSearchDemoRig';
import { LumenAtmosphericRowsRig } from './LumenAtmosphericRowsRig';
import { LumenCollectionJourneyHybridFloatingRig } from './LumenCollectionJourneyHybridFloatingRig';
import { LumenCollectionJourneyRig } from './LumenCollectionJourneyRig';
import { LumenLanguageShowcaseRig } from './LumenLanguageShowcaseRig';
import { LumenMaskedWorldsRig } from './LumenMaskedWorldsRig';
import { LumenMotionTheatreRig } from './LumenMotionTheatreRig';
import { NinetyMatchCentreRig } from './NinetyMatchCentreRig';
import { WowAssetBundleHomeRig } from './WowAssetBundleHomeRig';
import { LumenRowFocusJourneyRig } from './LumenRowFocusJourneyRig';
import { LumenSeasonPickerRig } from './LumenSeasonPickerRig';
import { LumenSeasonStoryRig } from './LumenSeasonStoryRig';
import { LumenStickySortGridRig } from './LumenStickySortGridRig';
import { LumenTextToSpeechShowcaseRig } from './LumenTextToSpeechShowcaseRig';

export interface WowSampleCatalogItem {
  id: string;
  menuLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  previewUri: string;
  launch: () => ViewStruct<ViewState>;
}

export const WOW_SAMPLE_CATALOG: WowSampleCatalogItem[] = [
  {
    id: 'language-stories',
    menuLabel: '01  LANGUAGE STORIES',
    eyebrow: 'EDITORIAL STORYTELLING / GLOBAL BY DESIGN',
    title: 'Language Stories',
    description: 'A warm, illustrated browse-and-detail experience that demonstrates localization, right-to-left layout, script-aware typography, and graceful navigation across languages.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/language-stories.png',
    launch: () => LumenLanguageShowcaseRig({ id: 'wowLanguageStories' }),
  },
  {
    id: 'spoken-worlds',
    menuLabel: '02  SPOKEN WORLDS',
    eyebrow: 'ACCESSIBLE BY DEFAULT / VOICE-LED DISCOVERY',
    title: 'Spoken Worlds',
    description: 'A voice-forward story catalogue built around text-to-speech. It pairs inviting editorial design with clear listening states and accessible content discovery.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/spoken-worlds.png',
    launch: () => LumenTextToSpeechShowcaseRig({ id: 'wowSpokenWorlds' }),
  },
  {
    id: 'ai-search',
    menuLabel: '03  AI SEARCH',
    eyebrow: 'CONVERSATIONAL DISCOVERY / INTENT IN, STORIES OUT',
    title: 'AI Search',
    description: 'A cinematic search concept that turns natural-language intent into a curated world of results, with live listening, thinking, and reveal states designed for the television screen.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/ai-search.png',
    launch: () => LumenAiSearchDemoRig({ id: 'wowAiSearch' }),
  },
  {
    id: 'cinematic-journey',
    menuLabel: '04  CINEMATIC JOURNEY',
    eyebrow: 'CONTENT-LED COMPOSITION / LIVING PREVIEWS',
    title: 'Cinematic Journey',
    description: 'A premium streaming browse experience where editorial rows, expressive card formats, and living video previews work together as one continuous visual journey.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/cinematic-journey.png',
    launch: () => LumenCollectionJourneyRig({ id: 'wowCinematicJourney' }),
  },
  {
    id: 'hybrid-focus',
    menuLabel: '05  HYBRID FOCUS',
    eyebrow: 'NATURAL NAVIGATION / FOCUS THAT KNOWS WHEN TO MOVE',
    title: 'Hybrid Focus',
    description: "A polished demonstration of Hosanna's hybrid floating-focus model: focus travels naturally across a row, then the content begins to move without breaking spatial context.",
    previewUri: 'pkg:/assets/images/wow-samples/previews/hybrid-focus.png',
    launch: () => LumenCollectionJourneyHybridFloatingRig({ id: 'wowHybridFocus' }),
  },
  {
    id: 'row-focus',
    menuLabel: '06  ROW FOCUS',
    eyebrow: 'EDITORIAL RHYTHM / EVERY ROW HAS A POINT OF VIEW',
    title: 'Row Focus Journey',
    description: 'A deliberate tour through grids, lists, portrait art, and panoramic rails. Each row gets its own focus behavior while the overall experience remains coherent.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/row-focus.png',
    launch: () => LumenRowFocusJourneyRig({ id: 'wowRowFocus' }),
  },
  {
    id: 'atmospheric-browsing',
    menuLabel: '07  ATMOSPHERIC BROWSING',
    eyebrow: 'IMMERSIVE BROWSE / ART DIRECTION IN MOTION',
    title: 'Atmospheric Browsing',
    description: 'An immersive catalogue where the background, colour, copy, and rows respond together. It shows how a streaming interface can feel cinematic without losing usability.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/atmospheric-browsing.png',
    launch: () => LumenAtmosphericRowsRig({ id: 'wowAtmosphericBrowsing' }),
  },
  {
    id: 'season-story',
    menuLabel: '08  SEASON STORY',
    eyebrow: 'SERIAL STORYTELLING / CONTINUITY ACROSS A SEASON',
    title: 'Season Story',
    description: 'A season-led experience that turns episode browsing into a narrative progression, with an evolving backdrop and a clear sense of place from one chapter to the next.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/season-story.png',
    launch: () => LumenSeasonStoryRig({ id: 'wowSeasonStory' }),
  },
  {
    id: 'season-picker',
    menuLabel: '09  SEASON PICKER',
    eyebrow: 'FAST, FOCUSED, RESPONSIVE / BUILT FOR THE REMOTE',
    title: 'Season Picker',
    description: 'A crisp, high-performance season browser with vertically floating focus. It stays immediate and readable even when the catalogue grows long.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/season-picker.png',
    launch: () => LumenSeasonPickerRig({ id: 'wowSeasonPicker' }),
  },
  {
    id: 'sticky-sort-archive',
    menuLabel: '10  STICKY SORT ARCHIVE',
    eyebrow: 'DEEP CATALOGUES / ORIENTATION THAT STAYS WITH YOU',
    title: 'Sticky Sort Archive',
    description: 'A dense library experience with persistent sorting and confident grid navigation—made for large catalogues where viewers need to stay oriented as they explore.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/sticky-sort-archive.png',
    launch: () => LumenStickySortGridRig({ id: 'wowStickySortArchive' }),
  },
  {
    id: 'motion-theatre',
    menuLabel: '11  MOTION THEATRE',
    eyebrow: 'VIDEO AS INTERFACE / PREVIEW TO PRESENTATION',
    title: 'Motion Theatre',
    description: 'A motion-rich showcase where video moves from an in-row preview into an elevated presentation and back again, preserving continuity throughout the interaction.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/motion-theatre.png',
    launch: () => LumenMotionTheatreRig({ id: 'wowMotionTheatre' }),
  },
  {
    id: 'masked-worlds',
    menuLabel: '12  MASKED WORLDS',
    eyebrow: 'BOLD ART DIRECTION / ONE SYSTEM, MANY WORLDS',
    title: 'Masked Worlds',
    description: 'A graphic, art-led collection that uses layered masks, strong silhouettes, and multiple card treatments to create a distinctive identity from shared components.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/masked-worlds.png',
    launch: () => LumenMaskedWorldsRig({ id: 'wowMaskedWorlds' }),
  },
  {
    id: 'ninety-match-centre',
    menuLabel: '13  NINETY MATCH CENTRE',
    eyebrow: 'LIVE VIDEO / EVENT-DRIVEN ANALYSIS / REMOTE-FIRST CONTROL',
    title: 'NINETY Match Centre',
    description: 'A premium football companion where a live match timeline drives score, goals, substitutions, team formations, momentum, and comparative stats over openly licensed local footage.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/ninety-match-centre.png',
    launch: () => NinetyMatchCentreRig({ id: 'wowNinetyMatchCentre' }),
  },
  {
    id: 'asset-bundle-home',
    menuLabel: '14  ASSET BUNDLE HOME',
    eyebrow: 'REMOTE SKINS / RUNTIME FONTS / THREE COMPLETE IDENTITIES',
    title: 'Asset Bundle Home',
    description: 'A shape-shifting home experience with three radically different menus, fonts, palettes, and art directions—each downloaded as a real asset bundle from the Vite development server.',
    previewUri: 'pkg:/assets/images/wow-samples/previews/asset-bundle-home.png',
    launch: () => WowAssetBundleHomeRig({ id: 'wowAssetBundleHome' }),
  },
];

const WOW_SAMPLE_TV_MENU_ITEM_HEIGHT = 58;
const WOW_SAMPLE_MENU_ITEM_SPACING = 8;

export interface WowSamplesIndexLayout {
  width: number;
  height: number;
  accentWidth: number;
  showDivider: boolean;
  headerX: number;
  headerY: number;
  headerWidth: number;
  headerHeight: number;
  headerMenuGap: number;
  menuX: number;
  menuY: number;
  menuWidth: number;
  menuViewportHeight: number;
  menuItemWidth: number;
  menuItemHeight: number;
  menuItemSpacing: number;
  menuContentHeight: number;
  menuMaxScrollOffset: number;
  showDesktopChrome: boolean;
}

/** Keeps the TV catalogue composition and its menu scroll range together. */
export function resolveWowSamplesIndexLayout(): WowSamplesIndexLayout {
  const tvMenuContentHeight = WOW_SAMPLE_CATALOG.length * WOW_SAMPLE_TV_MENU_ITEM_HEIGHT
    + (WOW_SAMPLE_CATALOG.length - 1) * WOW_SAMPLE_MENU_ITEM_SPACING;
  return {
    width: 1920,
    height: 1080,
    accentWidth: 760,
    showDivider: true,
    headerX: 82,
    headerY: 44,
    headerWidth: 1460,
    headerHeight: 76,
    headerMenuGap: 0,
    menuX: 92,
    menuY: 190,
    menuWidth: 540,
    menuViewportHeight: 824,
    menuItemWidth: 520,
    menuItemHeight: WOW_SAMPLE_TV_MENU_ITEM_HEIGHT,
    menuItemSpacing: WOW_SAMPLE_MENU_ITEM_SPACING,
    menuContentHeight: tvMenuContentHeight,
    menuMaxScrollOffset: Math.max(0, tvMenuContentHeight - 824),
    showDesktopChrome: true,
  };
}

@view('WowSamplesIndexRig')
export class WowSamplesIndexRigView extends BaseExampleScreenView<WowSamplesIndexRigState> {
  @state private selectedSampleId = WOW_SAMPLE_CATALOG[0].id;

  protected override showUniversalBackButton = false;
  protected override safeAreaPresentation = SafeAreaPresentation.FullBleed;

  protected override getViews(): ViewStruct<ViewState>[] {
    const layout = resolveWowSamplesIndexLayout();
    const selectedSample = WOW_SAMPLE_CATALOG.find(({ id }) => id === this.selectedSampleId)
      ?? WOW_SAMPLE_CATALOG[0];
    const screenChildren: ViewStruct<ViewState>[] = [
      Rectangle({ color: '#030307', width: layout.width, height: layout.height }),
      Rectangle({
        color: '#4F0090',
        width: layout.accentWidth,
        height: layout.height,
        opacity: 0.12,
      }),
    ];

    if (layout.showDivider) {
      screenChildren.push(
        Rectangle({ color: '#BF92FF', width: 2, height: 892, opacity: 0.16, translation: [650, 154] })
      );
    }screenChildren.push(
        this.buildBrandHeader(layout),
        this.buildSampleMenu(layout)
      );

    if (layout.showDesktopChrome) {
      screenChildren.push(
        this.buildPreview(selectedSample),
        Button({
          id: 'wowSamplesBackButton',
          text: 'BACK',
          width: 166,
          height: 52,
        })
          .styleKey('controls.Button.wowSampleBack')
          .translation([1652, 54])
          .onClick(() => this.dismiss())
      );
    }

    const screen = Group(screenChildren);

    return [screen,
    ];
  }

  protected override getInitialFocusId(): string {
    return `wowSample_${WOW_SAMPLE_CATALOG[0].id}`;
  }

  private buildBrandHeader(
    layout: WowSamplesIndexLayout,
    embeddedInScrollView = false
  ): ViewStruct<ViewState> {

    return Group([
      Image({
        imageUri: 'pkg:/assets/images/wow-samples/brand/hosanna-mark.png',
        loadSync: true,
        loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
        width: 72,
        height: 72,
      }),
      Label({
        text: 'HOSANNA',
        color: '#FAFAFC',
        width: 250,
        height: 42,
        fontKey: 'pkg:/assets/fonts/Poppins-ExtraBold.ttf,34',
        translation: [94, 2],
      }),
      Label({
        text: 'UI',
        color: '#AE96DA',
        width: 80,
        height: 42,
        fontKey: 'pkg:/assets/fonts/Poppins-Regular.ttf,34',
        translation: [285, 2],
      }),
      Label({
        text: 'A TANTAWOWA SHOWCASE',
        color: '#BF92FF',
        width: 360,
        height: 28,
        fontKey: 'pkg:/assets/fonts/Poppins-SemiBold.ttf,15',
        translation: [95, 45],
      }),
      Label({
        text: 'WOW SAMPLES',
        color: '#FAFAFC',
        width: 540,
        height: 48,
        fontKey: 'pkg:/assets/fonts/Poppins-ExtraBold.ttf,32',
        horizontalAlignment: SGHorizontalAlignment.Right,
        translation: [920, 0],
      }),
      Label({
        text: 'PREMIERE INTERFACE EXPERIENCES / 2026',
        color: '#71707D',
        width: 540,
        height: 28,
        fontKey: 'pkg:/assets/fonts/Poppins-Medium.ttf,15',
        horizontalAlignment: SGHorizontalAlignment.Right,
        translation: [920, 48],
      }),
    ])
      .width(layout.headerWidth)
      .height(layout.headerHeight)
      .translation([layout.headerX, layout.headerY]);
  }

  private buildSampleButtons(layout: WowSamplesIndexLayout): ViewStruct<ViewState> {
    return VGroup(
      WOW_SAMPLE_CATALOG.map((sample) =>
        Button({
          id: `wowSample_${sample.id}`,
          text: sample.menuLabel,
          width: layout.menuItemWidth,
          height: layout.menuItemHeight,
          isSelected: sample.id === this.selectedSampleId,
        })
          .styleKey('controls.Button.wowSampleIndex')
          .titleFontKey('~theme.fonts.text-bold-20')
          .padding({ top: 0, right: 18, bottom: 0, left: 22 })
          .onFocus(() => {
            if (layout.showDesktopChrome) {
              this.selectedSampleId = sample.id;
            }
          })
          .onClick(() => this.present(sample.launch()))
      )
    )
      .itemSpacing(layout.menuItemSpacing)
      .nextFocusMap({
        right: NextViewFocus.Maintain,
        default: NextViewFocus.Maintain,
      });
  }

  private buildSampleMenu(layout: WowSamplesIndexLayout): ViewStruct<ViewState> {
    const menu = this.buildSampleButtons(layout);

    const scrollView = ScrollView([menu])
      .id('wowSamplesMenuScroll')
      .horizontalAlignment(ScrollHorizontalAlignment.None)
      .verticalAlignment(ScrollVerticalAlignment.Floating)
      .viewportWidth(layout.menuWidth)
      .viewportHeight(layout.menuViewportHeight)
      .animationDuration(140);

    return Group([scrollView])
      .width(layout.menuWidth)
      .height(layout.menuViewportHeight)
      .clippingRect([0, 0, layout.menuWidth, layout.menuViewportHeight])
      .translation([layout.menuX, layout.menuY]);
  }

  private buildPreview(sample: WowSampleCatalogItem): ViewStruct<ViewState> {
    return Group([
      Rectangle({ color: '#BF92FF', width: 1120, height: 634, opacity: 0.34 }),
      Rectangle({ color: '#151423', width: 1112, height: 626, translation: [4, 4] }),
      Image({
        id: 'wowSamplePreview',
        imageUri: sample.previewUri,
        loadSync: true,
        loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
        width: 1056,
        height: 594,
        translation: [32, 20],
      }),
      Rectangle({
        color: '#030307',
        opacity: 0.82,
        width: 1056,
        height: 74,
        translation: [32, 540],
      }),
      Label({
        text: 'PRESS OK TO OPEN EXPERIENCE',
        color: '#BF92FF',
        width: 980,
        height: 74,
        fontKey: '~theme.fonts.text-bold-18',
        horizontalAlignment: SGHorizontalAlignment.Right,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [70, 540],
      }),
      Label({
        text: sample.eyebrow,
        color: '#BF92FF',
        width: 1100,
        height: 30,
        fontKey: 'pkg:/assets/fonts/Poppins-SemiBold.ttf,15',
        translation: [0, 674],
      }),
      Label({
        text: sample.title,
        color: '#FAFAFC',
        width: 1100,
        height: 60,
        fontKey: 'pkg:/assets/fonts/Poppins-ExtraBold.ttf,42',
        translation: [0, 708],
      }),
      Label({
        text: sample.description,
        color: '#AE96DA',
        width: 1080,
        height: 108,
        fontKey: 'pkg:/assets/fonts/Poppins-Regular.ttf,22',
        wrap: true,
        maxLines: 3,
        translation: [0, 778],
      }),
    ]).translation([706, 178]);
  }
}
