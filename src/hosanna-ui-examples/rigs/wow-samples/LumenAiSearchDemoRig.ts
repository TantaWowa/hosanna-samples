// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenAiSearchDemoRigViewStruct, LumenAiSearchDemoRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenAiSearchDemoRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenAiSearchDemoRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenAiSearchDemoRig-generated-struct';

export { LumenAiSearchDemoRigViewStruct, LumenAiSearchDemoRig };

import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import {
  CollectionEventType,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import {
  CollectionView,
  CollectionViewEvent,
  CollectionViewView,
} from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import {
  SGHorizontalAlignment,
  SGVerticalAlignment,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { LoadingSpinner } from '../../controls/LoadingSpinner';
import { BaseLumenScreenView } from './BaseLumenScreen';
import {
  LumenAtmosphericBackdrop,
  LumenAtmosphericBackdropView,
} from './LumenAtmosphericBackdrop';
import {
  LUMEN_AI_SEARCH_QUERY,
  LumenAiSearchDemoController,
  LumenAiSearchDemoPhase,
  LumenAiSearchDemoState,
} from './LumenAiSearchDemoController';
import {
  LumenWowContentConfig,
  LumenWowDataSourceRow,
  LumenWowItem,
  loadLumenWowContent,
} from './LumenWowContent';

export const LUMEN_AI_SEARCH_RESULT_STORY_IDS = [
  'ocean-luminescence',
  'glacial-cave',
  'urban-reflections',
  'forest-whispers',
];

const LUMEN_AI_SEARCH_ROW_ID = 'lumen-ai-search-results-row';
const LUMEN_AI_SEARCH_ROW_LABEL = 'CURATED FOR YOUR SEARCH';
const WAVEFORM_HEIGHTS = [
  [22, 54, 82, 42, 70, 30, 58],
  [48, 28, 66, 88, 36, 72, 24],
  [30, 76, 40, 62, 86, 34, 68],
  [64, 36, 74, 28, 58, 82, 42],
];

@view('LumenAiSearchDemoRig')
export class LumenAiSearchDemoRigView extends BaseLumenScreenView<LumenAiSearchDemoRigState> {
  protected readonly bundleName = 'lumen-ai-search';

  @state phase: LumenAiSearchDemoPhase = 'idle';
  @state queryText = '';
  @state waveformFrame = 0;
  @state activeResultItemIndex = 0;

  private readonly dataSource = new CollectionViewDataSource([]);
  private resultItems!: LumenWowItem[];
  private initialItem!: LumenWowItem;
  private readonly demoController: LumenAiSearchDemoController;
  private focusTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.demoController = new LumenAiSearchDemoController((demoState) => {
      this.applyDemoState(demoState);
    });
  }

  protected override onBundleLoaded(): void {
    const resultRow = buildLumenAiSearchResultRow();
    this.resultItems = resultRow.items;
    this.initialItem = resultRow.items[0];
    this.dataSource.replaceAllRows([resultRow]);
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    const isIdle = this.phase === 'idle';
    const isListening = this.phase === 'listening';
    const isInterpreting = this.phase === 'interpreting';
    const isResults = this.phase === 'results';

    return [
      Group([
        LumenAtmosphericBackdrop({
          id: 'lumenAiSearchBackdrop',
          initialBackdropUrl: this.initialItem.backdropUrl,
          initialRowLabel: this.initialItem.rowLabel,
          initialEyebrow: this.initialItem.eyebrow,
          initialTitle: this.initialItem.title,
          initialMetadata: this.initialItem.metadata,
          initialDescription: this.initialItem.description,
          initialAccentColor: this.initialItem.accentColor,
          initialDetailsVisible: false,
          brandText: '',
          width: 1920,
          height: 1080,
        }),

        Rectangle({
          color: '#02070D',
          width: 1920,
          height: 1080,
          opacity: isResults ? 0.08 : 0.48,
        }),

        this.createBrandChrome(),
        this.createIdleView().hidden(!isIdle),
        this.createListeningView().hidden(!isListening),
        this.createInterpretingView().hidden(!isInterpreting),

        Group([
          Label({
            text: `YOU ASKED  /  "${LUMEN_AI_SEARCH_QUERY}"`,
            color: '#AAB6C2',
            width: 1280,
            height: 34,
            fontKey: '~theme.fonts.text-medium-18',
          }),
          Label({
            text: 'BACK TO ASK AGAIN  /  PLAY TO REPLAY',
            color: '#FFFFFF80',
            width: 520,
            height: 34,
            fontKey: '~theme.fonts.text-bold-16',
            horizontalAlignment: SGHorizontalAlignment.Right,
            translation: [1180, 0],
          }),
        ])
          .translation([90, 654])
          .hidden(!isResults),

         CollectionView({
          id: 'lumenAiSearchResults',
          dataSource: this.dataSource,
          rowSpacing: 0,
          viewportHeight: 1080,
          verticalFocusAnimationType: VerticalFocusAnimationType.Fixed,
          baseAnimationDuration: 430,
          fastScrollDuration: 220,
          clippingRect: [0, 0, 1920, 1080],
          canReceiveFocus: isResults,
        })
            .hidden(!isResults)
            .onItemFocus((event) => this.onResultItemFocus(event)),
        ]),
    ];
  }

  override onAppear(): void {
    super.onAppear();
    this.getBackdrop()?.showStory(this.initialItem, false);
    this.getBackdrop()?.setDetailsVisible(
      this.phase === 'results', false
    );
  }

  override onDisappear(): void {
    this.cancelFocusTimer();
    this.demoController.cancel();
    super.onDisappear();
  }

  override onUnmount(): void {
    this.cancelFocusTimer();
    this.demoController.cancel();
    super.onUnmount();
  }

  override onWillReuse(): void {
    super.onWillReuse();
    this.resetDemo();
  }

  override onInputEvent(event: HsInputEvent): void {
    if (event.isKeyPress && event.key === Key.Play) {
      event.preventDefault = true;
      this.startDemo();
      return;
    }
    super.onInputEvent(event);
  }

  protected override handleBackAction(): void {
    if (this.phase !== 'idle') {
      this.resetDemo();
      return;
    }
    super.handleBackAction();
  }

  private createBrandChrome(): ViewStruct<ViewState> {
    return Group([
      Label({
        text: 'L  U  M  E  N',
        color: '#F3F5F7',
        width: 420,
        height: 44,
        fontKey: '~theme.fonts.text-medium-24',
      }),
      Label({
        text: 'DISCOVERY  /  AI SEARCH',
        color: '#FFFFFF99',
        width: 420,
        height: 34,
        fontKey: '~theme.fonts.text-bold-16',
        horizontalAlignment: SGHorizontalAlignment.Right,
        translation: [1320, 4],
      }),
    ]).translation([90, 58]);
  }

  private createIdleView(): ViewStruct<ViewState> {
    return Group([
      Rectangle({
        color: '#4DE6E8',
        width: 7,
        height: 66,
      }),
      Label({
        text: 'SEARCH BY STORY, PLACE, MOOD OR MOMENT',
        color: '#4DE6E8',
        width: 980,
        height: 34,
        fontKey: '~theme.fonts.text-bold-18',
        translation: [34, 0],
      }),
      Label({
        text: 'WHAT DO YOU WANT TO FEEL?',
        color: '#F3F5F7',
        width: 1280,
        height: 104,
        fontKey: '~theme.fonts.wow-heading-72',
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [0, 94],
      }),
      Label({
        text: 'Ask naturally. LUMEN will read the collection for atmosphere, place and pace.',
        color: '#AAB6C2',
        width: 1080,
        height: 44,
        fontKey: '~theme.fonts.text-regular-24',
        translation: [4, 202],
      }),
      Button({
        id: 'lumenAiSearchStartButton',
        text: 'ASK LUMEN',
        iconUri: 'pkg:/assets/images/icons/microphone.png',
        iconSize: [36, 36],
        iconLabelGap: 18,
        styleKey: 'controls.Button.lumenAiSearchCta',
        width: 360,
        height: 72,
        padding: { left: 42, right: 28 },
      })
        .translation([0, 292])
        .isInitialFocus(this.phase === 'idle')
        .onClick(() => this.startDemo()),
      Label({
        text: 'TRY SAYING',
        color: '#FFFFFF80',
        width: 280,
        height: 32,
        fontKey: '~theme.fonts.text-bold-16',
        translation: [0, 420],
      }),
      this.createIntentChip('A QUIET OCEAN AFTER DARK', 344)
        .translation([0, 468]),
      this.createIntentChip('DREAMLIKE PLACES', 270)
        .translation([368, 468]),
      this.createIntentChip('UNDER 45 MINUTES', 278)
        .translation([662, 468]),
      Label({
        text: 'PRESS OK TO BEGIN  /  PLAY RESTARTS THE TAKE',
        color: '#FFFFFF66',
        width: 820,
        height: 32,
        fontKey: '~theme.fonts.text-medium-16',
        translation: [0, 552],
      }),
    ]).translation([90, 170]);
  }

  private createListeningView(): ViewStruct<ViewState> {
    const visibleQuery = this.queryText ? `"${this.queryText}"` : '"..."';
    return Group([
      Image({
        imageUri: 'pkg:/assets/images/icons/microphone.png',
        color: '#4DE6E8',
        width: 64,
        height: 64,
      }),
      Label({
        text: 'LISTENING  /  LIVE TRANSCRIPT',
        color: '#4DE6E8',
        width: 900,
        height: 40,
        fontKey: '~theme.fonts.text-bold-20',
        translation: [98, 12],
      }),
      Label({
        text: visibleQuery,
        color: '#F3F5F7',
        width: 1320,
        height: 180,
        fontKey: '~theme.fonts.heading-56',
        wrap: true,
        maxLines: 2,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [0, 118],
      }),
      this.createWaveform().translation([0, 350]),
      Label({
        text: 'Finding your words...',
        color: '#AAB6C2',
        width: 760,
        height: 40,
        fontKey: '~theme.fonts.text-regular-24',
        translation: [0, 478],
      }),
    ]).translation([90, 208]);
  }

  private createInterpretingView(): ViewStruct<ViewState> {
    return Group([
      LoadingSpinner({
        id: 'lumenAiSearchSpinner',
        active: this.phase === 'interpreting',
      }).translation([0, 0]),
      Label({
        text: 'READING THE COLLECTION',
        color: '#4DE6E8',
        width: 900,
        height: 42,
        fontKey: '~theme.fonts.text-bold-20',
        translation: [98, 12],
      }),
      Label({
        text: `"${LUMEN_AI_SEARCH_QUERY}"`,
        color: '#F3F5F7',
        width: 1360,
        height: 160,
        fontKey: '~theme.fonts.heading-56',
        wrap: true,
        maxLines: 2,
        translation: [0, 118],
      }),
      Label({
        text: 'I HEARD',
        color: '#FFFFFF80',
        width: 280,
        height: 32,
        fontKey: '~theme.fonts.text-bold-16',
        translation: [0, 326],
      }),
      this.createIntentChip('MOOD  /  QUIET', 246)
        .translation([0, 374]),
      this.createIntentChip('WORLD  /  OCEAN', 268)
        .translation([270, 374]),
      this.createIntentChip('LIGHT  /  NIGHT', 258)
        .translation([562, 374]),
      Label({
        text: 'Matching atmosphere, subject and pace...',
        color: '#AAB6C2',
        width: 860,
        height: 40,
        fontKey: '~theme.fonts.text-regular-24',
        translation: [0, 486],
      }),
    ]).translation([90, 208]);
  }

  private createIntentChip(
    text: string,
    width: number,
    height = 54
  ): ViewStruct<ViewState> {
    return Group([
      Rectangle({
        color: '#071823',
        width,
        height,
        opacity: 0.92,
      }),
      Rectangle({
        color: '#4DE6E8',
        width: 4,
        height,
      }),
      Label({
        text,
        color: '#D5E0E8',
        width: width - 34,
        height,
        fontKey: '~theme.fonts.text-bold-16',
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [22, 0],
      }),
    ]).size(width, height);
  }

  private createWaveform(): ViewStruct<ViewState> {
    const heights = WAVEFORM_HEIGHTS[
      this.waveformFrame % WAVEFORM_HEIGHTS.length
    ];
    const bars: ViewStruct<ViewState>[] = [];
    for (let index = 0; index < heights.length; index++) {
      const height = heights[index];
      bars.push(
        Rectangle({
          color: '#4DE6E8',
          width: 7,
          height,
          translation: [index * 24, (92 - height) / 2],
        })
      );
    }
    return Group(bars).size(180, 92);
  }

  private startDemo(): void {
    this.cancelFocusTimer();
    this.getBackdrop()?.setDetailsVisible(false, false);
    this.demoController.start();
  }

  private resetDemo(): void {
    this.cancelFocusTimer();
    this.getBackdrop()?.setDetailsVisible(false, false);
    this.getBackdrop()?.showStory(this.initialItem, false);
    this.demoController.reset();
    if (!this.isBundleLoaded) {
      return;
    }
    this.focusTimer = setTimeout(() => {
      this.setFocusedSubview('lumenAiSearchStartButton');
      this.focusTimer = undefined;
    }, 0);
  }

  private applyDemoState(demoState: LumenAiSearchDemoState): void {
    this.phase = demoState.phase;
    this.queryText = demoState.queryText;
    this.waveformFrame = demoState.waveformFrame;
    if (demoState.phase === 'results') {
      this.focusTimer = setTimeout(() => {
        this.getBackdrop()?.showStory(this.initialItem, false);
        this.getBackdrop()?.setDetailsVisible(!false);
        this.setFocusedSubview('lumenAiSearchResults');
        this.focusTimer = undefined;
      }, 0);
    }
  }

  private onResultItemFocus(event: CollectionViewEvent): void {
    if (event.type === CollectionEventType.ItemBlurred) {
      const nextIndices = event.view.getNextItemIndices();
      this.showResultItem(event.view, nextIndices[0], nextIndices[1]);
      return;
    }
    if (event.type === CollectionEventType.ItemFocused) {
      this.showResultItem(event.view, event.rowIndex, event.itemIndex ?? 0);
    }
  }

  private showResultItem(
    collectionView: CollectionViewView,
    rowIndex: number,
    itemIndex: number
  ): void {
    const item = collectionView.getDataSourceItemForIndex(
      rowIndex,
      itemIndex
    ) as LumenWowItem | undefined;
    if (item) {
      this.getBackdrop()?.showStory(item);
    }
  }

  private getBackdrop(): LumenAtmosphericBackdropView | undefined {
    return this.getSubView<LumenAtmosphericBackdropView>(
      'lumenAiSearchBackdrop'
    );
  }

  private cancelFocusTimer(): void {
    if (this.focusTimer !== undefined) {
      clearTimeout(this.focusTimer);
      this.focusTimer = undefined;
    }
  }
}

export function buildLumenAiSearchResultRow(
  config: LumenWowContentConfig = loadLumenWowContent()
): LumenWowDataSourceRow {
  const items: LumenWowItem[] = [];
  for (
    let itemIndex = 0;
    itemIndex < LUMEN_AI_SEARCH_RESULT_STORY_IDS.length;
    itemIndex++
  ) {
    const storyId = LUMEN_AI_SEARCH_RESULT_STORY_IDS[itemIndex];
    let story: LumenWowContentConfig['stories'][number] | undefined;
    for (let storyIndex = 0; storyIndex < config.stories.length; storyIndex++) {
      if (config.stories[storyIndex].id === storyId) {
        story = config.stories[storyIndex];
        break;
      }
    }
    if (!story) {
      console.warn(`[LumenAiSearch] Unknown result story '${storyId}'`);
      continue;
    }
    items.push({
      ...story,
      id: `${LUMEN_AI_SEARCH_ROW_ID}-${story.id}`,
      imageUrl: story.landscapeUrl,
      cellSettingsKey:
        itemIndex % 2 === 0
          ? 'cells.wow.landscape'
          : 'cells.wow.landscapeQuiet',
      indexLabel: `0${itemIndex + 1}`,
      rowLabel: LUMEN_AI_SEARCH_ROW_LABEL,
      playLabel: 'EXPLORE',
    });
  }

  return {
    id: LUMEN_AI_SEARCH_ROW_ID,
    settingsKey: 'rows.wow.journey.bottomShelf',
    data: {
      label: LUMEN_AI_SEARCH_ROW_LABEL,
      accentColor: '#4DE6E8',
    },
    items,
  };
}
