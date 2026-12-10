import { state } from '@hs-src/hosanna-ui/lib/decorators';
import { IAggregateView } from '@hs-src/hosanna-ui/views/aggregate-views/IAggregateView';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { SGImageLoadDisplayMode } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { LoadingSpinner } from '../../controls/LoadingSpinner';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import {
  ensureLumenWowAssetBundle,
  lumenWowAssetPath,
} from './LumenWowAssetBundle';
import { SafeAreaPresentation } from '@hs-src/hosanna-ui/views/screens/SafeAreaScreen';

type PendingAppearance = 'none' | 'first' | 'again';

const LUMEN_FULL_BLEED_HEADER_ASSETS: Record<string, string> = {
  'lumen-ai-search': 'images/collection-view-wow/backdrops/forest-whispers.jpg',
  'lumen-atmospheric-rows': 'images/collection-view-wow/backdrops/aurora-coast.jpg',
  'lumen-collection-journey-hybrid-floating': 'images/collection-view-wow/backdrops/aurora-coast.jpg',
  'lumen-collection-journey': 'images/collection-view-wow/backdrops/aurora-coast.jpg',
  // The night-market scene gives native white status icons reliable contrast
  // without turning the pale landing-page hero into a muddy grey strip.
  'lumen-language-showcase': 'images/lumen-language/story-lantern-market.png',
  'lumen-masked-worlds': 'images/collection-view-wow/masked-worlds/cloud-monastery.jpg',
  'lumen-motion-theatre': 'images/collection-view-wow/motion/sintel-dragonflight.jpg',
  'lumen-row-focus-journey': 'images/collection-view-wow/backdrops/aurora-coast.jpg',
  'lumen-season-picker': 'images/collection-view-wow/cards/landscape/aurora-coast.jpg',
  'lumen-season-story': 'images/collection-view-wow/backdrops/forest-whispers.jpg',
  'lumen-sticky-sort-grid': 'images/collection-view-wow/backdrops/ocean-luminescence.jpg',
  'lumen-text-to-speech-showcase': 'images/collection-view-wow/backdrops/aurora-coast.jpg',
};

export function resolveLumenFullBleedHeaderImageUri(bundleName: string): string {
  const assetPath = LUMEN_FULL_BLEED_HEADER_ASSETS[bundleName];
  return assetPath
    ? lumenWowAssetPath(assetPath)
    : 'pkg:/assets/images/wow-samples/previews/atmospheric-browsing.png';
}

export function getLumenBundleLoadErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (error && typeof error === 'object') {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string') {
      return message;
    }
  }
  return String(error);
}

/**
 * Owns lazy asset loading for every top-level LUMEN sample. Derived screens do
 * not build content-backed rows until onBundleLoaded runs.
 */
export abstract class BaseLumenScreenView<
  T extends ViewState,
> extends BaseExampleScreenView<T> {
  protected override showUniversalBackButton = false;
  protected override safeAreaPresentation = SafeAreaPresentation.FullBleed;

  @state protected isBundleLoaded = false;
  @state protected bundleLoadError = '';

  protected abstract readonly bundleName: string;

  private bundleLoadStarted = false;
  private bundleLoadAttempt = 0;
  private pendingAppearance: PendingAppearance = 'none';
  private pendingAggregateView: IAggregateView | undefined;

  
  protected override decorateViews(
    views: ViewStruct<ViewState>[] | undefined,
    isSkeletonMode: boolean
  ): ViewStruct<ViewState>[] | undefined {
    if (!views) {
      return undefined;
    }

    const viewportWidth = this.getRigDesignWidth();
    const viewportHeight = this.getRigDesignHeight();
    const headerHeight = Math.min(
      viewportHeight,
      Math.max(180, Math.round(viewportHeight * (0.42)))
    );
    const fullBleedViews: ViewStruct<ViewState>[] = [
      Group([
        Rectangle({
          id: 'lumenFullBleedBackground',
          color: '#02070D',
          width: viewportWidth,
          height: viewportHeight,
        }),
        Image({
          id: 'lumenFullBleedHeaderImage',
          imageUri: resolveLumenFullBleedHeaderImageUri(this.bundleName),
          loadDisplayMode: SGImageLoadDisplayMode.ScaleToZoom,
          width: viewportWidth,
          height: headerHeight,
        }).hidden(!this.isBundleLoaded),
        Rectangle({
          id: 'lumenFullBleedHeaderWash',
          color: '#02070D',
          opacity: this.isBundleLoaded ? 0.38 : 0.72,
          width: viewportWidth,
          height: headerHeight,
        }),
        Group(views)
          .id('lumenViewportContent')
          .width(viewportWidth)
          .height(viewportHeight),
      ])
        .id('lumenFullBleedScreenRoot')
        .width(viewportWidth)
        .height(viewportHeight),
    ];

    return super.decorateViews(fullBleedViews, isSkeletonMode);
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    if (this.isBundleLoaded) {
      return this.getLoadedViews();
    }
    return this.getLoadingViews();
  }

  protected abstract getLoadedViews(): ViewStruct<ViewState>[];

  /** Build rows and other cache-backed state here, before loaded views render. */
  protected onBundleLoaded(): void {}

  override onDidAddToAggregateView(view: IAggregateView): void {
    super.onDidAddToAggregateView(view);
    this.startBundleLoad();
  }

  override onDidAppearInAggregateView(view: IAggregateView): void {
    if (this.isBundleLoaded) {
      super.onDidAppearInAggregateView(view);
      return;
    }
    this.pendingAppearance = 'first';
    this.pendingAggregateView = view;
  }

  override onDidReappearInAggregateView(view: IAggregateView): void {
    if (this.isBundleLoaded) {
      super.onDidReappearInAggregateView(view);
      return;
    }
    this.pendingAppearance = 'again';
    this.pendingAggregateView = view;
  }

  override onDidRemoveFromAggregateView(view: IAggregateView): void {
    this.bundleLoadAttempt++;
    this.bundleLoadStarted = false;
    this.pendingAppearance = 'none';
    this.pendingAggregateView = undefined;
    super.onDidRemoveFromAggregateView(view);
  }

  override onWillReuse(): void {
    this.bundleLoadAttempt++;
    this.bundleLoadStarted = false;
    this.isBundleLoaded = false;
    this.bundleLoadError = '';
    this.pendingAppearance = 'none';
    this.pendingAggregateView = undefined;
    super.onWillReuse();
  }

  private startBundleLoad(): void {
    if (this.bundleLoadStarted || this.isBundleLoaded) {
      return;
    }
    this.bundleLoadStarted = true;
    this.bundleLoadError = '';
    this.bundleLoadAttempt++;
    const attempt = this.bundleLoadAttempt;

    ensureLumenWowAssetBundle(this.bundleName).then(
      () => {
        if (attempt !== this.bundleLoadAttempt) {
          return;
        }
        try {
          this.onBundleLoaded();
          this.isBundleLoaded = true;
          this.finishPendingAppearance();
        } catch (error) {
          this.applyBundleLoadError(error);
        }
      },
      (error: unknown) => {
        if (attempt === this.bundleLoadAttempt) {
          this.applyBundleLoadError(error);
        }
      }
    );
  }

  private applyBundleLoadError(error: unknown): void {
    this.bundleLoadStarted = false;
    this.bundleLoadError = getLumenBundleLoadErrorMessage(error);
  }

  private retryBundleLoad(): void {
    this.bundleLoadStarted = false;
    this.startBundleLoad();
  }

  private finishPendingAppearance(): void {
    const view = this.pendingAggregateView;
    const appearance = this.pendingAppearance;
    this.pendingAggregateView = undefined;
    this.pendingAppearance = 'none';
    if (!view) {
      return;
    }
    if (appearance === 'first') {
      super.onDidAppearInAggregateView(view);
    } else if (appearance === 'again') {
      super.onDidReappearInAggregateView(view);
    }
  }

  private getLoadingViews(): ViewStruct<ViewState>[] {
    const width =1920;
    const height =1080;
    const contentWidth = Math.min(720, Math.max(280, width - 48));
    const contentX = Math.round((width - contentWidth) / 2);
    const centerY = Math.round(height / 2);
    const hasError = this.bundleLoadError.length > 0;

    return [
      Group([
        Rectangle({ color: '#050A10', width, height }),
        LoadingSpinner({
          id: 'lumenBundleLoadingSpinner',
          active: !hasError,
          width: 70,
          height: 70,
        }).translation([Math.round((width - 70) / 2), centerY - 76]),
        Label({
          id: 'lumenBundleLoadingLabel',
          text: hasError
            ? 'LUMEN could not load its visual world.'
            : 'Loading the LUMEN visual world...',
          color: '#F2F7FA',
          width: contentWidth,
          height: 54,
          fontKey: '~theme.fonts.heading-32',
          horizontalAlignment: 'center',
          translation: [contentX, centerY + 16],
        }),
        Label({
          id: 'lumenBundleLoadingError',
          text: this.bundleLoadError,
          color: '#FFFFFF99',
          width: contentWidth,
          height: 72,
          fontKey: '~theme.fonts.text-regular-16',
          horizontalAlignment: 'center',
          wrap: true,
          translation: [contentX, centerY + 72],
        }).hidden(!hasError),
        Button({
          id: 'lumenBundleRetryButton',
          text: 'Try again',
          width: 220,
          height: 56,
        })
          .translation([Math.round((width - 220) / 2), centerY + 152])
          .hidden(!hasError)
          .isInitialFocus()
          .onClick(() => this.retryBundleLoad()),
      ]),
    ];
  }
}
