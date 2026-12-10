// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenTextToSpeechDetailsPageViewStruct, LumenTextToSpeechDetailsPage } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenTextToSpeechDetailsPage-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenTextToSpeechDetailsPageState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenTextToSpeechDetailsPage-generated-struct';

export { LumenTextToSpeechDetailsPageViewStruct, LumenTextToSpeechDetailsPage };

import { Key } from '@hs-src/hosanna-bridge-core/api';
import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { SGImageLoadDisplayMode } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { IComboBoxItem, ITextToSpeechManager } from '@hs-src/hosanna-ui/hosanna-api';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { CheckBox, CheckBoxEvent } from '@hs-src/hosanna-ui/views/controls/CheckBox';
import { ComboBox, ComboBoxEvent } from '@hs-src/hosanna-ui/views/controls/ComboBox/ComboBox';
import { Popup } from '@hs-src/hosanna-ui/views/controls/Popup';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import {
  findLumenTextToSpeechStory,
  formatLumenSpokenSettingsSummary,
  getLumenStoryNarration,
  LUMEN_TEXT_TO_SPEECH_STORY_IDS,
  LumenSpeechDetailLevel,
  LumenTextToSpeechStoryId,
} from './LumenTextToSpeechContent';

interface LumenSpeechNavigationController {
  pop(): void;
}

const DETAIL_ITEMS: IComboBoxItem[] = [
  { label: 'Concise — essentials', value: 'concise' },
  { label: 'Balanced — natural', value: 'balanced' },
  { label: 'Rich — cinematic', value: 'rich' },
];

const QUEUE_ITEMS: IComboBoxItem[] = [
  { label: 'Interrupt ordinary speech', value: 'interrupt' },
  { label: 'Finish current guidance', value: 'queue' },
];



@view('LumenTextToSpeechDetailsPage')
export class LumenTextToSpeechDetailsPageView extends BaseExampleScreenView<LumenTextToSpeechDetailsPageState> {
  @state storyId: LumenTextToSpeechStoryId = LUMEN_TEXT_TO_SPEECH_STORY_IDS[0];
  @state private settingsOpen = false;
  @state private autoNarrate = true;
  @state private quietBackground = true;
  @state private announceMilestones = false;
  @state private detailIndex = 1;
  @state private queueIndex = 0;
  @state private spokenStatus = 'SPOKEN PREVIEW READY';

  @inject() private textToSpeechManager!: ITextToSpeechManager;

  private focusTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.handleBackButton = false;
    this.showUniversalBackButton = false;
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const story = findLumenTextToSpeechStory(this.storyId);
    const views: ViewStruct<ViewState>[] = [
      Group([
        Image({
          imageUri: story.backdropUrl,
          width: 1920,
          height: 1080,
          loadSync: true,
          loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
        }),
        Image({
          imageUri: 'pkg:/assets/images/sampleApps/detailsScreen/product-page-mask@res.png',
          width: 1920,
          height: 1080,
          loadSync: true,
        }),
        Rectangle({
          color: story.accentColor,
          width: 7,
          height: 72,
          translation: [90, 105],
        }),
        Label({
          text: 'LUMEN  /  SPOKEN WORLD',
          color: story.accentColor,
          width: 720,
          height: 32,
          fontKey: '~theme.fonts.text-bold-18',
          translation: [122, 104],
        }),
        Label({
          text: story.eyebrow,
          color: '#D5E0E8',
          width: 720,
          height: 32,
          fontKey: '~theme.fonts.text-medium-18',
          translation: [122, 144],
        }),
        Label({
          text: story.title,
          color: '#F3F5F7',
          width: 760,
          height: 150,
          fontKey: '~theme.fonts.wow-heading-64',
          wrap: true,
          maxLines: 2,
          translation: [90, 210],
        }),
        Label({
          text: story.metadata,
          color: '#C5D1DB',
          width: 720,
          height: 36,
          fontKey: '~theme.fonts.text-medium-20',
          translation: [90, 370],
        }),
        Label({
          text: story.description,
          color: '#B8C4CC',
          width: 700,
          height: 125,
          fontKey: '~theme.fonts.text-regular-24',
          wrap: true,
          maxLines: 4,
          translation: [90, 430],
        }),
        Rectangle({
          color: '#FFFFFF24',
          width: 640,
          height: 1,
          translation: [90, 584],
        }),
        Label({
          text: 'Hear this scene as a warm, paced spoken story. Playback settings include fully guided checkboxes and combo boxes.',
          color: '#FFFFFFA8',
          width: 650,
          height: 78,
          fontKey: '~theme.fonts.text-regular-20',
          wrap: true,
          maxLines: 3,
          translation: [90, 608],
        }),
        VGroup([
          Button({
            id: 'lumenSpeechPlayButton',
            text: 'PLAY  Spoken preview',
            width: 520,
            height: 64,
            styleKey: 'controls.Button.lumenAiSearchCta',
          })
            .audioGuideItem('Play spoken preview. Press OK to hear this story with the current speech detail and queue settings.')
            .nextFocusMap({ down: 'lumenSpeechSettingsButton' })
            .onClick(() => this.playSpokenPreview())
            .isInitialFocus(),
          Button({
            id: 'lumenSpeechSettingsButton',
            text: '⚙  Playback & speech settings',
            width: 520,
            height: 64,
            styleKey: 'controls.Button.lumenAiSearchCta',
          })
            .audioGuideItem('Playback and speech settings. Press OK to open a guided popup with checkboxes and combo boxes.')
            .nextFocusMap({ up: 'lumenSpeechPlayButton', down: 'lumenSpeechBackButton' })
            .onClick(() => this.openSettings()),
          Button({
            id: 'lumenSpeechBackButton',
            text: 'BACK  To spoken worlds',
            width: 520,
            height: 64,
            styleKey: 'controls.Button.lumenAiSearchCta',
          })
            .audioGuideItem('Back to spoken worlds. Press OK to return to the content screen.')
            .nextFocusMap({ up: 'lumenSpeechSettingsButton' })
            .onClick(() => this.popDetails()),
        ])
          .itemSpacing(16)
          .translation([90, 720]),
        Label({
          text: this.spokenStatus,
          color: story.accentColor,
          width: 620,
          height: 28,
          fontKey: '~theme.fonts.text-bold-14',
          translation: [90, 986],
        }),
        Label({
          text: 'TEXT TO SPEECH  /  PRIORITY  /  QUEUE  /  BACKGROUND SILENCE',
          color: '#FFFFFF70',
          width: 760,
          height: 28,
          fontKey: '~theme.fonts.text-bold-14',
          translation: [90, 1020],
        }),
      ]),
    ];

    if (this.settingsOpen) {
      views.push(this.buildSettingsPopup(story.accentColor));
    }
    return views;
  }


  override onAppear(): void {
    super.onAppear();
    if (this.autoNarrate) {
      const story = findLumenTextToSpeechStory(this.storyId);
      this.textToSpeechManager.sayAudioItem({
        text: `${story.title}. Details screen. ${story.description} Three actions are available: play spoken preview, open playback and speech settings, or return to spoken worlds.`,
        priority: 1,
        flushPrevious: true,
      });
    }
  }

  override onUnmount(): void {
    this.cancelFocusTimer();
    super.onUnmount();
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Back && keyEvent.isKeyPress) {
      keyEvent.preventDefault = true;
      if (this.settingsOpen) {
        this.closeSettings();
      } else {
        this.popDetails();
      }
      return;
    }
    super.onInputEvent(keyEvent);
  }

  private buildSettingsPopup(accentColor: string): ViewStruct<ViewState> {
    return Popup([
      Rectangle({ color: '#02070DEB', width: 1920, height: 1080 }),
      Group([
        Rectangle({
          color: '#0B1C27',
          width: 820,
          height: 970,
        }),
        Rectangle({
          color: accentColor,
          width: 8,
          height: 970,
        }),
        Label({
          text: 'Playback & spoken guidance',
          color: '#F3F5F7',
          width: 700,
          height: 54,
          fontKey: '~theme.fonts.heading-40',
          translation: [58, 42],
        }),
        Label({
          text: 'Every control announces its role, value, position, and result.',
          color: '#9FB0BC',
          width: 700,
          height: 36,
          fontKey: '~theme.fonts.text-regular-20',
          translation: [58, 105],
        }),
        Label({
          text: 'SPOKEN BEHAVIOUR',
          color: accentColor,
          width: 680,
          height: 28,
          fontKey: '~theme.fonts.text-bold-14',
          translation: [58, 164],
        }),
        CheckBox({
          id: 'lumenSpeechAutoNarrateCheck',
          text: 'Narrate new screens automatically',
          isChecked: this.autoNarrate,
          labelStyleKey: 'controls.Label.checkbox',
          width: 680,
          height: 52,
          translation: [58, 208],
        })
          .audioGuideHint('Press OK to toggle automatic screen introductions.')
          .nextFocusMap({ up: 'lumenSpeechDoneButton', down: 'lumenSpeechQuietCheck' })
          .onCheckChange((event) => this.setAutoNarrate(event)),
        CheckBox({
          id: 'lumenSpeechQuietCheck',
          text: 'Lower background audio while speaking',
          isChecked: this.quietBackground,
          labelStyleKey: 'controls.Label.checkbox',
          width: 680,
          height: 52,
          translation: [58, 276],
        })
          .audioGuideHint('Press OK to toggle background audio silence during narration.')
          .nextFocusMap({ up: 'lumenSpeechAutoNarrateCheck', down: 'lumenSpeechMilestonesCheck' })
          .onCheckChange((event) => this.setQuietBackground(event)),
        CheckBox({
          id: 'lumenSpeechMilestonesCheck',
          text: 'Announce playback milestones',
          isChecked: this.announceMilestones,
          labelStyleKey: 'controls.Label.checkbox',
          width: 680,
          height: 52,
          translation: [58, 344],
        })
          .audioGuideHint('Press OK to toggle spoken playback progress announcements.')
          .nextFocusMap({ up: 'lumenSpeechQuietCheck', down: 'lumenSpeechDetailCombo' })
          .onCheckChange((event) => this.setAnnounceMilestones(event)),
        Label({
          text: 'DESCRIPTION DETAIL',
          color: accentColor,
          width: 680,
          height: 28,
          fontKey: '~theme.fonts.text-bold-14',
          translation: [58, 426],
        }),
        ComboBox({
          id: 'lumenSpeechDetailCombo',
          items: DETAIL_ITEMS,
          selectedIndex: this.detailIndex,
          width: 680,
          height: 64,
          styleKey: 'controls.ComboBox.default',
          maxVisibleItems: 3,
          translation: [58, 460],
        })
          .audioGuideHint('Description detail. Press OK to choose concise, balanced, or rich narration.')
          .nextFocusMap({ up: 'lumenSpeechMilestonesCheck', down: 'lumenSpeechQueueCombo' })
          .onSelectionChange((event) => this.selectDetail(event)),
        Label({
          text: 'WHEN NEW GUIDANCE ARRIVES',
          color: accentColor,
          width: 680,
          height: 28,
          fontKey: '~theme.fonts.text-bold-14',
          translation: [58, 550],
        }),
        ComboBox({
          id: 'lumenSpeechQueueCombo',
          items: QUEUE_ITEMS,
          selectedIndex: this.queueIndex,
          width: 680,
          height: 64,
          styleKey: 'controls.ComboBox.default',
          maxVisibleItems: 2,
          translation: [58, 584],
        })
          .audioGuideHint('Speech queue behaviour. Press OK to choose whether new guidance interrupts or waits.')
          .nextFocusMap({ up: 'lumenSpeechDetailCombo', down: 'lumenSpeechPreviewSettingsButton' })
          .onSelectionChange((event) => this.selectQueueMode(event)),
        Rectangle({
          color: '#FFFFFF24',
          width: 680,
          height: 1,
          translation: [58, 684],
        }),
        Label({
          text: 'Preview speaks the current story using these exact choices.',
          color: '#9FB0BC',
          width: 680,
          height: 34,
          fontKey: '~theme.fonts.text-medium-18',
          translation: [58, 716],
        }),
        Button({
          id: 'lumenSpeechPreviewSettingsButton',
          text: 'PLAY  Preview voice',
          width: 326,
          height: 64,
          styleKey: 'controls.Button.lumenAiSearchCta',
          translation: [58, 782],
        })
          .audioGuideItem('Preview voice. Press OK to hear the current story with these playback and spoken guidance settings.')
          .nextFocusMap({ up: 'lumenSpeechQueueCombo', right: 'lumenSpeechDoneButton', down: 'lumenSpeechAutoNarrateCheck' })
          .onClick(() => this.playSpokenPreview()),
        Button({
          id: 'lumenSpeechDoneButton',
          text: 'Done',
          width: 326,
          height: 64,
          styleKey: 'controls.Button.lumenAiSearchCta',
          translation: [412, 782],
        })
          .audioGuideItem('Done. Press OK to save these settings and return to the story details screen.')
          .nextFocusMap({ up: 'lumenSpeechQueueCombo', left: 'lumenSpeechPreviewSettingsButton', down: 'lumenSpeechAutoNarrateCheck' })
          .onClick(() => this.closeSettings()),
        Label({
          text: 'BACK closes this popup  /  OK changes the focused control',
          color: '#FFFFFF70',
          width: 680,
          height: 28,
          fontKey: '~theme.fonts.text-bold-14',
          translation: [58, 898],
        }),
      ])
        .id('lumenSpeechSettingsPanel')
        .width(820)
        .height(970)
        .translation([1020, 54]),
    ])
      .id('lumenSpeechSettingsPopup')
      .width(1920)
      .height(1080);
  }

  private openSettings(): void {
    this.settingsOpen = true;
    this.textToSpeechManager.sayAudioItem({
      text: 'Playback and spoken guidance popup. Three checkboxes are followed by two combo boxes, a voice preview button, and Done. Use up and down to move. Press OK to change a value. Press Back to close the popup.',
      priority: 1,
      flushPrevious: true,
      dontRepeat: false,
    });
    this.focusAfterRender('lumenSpeechAutoNarrateCheck');
  }

  private closeSettings(): void {
    this.settingsOpen = false;
    this.textToSpeechManager.sayAudioItem({
      text: formatLumenSpokenSettingsSummary(this.getPlaybackSettings()),
      priority: 1,
      flushPrevious: true,
      dontRepeat: false,
    });
    this.focusAfterRender('lumenSpeechSettingsButton');
  }

  private playSpokenPreview(): void {
    const story = findLumenTextToSpeechStory(this.storyId);
    if (this.quietBackground) {
      this.textToSpeechManager.silenceBackground(24000);
    }
    this.spokenStatus = `NOW SPEAKING  /  ${DETAIL_ITEMS[this.detailIndex].label.toUpperCase()}`;
    this.textToSpeechManager.sayAudioItem({
      text: getLumenStoryNarration(story, this.getDetailLevel()),
      priority: 1,
      flushPrevious: this.queueIndex === 0,
      dontRepeat: false,
    });
    if (this.announceMilestones) {
      this.textToSpeechManager.sayAudioItem({
        text: 'Playback milestone. Spoken preview complete. You are still on the story details screen.',
        priority: 5,
        flushPrevious: false,
        dontRepeat: false,
      });
    }
  }

  private setAutoNarrate(event: CheckBoxEvent): void {
    this.autoNarrate = event.isChecked;
    this.announceToggle('Automatic screen narration', event.isChecked);
  }

  private setQuietBackground(event: CheckBoxEvent): void {
    this.quietBackground = event.isChecked;
    this.announceToggle('Lower background audio while speaking', event.isChecked);
  }

  private setAnnounceMilestones(event: CheckBoxEvent): void {
    this.announceMilestones = event.isChecked;
    this.announceToggle('Playback milestone announcements', event.isChecked);
  }

  private announceToggle(label: string, isEnabled: boolean): void {
    this.textToSpeechManager.sayAudioItem({
      text: `${label}, ${isEnabled ? 'checked' : 'not checked'}.`,
      priority: 5,
      flushPrevious: true,
      dontRepeat: false,
    });
  }

  private selectDetail(event: ComboBoxEvent): void {
    this.detailIndex = event.index;
  }

  private selectQueueMode(event: ComboBoxEvent): void {
    this.queueIndex = event.index;
  }

  private getDetailLevel(): LumenSpeechDetailLevel {
    if (this.detailIndex === 0) {
      return 'concise';
    }
    if (this.detailIndex === 2) {
      return 'rich';
    }
    return 'balanced';
  }

  private getPlaybackSettings() {
    return {
      autoNarrate: this.autoNarrate,
      quietBackground: this.quietBackground,
      announceMilestones: this.announceMilestones,
      detailLevel: this.getDetailLevel(),
      queuesGuidance: this.queueIndex === 1,
    };
  }

  private focusAfterRender(id: string): void {
    this.cancelFocusTimer();
    this.focusTimer = setTimeout(() => {
      this.setFocusedSubview(id);
      this.focusTimer = undefined;
    }, 0);
  }

  private cancelFocusTimer(): void {
    if (this.focusTimer !== undefined) {
      clearTimeout(this.focusTimer);
      this.focusTimer = undefined;
    }
  }

  private popDetails(): void {
    this.textToSpeechManager.clearQueue();
    (this.parent as unknown as LumenSpeechNavigationController).pop();
  }
}
