// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenLanguageBrowsePageViewStruct, LumenLanguageBrowsePage } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenLanguageBrowsePage-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenLanguageBrowsePageState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenLanguageBrowsePage-generated-struct';

export { LumenLanguageBrowsePageViewStruct, LumenLanguageBrowsePage };

import { CollectionView, CollectionViewEvent, CollectionViewState } from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import { AppUtils } from '@hs-src/hosanna-bridge-lib/AppUtils';
import { SGImageLoadDisplayMode } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { HosannaDeviceMetricsChangeEvent } from '@hs-src/hosanna-ui/lib/device-metrics-api';
import { ComboBoxEvent } from '@hs-src/hosanna-ui/views/controls/ComboBox/ComboBox';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { AppConfig } from '@hs-src/hosanna-ui/views/lib/AppConfig';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import { buildLumenLanguageTopBar } from './LumenLanguageChrome';
import {
  buildLumenLanguageRows,
  getLumenLanguageFonts,
  LUMEN_LANGUAGE_LOCALES,
  LumenLanguageLocale,
  LumenLanguageStoryId,
  normalizeLumenLanguageLocale,
  resolveLumenLanguageHeroLayout,
} from './LumenLanguageContent';
import { LumenLanguageDetailsPage } from './LumenLanguageDetailsPage';
import {
  buildLumenLanguageVerticalHeroTitle,
  getLumenLanguageLocale,
  getLumenLanguageReadingDirection,
  LumenLanguageReadingDirection,
  subscribeToLumenLanguageLocaleChanges,
  unsubscribeFromLumenLanguageLocaleChanges,
} from './LumenLanguageCompatibility';

import { registerLumenLanguageStyles } from './LumenLanguageStyles';

@view('LumenLanguageBrowsePage')
export class LumenLanguageBrowsePageView extends BaseExampleScreenView<LumenLanguageBrowsePageState> {
  @state locale: LumenLanguageLocale = 'en';
  @state private dataSource = new CollectionViewDataSource([]);
  @state private collectionVersion = 0;

  private didInitialize = false;
  private didOpenLaunchStory = false;
  private localeSubscriptionId = 0;

  protected override getViews(): ViewStruct<ViewState>[] {
    this.ensureInitialized();
    const fonts = getLumenLanguageFonts(this.locale);
    const heroLayout = resolveLumenLanguageHeroLayout(this.locale, this.getRigDesignWidth());
    const collectionId = `lumenLanguageCollection_${this.collectionVersion}`;
    const selectorId = `lumenLanguageSelector_${this.collectionVersion}`;
    const isRtl = heroLayout.textAlignment === 'right';
    const sectionX = isRtl ? 930 : 92;

    return [
      Group([
        Rectangle({ color: '#FFF8EC', width: 1920, height: 1080 }),
        Rectangle({
          color: '#DCEFE8',
          width: heroLayout.imageWidth + 26,
          height: 410,
          opacity: 0.72,
          translation: [heroLayout.imageX - 13, 116],
        }),
        Image({
          id: 'lumenLanguageHeroImage',
          imageUri: 'cachefs:/hosanna-assets/lumen-wow/images/lumen-language/hero-explorers.png',
          loadSync: true,
          loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
          width: heroLayout.imageWidth,
          height: 390,
          translation: [heroLayout.imageX, 126],
        }),
        Rectangle({
          color: '#F07B56',
          width: 82,
          height: 8,
          translation: [isRtl ? heroLayout.copyX + heroLayout.copyWidth - 82 : heroLayout.copyX, 145],
        }),
        Label({
          text: this.appConfig.get<string>('locale.lumenLanguage.hero.eyebrow'),
          fontKey: fonts.small,
          color: '#B85238',
          width: heroLayout.copyWidth,
          height: 38,
          horizontalAlignment: heroLayout.textAlignment,
          translation: [heroLayout.copyX, 158],
        }),
        ...this.buildHeroTitle(heroLayout, fonts.display),
        Label({
          text: this.appConfig.get<string>('locale.lumenLanguage.hero.body'),
          fontKey: fonts.body,
          color: '#53625B',
          width: heroLayout.copyWidth,
          height: 106,
          wrap: true,
          maxLines: 3,
          horizontalAlignment: heroLayout.textAlignment,
          translation: [heroLayout.copyX, heroLayout.usesVerticalText ? 238 : 354],
        }),
        Label({
          text: this.appConfig.get<string>('locale.lumenLanguage.sectionTitle'),
          fontKey: fonts.heading,
          color: '#24332D',
          width: 900,
          height: 52,
          horizontalAlignment: isRtl ? 'right' : 'left',
          translation: [sectionX, 550],
        }),
        Label({
          text: this.appConfig.get<string>('locale.lumenLanguage.sectionMeta'),
          fontKey: fonts.small,
          color: '#6F7B75',
          width: 900,
          height: 34,
          horizontalAlignment: isRtl ? 'left' : 'right',
          translation: [isRtl ? 92 : 928, 562],
        }),
        Rectangle({ color: '#E8DAC3', width: 1736, height: 2, translation: [92, 606] }),
        CollectionView({
          id: collectionId,
          dataSource: this.dataSource,
          readingDirection: getLumenLanguageReadingDirection(
            this.appConfig,
            this.locale
          ),
          rowSpacing: 0,
          viewportHeight: 386,
          width: 1920,
          height: 386,
          clippingRect: [0, 0, 1920, 386],
          translation: [0, 630],
        } as CollectionViewState & {
          readingDirection: LumenLanguageReadingDirection;
        })
          .onItemSelected((event) => this.openDetails(event))
          .nextFocusMap({ up: selectorId })
          .isInitialFocus(),
        buildLumenLanguageTopBar({
          appConfig: this.appConfig,
          locale: this.locale,
          selectorId,
          nextFocusDownId: collectionId,
          onSelectionChange: (event) => this.selectLocale(event),
        }),
        Label({
          text: this.appConfig.get<string>('locale.lumenLanguage.footer'),
          fontKey: fonts.small,
          color: '#7B817D',
          width: 1736,
          height: 30,
          horizontalAlignment: isRtl ? 'right' : 'left',
          translation: [92, 1018],
        }),
      ]),
    ];
  }

  override onFirstAppear(): void {
    super.onFirstAppear();
    if (this.localeSubscriptionId === 0) {
      this.localeSubscriptionId = subscribeToLumenLanguageLocaleChanges(this.appConfig, (event) => {
        this.locale = normalizeLumenLanguageLocale(event.locale);
        this.rebuildDataSource();
      });
    }
    this.openLaunchStoryIfRequested();
  }

  protected override handleDeviceMetricsDidChange(event: HosannaDeviceMetricsChangeEvent): void {
    if (!this.didInitialize) {
      super.handleDeviceMetricsDidChange(event);
      return;
    }
    this.rebuildDataSource();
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

  private buildHeroTitle(
    heroLayout: ReturnType<typeof resolveLumenLanguageHeroLayout>,
    fontKey: string
  ): ViewStruct<ViewState>[] {
    if (heroLayout.usesVerticalText) {
      return buildLumenLanguageVerticalHeroTitle({
        idPrefix: 'lumenLanguageJapaneseVerticalHeroTitle',
        text: this.appConfig.translate('locale.lumenLanguage.hero.verticalTitle'),
        fontKey,
        color: '#24332D',
        translation: [1664, 136],
        cellSize: [68, 62],
        glyphSpacing: 2,
        columnSpacing: 10,
        maxGlyphsPerColumn: 6,
      });
    }
    return [Label({
      id: 'lumenLanguageHorizontalHeroTitle',
      text: this.appConfig.get<string>('locale.lumenLanguage.hero.title'),
      fontKey,
      color: '#24332D',
      width: heroLayout.copyWidth,
      height: 166,
      wrap: true,
      maxLines: 2,
      horizontalAlignment: heroLayout.textAlignment,
      translation: [heroLayout.copyX, heroLayout.titleY],
    })];
  }

  private ensureInitialized(): void {
    if (this.didInitialize) {
      return;
    }
    this.didInitialize = true;
    registerLumenLanguageStyles(this.appConfig as AppConfig);
    this.locale = normalizeLumenLanguageLocale(this.locale);
    if (getLumenLanguageLocale(this.appConfig, this.locale) !== this.locale) {
      this.appConfig.setLocale(this.locale);
    }
    this.rebuildDataSource(false);
  }

  private selectLocale(event: ComboBoxEvent): void {
    const nextLocale = LUMEN_LANGUAGE_LOCALES[event.index];
    if (nextLocale && nextLocale !== this.locale) {
      this.appConfig.setLocale(nextLocale);
      if (this.localeSubscriptionId === 0) {
        this.locale = nextLocale;
        this.rebuildDataSource();
      }
    }
  }

  private rebuildDataSource(invalidate = true): void {
    this.dataSource = new CollectionViewDataSource(this.buildRows());
    this.collectionVersion++;
    if (invalidate) {
      this.viewManager.forceInvalidateViewState(this);
      this.viewManager.invalidateViewLayout(this);
    }
  }

  private openDetails(event: CollectionViewEvent): void {
    if (event.itemIndex === undefined) {
      return;
    }
    const stories = this.buildRows()[0]?.items ?? [];
    const story = stories[event.itemIndex] as { id?: LumenLanguageStoryId } | undefined;
    if (!story?.id) {
      return;
    }
    this.pushDetails(story.id);
  }

  private openLaunchStoryIfRequested(): void {
    if (this.didOpenLaunchStory) {
      return;
    }
    this.didOpenLaunchStory = true;
    const app = AppUtils.resolve<{ launchArgs?: Record<string, unknown> }>('app', false);
    const storyId = app?.launchArgs?.lumenLanguageStory;
    if (storyId === 'bakery' || storyId === 'library' || storyId === 'garden' || storyId === 'market') {
      setTimeout(() => this.pushDetails(storyId), 350);
    }
  }

  private pushDetails(storyId: LumenLanguageStoryId): void {
    this.present(LumenLanguageDetailsPage({
      id: `lumenLanguageDetails_${storyId}`,
      locale: this.locale,
      storyId,
    }));
  }

  private buildRows(): ReturnType<typeof buildLumenLanguageRows> {
    return buildLumenLanguageRows(
      this.appConfig,
      this.locale,
      getLumenLanguageReadingDirection(this.appConfig, this.locale)
    );
  }
}
