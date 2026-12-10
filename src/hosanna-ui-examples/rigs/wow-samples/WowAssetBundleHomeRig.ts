// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { WowAssetBundleHomeRigViewStruct, WowAssetBundleHomeRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/WowAssetBundleHomeRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { WowAssetBundleHomeRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/WowAssetBundleHomeRig-generated-struct';

export { WowAssetBundleHomeRigViewStruct, WowAssetBundleHomeRig };

import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';
import { AssetBundleManifest } from '@hs-src/hosanna-bridge-core/assets/AssetBundleTypes';
import { inject, injectBuildConfig } from '@hs-src/hosanna-bridge-core/decorators';
import { TimerService } from '@hs-src/hosanna-bridge-core/TimerService';
import {
  SGHorizontalAlignment,
  SGImageLoadDisplayMode,
  SGVerticalAlignment,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { AssetBundleManager } from '@hs-src/hosanna-ui/lib/assets/AssetBundleManager';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { LoadingSpinner } from '../../controls/LoadingSpinner';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import {
  buildWowAssetBundleArgs,
  getWowAssetBundleSkin,
  getWowAssetBundleTheme,
  WOW_ASSET_BUNDLE_THEMES,
  WOW_ASSET_INITIAL_SKIN,
  WowAssetBundleLayout,
  WowAssetBundleSkin,
} from './WowAssetBundleThemes';

interface ReadyWowAssetBundle {
  themeId: string;
  skin: WowAssetBundleSkin;
  fontPath: string;
  heroPath: string;
  storyPaths: string[];
  downloadedCount: number;
}

@view('WowAssetBundleHomeRig')
export class WowAssetBundleHomeRigView extends BaseExampleScreenView<WowAssetBundleHomeRigState> {
  @inject() private timerService!: TimerService;
  @injectBuildConfig('serverIp') private serverIp?: string;

  @state private activeThemeId = 'theme-1';
  @state private requestedThemeId = 'theme-1';
  @state private activeMenuIndex = 0;
  @state private skin: WowAssetBundleSkin = WOW_ASSET_INITIAL_SKIN;
  @state private fontPath = '';
  @state private heroUri = '';
  @state private storyUris: string[] = ['', '', ''];
  @state private isLoading = true;
  @state private status = 'CONNECTING TO THE VITE ASSET SERVER';
  @state private errorMessage = '';
  @state showDeveloperBadge = true;

  protected override showUniversalBackButton = false;

  private didStart = false;
  private requestId = 0;
  private completionTimer = 0;

  override onAppear(): void {
    super.onAppear();
    if (!this.didStart) {
      this.didStart = true;
      this.loadTheme('theme-1', false);
    }
  }

  override onDisappear(): void {
    this.requestId++;
    this.clearCompletionTimer();
    super.onDisappear();
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const home = this.skin.layout === 'editorial'
      ? this.buildEditorialHome()
      : this.skin.layout === 'dock'
        ? this.buildDockHome()
        : this.buildRailHome();

    return [
      Group([
        home,
        ...(this.errorMessage ? [this.buildErrorBanner()] : []),
        ...(this.isLoading ? [this.buildLoadingOverlay()] : []),
      ]),
    ];
  }

  protected override getInitialFocusId(): string {
    return 'wowAssetPrimary_0';
  }

  private buildRailHome(): ViewStruct<ViewState> {
    return Group([
      this.buildBackdrop(),
      Rectangle({ color: this.skin.overlay, width: 560, height: 1080 }),
      Rectangle({ color: this.skin.accent, width: 5, height: 900, translation: [520, 90] }),
      Label({
        text: '01',
        color: this.skin.accent,
        fontKey: this.font(64),
        width: 140,
        height: 78,
        translation: [72, 54],
      }),
      Label({
        text: this.skin.brand,
        color: this.skin.foreground,
        fontKey: this.font(22),
        width: 330,
        height: 38,
        translation: [170, 77],
      }),
      Label({
        text: this.skin.edition,
        color: this.skin.muted,
        fontKey: this.font(14),
        width: 360,
        height: 28,
        translation: [72, 148],
      }),
      VGroup(this.buildPrimaryMenu('rail', 390, 62))
        .itemSpacing(14)
        .translation([72, 250]),
      Label({
        text: 'LOAD VISUAL SYSTEM',
        color: this.skin.muted,
        fontKey: this.font(13),
        width: 360,
        height: 28,
        translation: [72, 733],
      }),
      HGroup(this.buildThemeMenu('rail', 130, 54))
        .itemSpacing(10)
        .translation([72, 770]),
      Label({
        text: this.skin.eyebrow,
        color: this.skin.accent,
        fontKey: this.font(15),
        width: 840,
        height: 32,
        translation: [610, 118],
      }),
      Label({
        text: this.skin.title,
        color: this.skin.foreground,
        fontKey: this.font(80),
        width: 780,
        height: 210,
        wrap: true,
        maxLines: 2,
        translation: [602, 167],
      }),
      Label({
        text: this.skin.description,
        color: this.skin.foreground,
        opacity: 0.82,
        fontKey: this.font(19),
        width: 700,
        height: 118,
        wrap: true,
        maxLines: 4,
        translation: [610, 400],
      }),
      this.buildCta('rail', [610, 540], 390),
      ...this.buildStoryCards([610, 720], 370, 214, 24, true),
      this.buildBundleBadge([72, 958], 400),
    ]);
  }

  private buildEditorialHome(): ViewStruct<ViewState> {
    return Group([
      this.buildBackdrop(),
      Rectangle({ color: this.skin.overlay, width: 1920, height: 330 }),
      Rectangle({
        color: this.skin.surface,
        opacity: 0.86,
        width: 780,
        height: 510,
        translation: [0, 228],
      }),
      Rectangle({ color: this.skin.surface, width: 1920, height: 116 }),
      Label({
        text: this.skin.brand,
        color: this.skin.foreground,
        fontKey: this.font(38),
        width: 260,
        height: 54,
        translation: [84, 31],
      }),
      HGroup(this.buildPrimaryMenu('editorial', 185, 58))
        .itemSpacing(14)
        .translation([390, 28]),
      HGroup(this.buildThemeMenu('editorial', 130, 58))
        .itemSpacing(10)
        .translation([1425, 28]),
      Rectangle({ color: this.skin.accent, width: 1750, height: 3, translation: [84, 112] }),
      Label({
        text: this.skin.edition,
        color: this.skin.muted,
        fontKey: this.font(15),
        width: 600,
        height: 30,
        translation: [86, 152],
      }),
      Label({
        text: this.skin.eyebrow,
        color: this.skin.accent,
        fontKey: this.font(16),
        width: 760,
        height: 34,
        translation: [86, 210],
      }),
      Label({
        text: this.skin.title,
        color: this.skin.foreground,
        fontKey: this.font(72),
        width: 790,
        height: 190,
        wrap: true,
        maxLines: 2,
        translation: [82, 254],
      }),
      Label({
        text: this.skin.description,
        color: this.skin.foreground,
        fontKey: this.font(21),
        width: 690,
        height: 124,
        wrap: true,
        maxLines: 4,
        translation: [88, 478],
      }),
      this.buildCta('editorial', [88, 620], 430),
      ...this.buildStoryCards([800, 690], 330, 214, 28, false),
      this.buildBundleBadge([88, 1006], 760),
    ]);
  }

  private buildDockHome(): ViewStruct<ViewState> {
    return Group([
      this.buildBackdrop(),
      Rectangle({ color: this.skin.overlay, width: 1920, height: 1080 }),
      Rectangle({ color: this.skin.accent, width: 58, height: 10, translation: [80, 61] }),
      Label({
        text: this.skin.brand,
        color: this.skin.foreground,
        fontKey: this.font(30),
        width: 420,
        height: 45,
        translation: [158, 43],
      }),
      Label({
        text: this.skin.edition,
        color: this.skin.muted,
        fontKey: this.font(14),
        width: 460,
        height: 28,
        translation: [82, 102],
      }),
      Label({
        text: this.skin.eyebrow,
        color: this.skin.accent,
        fontKey: this.font(15),
        width: 760,
        height: 30,
        translation: [82, 196],
      }),
      Label({
        text: this.skin.title,
        color: this.skin.foreground,
        fontKey: this.font(72),
        width: 860,
        height: 194,
        wrap: true,
        maxLines: 2,
        translation: [74, 238],
      }),
      Label({
        text: this.skin.description,
        color: this.skin.foreground,
        fontKey: this.font(19),
        width: 660,
        height: 110,
        wrap: true,
        maxLines: 4,
        translation: [82, 462],
      }),
      this.buildCta('dock', [82, 600], 420),
      ...this.buildStoryCards([890, 590], 290, 188, 24, true),
      Group([
        Rectangle({ color: this.skin.surface, width: 1640, height: 126 }),
        HGroup(this.buildPrimaryMenu('dock', 190, 70))
          .itemSpacing(12)
          .translation([34, 28]),
        Rectangle({ color: '#FFFFFF38', width: 2, height: 68, translation: [665, 29] }),
        Label({
          text: 'VISUAL SYSTEM',
          color: this.skin.muted,
          fontKey: this.font(12),
          width: 180,
          height: 24,
          translation: [700, 7],
        }),
        HGroup(this.buildThemeMenu('dock', 170, 70))
          .itemSpacing(12)
          .translation([700, 28]),
        this.buildBundleBadge([1240, 13], 360),
      ]).translation([140, 910]),
    ]);
  }

  private buildBackdrop(): ViewStruct<ViewState> {
    return Group([
      Rectangle({ color: '#07080B', width: 1920, height: 1080 }),
      Image({
        imageUri: this.heroUri,
        loadSync: true,
        loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
        width: 1920,
        height: 1080,
      }).visible(this.heroUri !== ''),
    ]);
  }

  private buildPrimaryMenu(
    layout: WowAssetBundleLayout,
    width: number,
    height: number
  ): ViewStruct<ViewState>[] {
    return this.skin.menu.map((label, index) => Button({
      id: `wowAssetPrimary_${index}`,
      text: layout === 'rail' ? `0${index + 1}  /  ${label}` : label,
      width,
      height,
      isActive: !this.isLoading,
      isSelected: index === this.activeMenuIndex,
      titleFontKey: this.font(layout === 'rail' ? 20 : 18),
    })
      .styleKey(this.menuStyle(layout))
      .onFocus(() => {
        this.activeMenuIndex = index;
      })
      .onClick(() => {
        this.activeMenuIndex = index;
      }));
  }

  private buildThemeMenu(
    layout: WowAssetBundleLayout,
    width: number,
    height: number
  ): ViewStruct<ViewState>[] {
    return WOW_ASSET_BUNDLE_THEMES.map((theme) => Button({
      id: `wowAssetTheme_${theme.id}`,
      text: theme.label,
      width,
      height,
      isActive: !this.isLoading,
      isSelected: theme.id === this.activeThemeId,
      titleFontKey: this.font(layout === 'editorial' ? 16 : 15),
    })
      .styleKey(this.menuStyle(layout))
      .onClick(() => this.loadTheme(theme.id, true)));
  }

  private buildCta(
    layout: WowAssetBundleLayout,
    translation: [number, number],
    width: number
  ): ViewStruct<ViewState> {
    return Button({
      id: 'wowAssetCta',
      text: this.skin.cta,
      width,
      height: 64,
      isActive: !this.isLoading,
      titleFontKey: this.font(17),
    })
      .styleKey(this.menuStyle(layout))
      .translation(translation)
      .onClick(() => {
        this.status = 'HOME-PAGE INTERACTION READY';
      });
  }

  private buildStoryCards(
    translation: [number, number],
    width: number,
    height: number,
    gap: number,
    darkCopy: boolean
  ): ViewStruct<ViewState>[] {
    return this.skin.stories.map((story, index) => Group([
      Rectangle({ color: this.skin.accent, width, height }),
      Image({
        imageUri: this.storyUris[index] ?? '',
        loadSync: true,
        loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
        width: width - 4,
        height: height - 4,
        translation: [2, 2],
      }).visible((this.storyUris[index] ?? '') !== ''),
      Rectangle({
        color: darkCopy ? '#020309D9' : this.skin.surface,
        width: width - 4,
        height: 68,
        translation: [2, height - 70],
      }),
      Label({
        text: story.title,
        color: this.skin.foreground,
        fontKey: this.font(17),
        width: width - 30,
        height: 28,
        translation: [16, height - 64],
      }),
      Label({
        text: story.meta,
        color: darkCopy ? this.skin.accent : this.skin.muted,
        fontKey: this.font(12),
        width: width - 30,
        height: 22,
        translation: [16, height - 34],
      }),
    ]).translation([
      translation[0] + index * (width + gap),
      translation[1],
    ]));
  }

  private buildBundleBadge(
    translation: [number, number],
    width: number
  ): ViewStruct<ViewState> {
    return Label({
      text: this.status,
      color: this.skin.muted,
      fontKey: this.font(12),
      width,
      height: 30,
      horizontalAlignment: SGHorizontalAlignment.Left,
      verticalAlignment: SGVerticalAlignment.Center,
      translation,
    });
  }

  private buildLoadingOverlay(): ViewStruct<ViewState> {
    const requestedTheme = getWowAssetBundleTheme(this.requestedThemeId);
    return Group([
      Rectangle({ color: '#02030AEF', width: 1920, height: 1080 }),
      Rectangle({ color: '#FFFFFF1F', width: 500, height: 1, translation: [710, 414] }),
      LoadingSpinner({ id: 'wowAssetLoadingSpinner', active: true })
        .translation([925, 460]),
      Label({
        text: `LOADING ${requestedTheme.label}`,
        color: '#FFFFFF',
        fontKey: 'pkg:/assets/fonts/Poppins-SemiBold.ttf,28',
        width: 700,
        height: 48,
        horizontalAlignment: SGHorizontalAlignment.Center,
        translation: [610, 565],
      }),
      Label({
        text: this.status,
        color: '#AAB6C2',
        fontKey: 'pkg:/assets/fonts/Poppins-Medium.ttf,16',
        width: 1000,
        height: 36,
        horizontalAlignment: SGHorizontalAlignment.Center,
        translation: [460, 620],
      }),
      Label({
        text: 'SKIN.JSON  /  DISPLAY.TTF  /  HERO.JPG  /  3 STORY IMAGES',
        color: '#66717C',
        fontKey: 'pkg:/assets/fonts/Poppins-Medium.ttf,13',
        width: 1000,
        height: 30,
        horizontalAlignment: SGHorizontalAlignment.Center,
        translation: [460, 673],
      }),
      Rectangle({ color: '#FFFFFF1F', width: 500, height: 1, translation: [710, 730] }),
    ]);
  }

  private buildErrorBanner(): ViewStruct<ViewState> {
    return Group([
      Rectangle({ color: '#7D1724F2', width: 1280, height: 76 }),
      Label({
        text: this.errorMessage,
        color: '#FFFFFF',
        fontKey: 'pkg:/assets/fonts/Poppins-Medium.ttf,17',
        width: 1220,
        height: 76,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [28, 0],
      }),
    ]).translation([320, 28]);
  }

  private loadTheme(themeId: string, forceDownload: boolean): void {
    const definition = getWowAssetBundleTheme(themeId);
    const requestId = ++this.requestId;
    this.clearCompletionTimer();
    this.requestedThemeId = themeId;
    this.isLoading = true;
    this.errorMessage = '';
    this.status = `DOWNLOADING ${definition.label} FROM ${this.serverIp ?? 'UNCONFIGURED HOST'}`;

    let args;
    try {
      args = buildWowAssetBundleArgs(themeId, this.serverIp, forceDownload);
    } catch (reason) {
      this.failThemeLoad(requestId, reason);
      return;
    }

    this.assetBundleManager().ensureBundle(args)
      .then((manifest) => {
        if (requestId !== this.requestId) return;
        this.readyPath(manifest, 'skin');
        const ready: ReadyWowAssetBundle = {
          themeId,
          skin: getWowAssetBundleSkin(themeId),
          fontPath: this.readyPath(manifest, 'font'),
          heroPath: this.readyPath(manifest, 'hero'),
          storyPaths: [
            this.readyPath(manifest, 'story-1'),
            this.readyPath(manifest, 'story-2'),
            this.readyPath(manifest, 'story-3'),
          ],
          downloadedCount: manifest.downloadedKeys.length,
        };
        this.status = `APPLYING ${definition.label} VISUAL SYSTEM`;
        this.completionTimer = this.timerService.setTimeout(
          () => this.applyReadyTheme(requestId, ready),
          360
        );
      })
      .catch((reason) => this.failThemeLoad(requestId, reason));
  }

  private applyReadyTheme(requestId: number, ready: ReadyWowAssetBundle): void {
    if (requestId !== this.requestId) return;
    this.completionTimer = 0;
    this.fontPath = ready.fontPath;
    this.heroUri = ready.heroPath;
    this.storyUris = ready.storyPaths;
    this.skin = ready.skin;
    this.activeThemeId = ready.themeId;
    this.activeMenuIndex = 0;
    this.status = `BUNDLE READY  /  ${ready.downloadedCount} DOWNLOADED  /  6 ASSETS ACTIVE`;
    this.isLoading = false;
    this.completionTimer = this.timerService.setTimeout(() => {
      this.completionTimer = 0;
      this.setFocusedSubview(`wowAssetTheme_${ready.themeId}`);
    }, 60);
  }

  private failThemeLoad(requestId: number, reason: unknown): void {
    if (requestId !== this.requestId) return;
    this.clearCompletionTimer();
    this.requestedThemeId = this.activeThemeId;
    this.status = 'ASSET BUNDLE LOAD FAILED';
    this.errorMessage = `Could not load theme from the Vite server: ${String(
      (reason as { message?: string }).message ?? reason
    )}`;
    this.isLoading = false;
  }

  private readyPath(manifest: AssetBundleManifest, key: string): string {
    const asset = manifest.assets[key];
    if (!asset || asset.state !== 'ready') {
      throw new Error(`Bundle ${manifest.bundleId} did not deliver ${key}`);
    }
    return asset.path;
  }

  private font(size: number): string {
    return this.fontPath
      ? `${this.fontPath},${size}`
      : `pkg:/assets/fonts/Montserrat-Black.ttf,${size}`;
  }

  private menuStyle(layout: WowAssetBundleLayout): string {
    if (layout === 'editorial') return 'controls.Button.wowAssetEditorial';
    if (layout === 'dock') return 'controls.Button.wowAssetDock';
    return 'controls.Button.wowAssetRail';
  }

  private clearCompletionTimer(): void {
    if (this.completionTimer !== 0) {
      this.timerService.clearTimeout(this.completionTimer);
      this.completionTimer = 0;
    }
  }

  private assetBundleManager(): AssetBundleManager {
    return AppUtils.resolve<AssetBundleManager>('assetBundleManager');
  }
}
