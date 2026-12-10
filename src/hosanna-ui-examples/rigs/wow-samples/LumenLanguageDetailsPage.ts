// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenLanguageDetailsPageViewStruct, LumenLanguageDetailsPage } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenLanguageDetailsPage-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenLanguageDetailsPageState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenLanguageDetailsPage-generated-struct';

export { LumenLanguageDetailsPageViewStruct, LumenLanguageDetailsPage };

import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { SGImageLoadDisplayMode } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { ComboBoxEvent } from '@hs-src/hosanna-ui/views/controls/ComboBox/ComboBox';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import { buildLumenLanguageTopBar } from './LumenLanguageChrome';
import {
  findLumenLanguageStory,
  getLumenLanguageFonts,
  LUMEN_LANGUAGE_LOCALES,
  LumenLanguageLocale,
  LumenLanguageStoryId,
  normalizeLumenLanguageLocale,
} from './LumenLanguageContent';

interface LumenLanguageNavigationController {
  pop(): void;
}
import {
  subscribeToLumenLanguageLocaleChanges,
  unsubscribeFromLumenLanguageLocaleChanges,
} from './LumenLanguageCompatibility';

@view('LumenLanguageDetailsPage')
export class LumenLanguageDetailsPageView extends BaseExampleScreenView<LumenLanguageDetailsPageState> {
  @state locale: LumenLanguageLocale = 'en';
  @state storyId: LumenLanguageStoryId = 'bakery';

  private localeSubscriptionId = 0;

  constructor() {
    super();
    this.handleBackButton = false;
    this.showUniversalBackButton = false;
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const locale = normalizeLumenLanguageLocale(this.locale);
    const fonts = getLumenLanguageFonts(locale);
    const story = findLumenLanguageStory(this.appConfig, locale, this.storyId);
    const isRtl = locale === 'ar';
    const imageX = isRtl ? 80 : 790;
    const copyX = isRtl ? 1190 : 100;
    const copyWidth = 630;
    const textAlignment = isRtl ? 'right' : 'left';
    const backButtonId = `lumenLanguageBack_${locale}`;
    const selectorId = `lumenLanguageDetailsSelector_${locale}`;

    return [
      Group([
        Rectangle({ color: '#FFF8EC', width: 1920, height: 1080 }),
        Rectangle({
          color: story.accentColor,
          width: 1050,
          height: 720,
          opacity: 0.13,
          translation: [imageX - 16, 146],
        }),
        Image({
          id: 'lumenLanguageDetailsImage',
          imageUri: story.imageUrl,
          loadSync: true,
          loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
          width: 1020,
          height: 690,
          translation: [imageX, 162],
        }),
        Rectangle({
          color: story.accentColor,
          width: 96,
          height: 8,
          translation: [isRtl ? copyX + copyWidth - 96 : copyX, 190],
        }),
        Label({
          text: story.eyebrow,
          fontKey: fonts.small,
          color: story.accentColor,
          width: copyWidth,
          height: 36,
          horizontalAlignment: textAlignment,
          translation: [copyX, 208],
        }),
        Label({
          text: story.title,
          fontKey: fonts.display,
          color: '#24332D',
          width: copyWidth,
          height: 164,
          wrap: true,
          maxLines: 2,
          horizontalAlignment: textAlignment,
          translation: [copyX, 248],
        }),
        Label({
          text: story.description,
          fontKey: fonts.heading,
          color: '#53625B',
          width: copyWidth,
          height: 94,
          wrap: true,
          maxLines: 2,
          horizontalAlignment: textAlignment,
          translation: [copyX, 430],
        }),
        Label({
          text: story.detail,
          fontKey: fonts.body,
          color: '#68736D',
          width: copyWidth,
          height: 170,
          wrap: true,
          maxLines: 5,
          horizontalAlignment: textAlignment,
          translation: [copyX, 540],
        }),
        Label({
          text: story.duration,
          fontKey: fonts.small,
          color: '#9A5A43',
          width: copyWidth,
          height: 34,
          horizontalAlignment: textAlignment,
          translation: [copyX, 730],
        }),
        Button({
          id: backButtonId,
          text: this.appConfig.get<string>('locale.lumenLanguage.back'),
          width: 300,
          height: 60,
          styleKey: 'controls.Button.lumenLanguage',
          titleFontKey: fonts.body,
          translation: [isRtl ? copyX + copyWidth - 300 : copyX, 790],
        })
          .onClick(() => this.popDetails())
          .nextFocusMap({ up: selectorId })
          .isInitialFocus(),
        buildLumenLanguageTopBar({
          appConfig: this.appConfig,
          locale,
          selectorId,
          nextFocusDownId: backButtonId,
          onSelectionChange: (event) => this.selectLocale(event),
        }),
        Label({
          text: this.appConfig.get<string>('locale.lumenLanguage.detailsFooter'),
          fontKey: fonts.small,
          color: '#7B817D',
          width: 1720,
          height: 34,
          horizontalAlignment: textAlignment,
          translation: [100, 1012],
        }),
      ]),
    ];
  }

  override onFirstAppear(): void {
    super.onFirstAppear();
    if (this.localeSubscriptionId === 0) {
      this.localeSubscriptionId = subscribeToLumenLanguageLocaleChanges(this.appConfig, (event) => {
        this.locale = normalizeLumenLanguageLocale(event.locale);
        this.viewManager.forceInvalidateViewState(this);
        this.viewManager.invalidateViewLayout(this);
      });
    }
  }

  override onUnmount(): void {
    if (this.localeSubscriptionId !== 0) {
      unsubscribeFromLumenLanguageLocaleChanges(
        this.appConfig,
        this.localeSubscriptionId
      );
      this.localeSubscriptionId = 0;
    }
    super.onUnmount();
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Back && keyEvent.isKeyPress) {
      keyEvent.preventDefault = true;
      this.popDetails();
      return;
    }
    super.onInputEvent(keyEvent);
  }

  private selectLocale(event: ComboBoxEvent): void {
    const nextLocale = LUMEN_LANGUAGE_LOCALES[event.index];
    if (nextLocale && nextLocale !== this.locale) {
      this.appConfig.setLocale(nextLocale);
      if (this.localeSubscriptionId === 0) {
        this.locale = nextLocale;
        this.viewManager.forceInvalidateViewState(this);
        this.viewManager.invalidateViewLayout(this);
      }
    }
  }

  private popDetails(): void {
    (this.parent as unknown as LumenLanguageNavigationController).pop();
  }

}
