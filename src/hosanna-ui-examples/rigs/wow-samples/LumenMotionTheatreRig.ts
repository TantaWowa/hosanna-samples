// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenMotionTheatreRigViewStruct, LumenMotionTheatreRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenMotionTheatreRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenMotionTheatreRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenMotionTheatreRig-generated-struct';

export { LumenMotionTheatreRigViewStruct, LumenMotionTheatreRig };

import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import {
  ISGNVideo,
  SGImageLoadDisplayMode,
  VideoState,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import {
  CollectionView,
  CollectionViewEvent,
  CollectionViewLayoutSettledEvent,
  CollectionViewView,
} from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import {
  TriggerEntry,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import {
  ViewFragmentCallbackHandler,
  ViewFragmentCallbackType,
} from '@hs-src/hosanna-ui/views/lib/AppConfig';
import { IViewFragmentProvider } from '@hs-src/hosanna-ui/views/lib/ViewFragmentProvider';
import { HosannaViewAnimator } from '@hs-src/hosanna-ui/lib/animation';
import { Group, GroupView } from '@hs-src/hosanna-ui/views/groups/Group';
import { Mask, MaskView } from '@hs-src/hosanna-ui/views/groups/Mask';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image, ImageView } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label, LabelView } from '@hs-src/hosanna-ui/views/primitives/Label';
import {
  Rectangle,
  RectangleView,
} from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { Shape } from '@hs-src/hosanna-ui/views/primitives/Shape';
import { BaseLumenScreenView } from './BaseLumenScreen';
import {
  buildLumenWowRows,
  LumenWowDataSourceRow,
  LumenWowItem,
  loadLumenWowContent,
} from './LumenWowContent';
import {
  claimLumenVideoForPresentation,
  configureLumenVideoCell,
  getLumenVideoForIndices,
  LUMEN_VIDEO_DATA_CALLBACK,
  LUMEN_VIDEO_UNMOUNT_CALLBACK,
  playLumenFocusedPreviewAfterDwell,
  releaseLumenVideoFromPresentation,
  releaseLumenVideoCell,
  stopAllRenderedLumenPreviews,
  stopLumenBlurredPreview,
} from './LumenVideoCellCallbacks';
import {
  captureLumenVideoOrigin,
  LumenVideoOrigin,
  moveLumenVideoToStage,
  restoreLumenVideoToOrigin,
} from './LumenVideoPresentation';
import {
  createLumenResponsiveLayout,
  LumenResponsiveLayout,
  
} from './LumenResponsiveLayout';

const LUMEN_PREVIEW_WIDTH = 1280;
const LUMEN_PREVIEW_HEIGHT = 720;
const LUMEN_PREVIEW_X = 320;
const LUMEN_PREVIEW_Y = 108;
const LUMEN_FULLSCREEN_SCALE = 1.5;
const LUMEN_PREVIEW_OPEN_DURATION_MS = 240;
const LUMEN_PREVIEW_CLOSE_DURATION_MS = 208;
const LUMEN_FULLSCREEN_ENTER_DURATION_MS = 192;
const LUMEN_FULLSCREEN_EXIT_DURATION_MS = 192;

type LumenPresentationMode =
  | 'cell'
  | 'opening'
  | 'preview'
  | 'enteringFullscreen'
  | 'fullscreen'
  | 'leavingFullscreen'
  | 'closing';

interface LumenActivePresentation {
  video: ISGNVideo;
  origin: LumenVideoOrigin;
}

interface LumenPresentationGeometry {
  screenWidth: number;
  screenHeight: number;
  previewWidth: number;
  previewHeight: number;
  previewX: number;
  previewY: number;
  fullscreenWidth: number;
  fullscreenHeight: number;
  fullscreenX: number;
  fullscreenY: number;
  fullscreenScale: [number, number];
  chromeX: number;
  chromeY: number;
  compact: boolean;
}

@view('LumenMotionTheatreRig')
export class LumenMotionTheatreRigView extends BaseLumenScreenView<LumenMotionTheatreRigState> {
  protected readonly bundleName = 'lumen-motion-theatre';

  @state private dataSource = new CollectionViewDataSource([]);

  @inject() private viewFragmentProvider!: IViewFragmentProvider;

  private presentationMode: LumenPresentationMode = 'cell';
  private activePresentation?: LumenActivePresentation;
  private presentationAnimator?: HosannaViewAnimator;
  private transitionId = 0;
  private pendingBack = false;
  private pendingPreviewSelection = false;
  private sourceRows: LumenWowDataSourceRow[] = [];
  
  

  constructor() {
    super();
    this.registerVideoFragmentCallbacks();
  }

  protected override onBundleLoaded(): void {
    const rows = buildLumenWowRows(loadLumenWowContent().motionRows);
    for (const row of rows) {
      for (const item of row.items) {
        item.focusTriggers = [
          playLumenFocusedPreviewAfterDwell as unknown as TriggerEntry,
        ];
        item.blurTriggers = [
          stopLumenBlurredPreview as unknown as TriggerEntry,
        ];
      }
    }
    this.sourceRows = rows;
    
    
    this.dataSource.replaceAllRows(rows);
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    const layout = this.ensureResponsiveDataSource();
    const presentation = this.getPresentationGeometry(layout);
    const screenWidth = presentation.screenWidth;
    const screenHeight = presentation.screenHeight;
    const chromeWidth = 1340;
    return [
      Group([
        Rectangle({
          color: '#03070C',
          width: screenWidth,
          height: screenHeight,
        }),
        Rectangle({
          color: '#102033',
          width: 960,
          height: screenHeight,
          opacity: 0.22,
        }),
        CollectionView({
          id: 'lumenMotionCollection',
          dataSource: this.dataSource,
          rowSpacing: 48,
          viewportHeight: screenHeight,
          verticalFocusAnimationType: VerticalFocusAnimationType.Fixed,
          baseAnimationDuration: 460,
          fastScrollDuration: 230,
          clippingRect: [0, 0, screenWidth, screenHeight],
          layoutSettledDelayMs: 40,
          onLayoutSettled: (event: CollectionViewLayoutSettledEvent) =>
            this.onMotionLayoutSettled(event),
        })
          .onItemSelected((event: CollectionViewEvent) =>
            this.onMotionItemSelected(event)
          )
          .isInitialFocus(),
      ]),
      Group([
        Image({
          id: 'lumenPreviewBackdrop',
          width: screenWidth,
          height: screenHeight,
          loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
          loadSync: true,
          opacity: 0,
          scale: [1.04, 1.04],
          scaleRotateCenter: [screenWidth / 2, screenHeight / 2],
        }),
        Rectangle({
          id: 'lumenPreviewBackdropTint',
          color: '#02060C',
          width: screenWidth,
          height: screenHeight,
          opacity: 0,
        }),
        Rectangle({
          id: 'lumenPreviewSideWash',
          color: '#071623',
          width: 620,
          height: 1080,
          opacity: 0,
          translation: [1300, 0],
        }),
        Shape({
          id: 'lumenPreviewFrame',
          shapeStyleKey: 'wowMotionPreviewFrame',
          width: presentation.previewWidth + (36),
          height: presentation.previewHeight + (36),
          opacity: 0,
          translation: [
            presentation.previewX - (18),
            presentation.previewY - (18),
          ],
        }),
        Rectangle({
          id: 'lumenPreviewAccentRail',
          color: '#4DE6E8',
          width: 6,
          height: presentation.previewHeight - (32),
          opacity: 0,
          translation: [
            presentation.previewX - (16),
            presentation.previewY + (16),
          ],
        }),
        Mask([])
          .id('lumenPreviewPlayerMask')
          .width(presentation.previewWidth)
          .height(presentation.previewHeight)
          .translation([presentation.previewX, presentation.previewY])
          .shapeStyle('wowMotionHeroMask')
          .maskSize([presentation.previewWidth, presentation.previewHeight])
          .canReceiveFocus(false),
        Group([])
          .id('lumenFullscreenPlayerHost')
          .width(presentation.fullscreenWidth)
          .height(presentation.fullscreenHeight)
          .translation([
            presentation.fullscreenX,
            presentation.fullscreenY,
          ]),
        Group([
          ...([]),
          Rectangle({
            id: 'lumenPreviewChromeRail',
            color: '#4DE6E8',
            width: 7,
            height: 112,
          }),
          Label({
            id: 'lumenPreviewEyebrow',
            text: 'LUMEN / LIVE PREVIEW',
            color: '#BDEBFF',
            width: 760,
            height: 28,
            fontKey: '~theme.fonts.text-bold-16',
            translation: [28, 0],
          }),
          Label({
            id: 'lumenPreviewTitle',
            text: '',
            color: '#FFFFFF',
            width: 900,
            height: 60,
            fontKey: '~theme.fonts.heading-48',
            translation: [28, 30],
          }),
          Label({
            id: 'lumenPreviewMetadata',
            text: '',
            color: '#FFFFFFA6',
            width: 900,
            height: 28,
            fontKey: '~theme.fonts.text-medium-18',
            translation: [28, 92],
          }),
          ...this.createPresentationActions(presentation, chromeWidth),
        ])
          .id('lumenPreviewChrome')
          .width(chromeWidth)
          .height(124)
          .opacity(0)
          .translation([presentation.chromeX, presentation.chromeY]),
      ])
        .id('lumenMotionPreviewOverlay')
        .width(screenWidth)
        .height(screenHeight)
        .hidden(true)
        .opacity(0),
    ];
  }

  private ensureResponsiveDataSource(): LumenResponsiveLayout {
    return createLumenResponsiveLayout();
  }

  private getPresentationGeometry(
    currentLayout?: LumenResponsiveLayout
  ): LumenPresentationGeometry {
{
      return {
        screenWidth: 1920,
        screenHeight: 1080,
        previewWidth: LUMEN_PREVIEW_WIDTH,
        previewHeight: LUMEN_PREVIEW_HEIGHT,
        previewX: LUMEN_PREVIEW_X,
        previewY: LUMEN_PREVIEW_Y,
        fullscreenWidth: 1920,
        fullscreenHeight: 1080,
        fullscreenX: 0,
        fullscreenY: 0,
        fullscreenScale: [LUMEN_FULLSCREEN_SCALE, LUMEN_FULLSCREEN_SCALE],
        chromeX: 320,
        chromeY: 846,
        compact: false,
      };
    }
}

  private createPresentationActions(
    presentation: LumenPresentationGeometry,
    chromeWidth: number
  ): ViewStruct<ViewState>[] {
{
      return [
        Label({
          text: 'OK   FULL SCREEN',
          color: '#FFFFFF',
          width: 300,
          height: 28,
          fontKey: '~theme.fonts.text-bold-18',
          translation: [1038, 18],
        }),
        Label({
          text: 'BACK   RETURN TO ROW',
          color: '#FFFFFF80',
          width: 320,
          height: 28,
          fontKey: '~theme.fonts.text-medium-16',
          translation: [1038, 60],
        }),
      ];
    }
}

  override onDisappear(): void {
    this.restorePresentationImmediately();
    const collectionView = this.getSubView<CollectionViewView>(
      'lumenMotionCollection'
    );
    if (collectionView) {
      stopAllRenderedLumenPreviews(collectionView);
    }
    super.onDisappear();
  }

  override onInputEvent(event: HsInputEvent): void {
    if (this.presentationMode !== 'cell') {
      this.onPresentationInput(event);
      return;
    }
    super.onInputEvent(event);
  }

  protected override handleBackAction(): void {
    if (this.presentationMode !== 'cell') {
      this.handlePresentationBack();
      return;
    }
    super.handleBackAction();
  }

  private onMotionItemSelected(event: CollectionViewEvent): void {
    if (this.presentationMode !== 'cell') {
      return;
    }

    if (this.isCollectionBusy(event.view)) {
      this.pendingPreviewSelection = true;
      return;
    }

    this.pendingPreviewSelection = false;
    this.openFocusedVideo(event.view, event.rowIndex, event.itemIndex);
  }

  private onMotionLayoutSettled(event: CollectionViewLayoutSettledEvent): void {
    if (
      !this.pendingPreviewSelection ||
      this.presentationMode !== 'cell' ||
      this.isCollectionBusy(event.view)
    ) {
      return;
    }

    this.pendingPreviewSelection = false;
    this.openFocusedVideo(
      event.view,
      event.view.focusedIndices[0],
      event.view.focusedIndices[1]
    );
  }

  private openFocusedVideo(
    collectionView: CollectionViewView,
    rowIndex: number,
    itemIndex: number | undefined
  ): void {
    const video = getLumenVideoForIndices(
      collectionView,
      rowIndex,
      itemIndex
    );
    const story = collectionView.getFocusedDataSourceItem() as
      | LumenWowItem
      | undefined;
    if (!video || !story?.videoUrl) {
      return;
    }
    this.openPreview(video, story);
  }

  private isCollectionBusy(collectionView: CollectionViewView): boolean {
    return (
      collectionView.isAnimating ||
      collectionView.interactions.isInteracting ||
      collectionView.interactions.nextActions.length > 0
    );
  }

  private onPresentationInput(event: HsInputEvent): void {
    if (this.presentationMode === 'cell') {
      return;
    }

    // The promoted player is modal even though the visual is a normal overlay.
    // Consuming every key keeps the source row stable and prevents recycling.
    event.preventDefault = true;
    if (!event.isKeyPress) {
      return;
    }

    if (event.key === Key.Back) {
      this.handlePresentationBack();
      return;
    }

    if (event.key === Key.Ok && this.presentationMode === 'preview') {
      this.enterFullscreen();
    }
  }

  private handlePresentationBack(): void {
    if (this.presentationMode === 'fullscreen') {
      this.leaveFullscreen();
    } else if (this.presentationMode === 'preview') {
      this.closePreview();
    } else if (
      this.presentationMode === 'opening' ||
      this.presentationMode === 'enteringFullscreen' ||
      this.presentationMode === 'leavingFullscreen'
    ) {
      this.pendingBack = true;
    }
  }

  private openPreview(video: ISGNVideo, story: LumenWowItem): void {
    const geometry = this.getPresentationGeometry();
    const overlay = this.getSubView<GroupView>('lumenMotionPreviewOverlay');
    const playerMask = this.getSubView<MaskView>('lumenPreviewPlayerMask');
    if (!overlay?.renderer || !playerMask?.renderer) {
      return;
    }
    const origin = captureLumenVideoOrigin(video, overlay.renderer);
    if (!origin) {
      return;
    }

    this.stopPresentationAnimation();
    this.activePresentation = { video, origin };
    this.presentationMode = 'opening';
    this.setCompactPresentationActionsEnabled(false);
    this.pendingBack = false;
    this.pendingPreviewSelection = false;
    this.prepareOverlay(story, origin);
    this.setOverlayVisibleNow(overlay, true);
    this.setOverlayOpacityNow(overlay, 0.999);

    claimLumenVideoForPresentation(video);
    playerMask.setState({ canReceiveFocus: true });
    moveLumenVideoToStage(
      video,
      playerMask.renderer,
      geometry.previewWidth,
      geometry.previewHeight
    );
    this.setFocusedSubview('lumenPreviewPlayerMask');

    this.runPresentationAnimation(
      {
        lumenPreviewPlayerMask: {
          translation: [geometry.previewX, geometry.previewY],
          scale: [1, 1],
        },
        lumenPreviewBackdrop: { opacity: 0.3, scale: [1, 1] },
        lumenPreviewBackdropTint: { opacity: 0.78 },
        lumenPreviewSideWash: { opacity: 0.3 },
        lumenPreviewFrame: { opacity: 1 },
        lumenPreviewAccentRail: { opacity: 1 },
        lumenPreviewChrome: {
          opacity: 1,
          translation: [geometry.chromeX, geometry.chromeY + 12],
        },
      },
      LUMEN_PREVIEW_OPEN_DURATION_MS,
      () => {
        this.settlePresentationMode('preview');
      }
    );
  }

  private enterFullscreen(): void {
    const geometry = this.getPresentationGeometry();
    const presentation = this.activePresentation;
    const fullscreenHost = this.getSubView<GroupView>(
      'lumenFullscreenPlayerHost'
    );
    if (!presentation || !fullscreenHost?.renderer) {
      return;
    }

    this.presentationMode = 'enteringFullscreen';
    this.setCompactPresentationActionsEnabled(false);
    this.runPresentationAnimation(
      {
        lumenPreviewPlayerMask: {
          translation: [geometry.fullscreenX, geometry.fullscreenY],
          scale: geometry.fullscreenScale,
        },
        lumenPreviewBackdrop: { opacity: 0 },
        lumenPreviewBackdropTint: { opacity: 0 },
        lumenPreviewSideWash: { opacity: 0 },
        lumenPreviewFrame: { opacity: 0 },
        lumenPreviewAccentRail: { opacity: 0 },
        lumenPreviewChrome: {
          opacity: 0,
          translation: [geometry.chromeX, geometry.chromeY + 32],
        },
      },
      LUMEN_FULLSCREEN_ENTER_DURATION_MS,
      () => {
        moveLumenVideoToStage(
          presentation.video,
          fullscreenHost.renderer!,
          geometry.fullscreenWidth,
          geometry.fullscreenHeight
        );
        this.settlePresentationMode('fullscreen');
      }
    );
  }

  private leaveFullscreen(): void {
    const geometry = this.getPresentationGeometry();
    const presentation = this.activePresentation;
    const playerMask = this.getSubView<MaskView>('lumenPreviewPlayerMask');
    if (!presentation || !playerMask?.renderer) {
      return;
    }

    this.presentationMode = 'leavingFullscreen';
    this.setViewTransformNow(
      playerMask,
      [geometry.fullscreenX, geometry.fullscreenY],
      geometry.fullscreenScale
    );
    moveLumenVideoToStage(
      presentation.video,
      playerMask.renderer,
      geometry.previewWidth,
      geometry.previewHeight
    );
    this.runPresentationAnimation(
      {
        lumenPreviewPlayerMask: {
          translation: [geometry.previewX, geometry.previewY],
          scale: [1, 1],
        },
        lumenPreviewBackdrop: { opacity: 0.3 },
        lumenPreviewBackdropTint: { opacity: 0.78 },
        lumenPreviewSideWash: { opacity: 0.3 },
        lumenPreviewFrame: { opacity: 1 },
        lumenPreviewAccentRail: { opacity: 1 },
        lumenPreviewChrome: {
          opacity: 1,
          translation: [geometry.chromeX, geometry.chromeY + 12],
        },
      },
      LUMEN_FULLSCREEN_EXIT_DURATION_MS,
      () => {
        this.settlePresentationMode('preview');
      }
    );
  }

  private closePreview(): void {
    const geometry = this.getPresentationGeometry();
    const presentation = this.activePresentation;
    if (!presentation) {
      return;
    }

    this.presentationMode = 'closing';
    this.setCompactPresentationActionsEnabled(false);
    presentation.video.mute = presentation.origin.mute;
    const sourceScale: [number, number] = [
      presentation.origin.frame.width / geometry.previewWidth,
      presentation.origin.frame.height / geometry.previewHeight,
    ];
    this.runPresentationAnimation(
      {
        lumenPreviewPlayerMask: {
          translation: [
            presentation.origin.frame.x,
            presentation.origin.frame.y,
          ],
          scale: sourceScale,
        },
        lumenPreviewBackdrop: { opacity: 0, scale: [1.025, 1.025] },
        lumenPreviewBackdropTint: { opacity: 0 },
        lumenPreviewSideWash: { opacity: 0 },
        lumenPreviewFrame: { opacity: 0 },
        lumenPreviewAccentRail: { opacity: 0 },
        lumenPreviewChrome: {
          opacity: 0,
          translation: [geometry.chromeX, geometry.chromeY + 32],
        },
      },
      LUMEN_PREVIEW_CLOSE_DURATION_MS,
      () => this.finishReturnToCell()
    );
  }

  private finishReturnToCell(): void {
    const presentation = this.activePresentation;
    const overlay = this.getSubView<GroupView>('lumenMotionPreviewOverlay');
    if (!presentation) {
      return;
    }

    restoreLumenVideoToOrigin(
      presentation.video,
      presentation.origin,
      presentation.video.state === VideoState.Playing
    );
    // Focus while the presentation guard is still active so the CollectionView
    // focus trigger cannot prebuffer/restart the returning live player.
    this.setFocusedSubview('lumenMotionCollection');
    releaseLumenVideoFromPresentation(presentation.video);
    if (overlay) {
      this.setOverlayOpacityNow(overlay, 0);
      this.setOverlayVisibleNow(overlay, false);
    }
    this.getSubView<MaskView>('lumenPreviewPlayerMask')?.setState({
      canReceiveFocus: false,
    });
    this.activePresentation = undefined;
    this.presentationMode = 'cell';
    this.setCompactPresentationActionsEnabled(false);
    this.pendingBack = false;
  }

  private settlePresentationMode(
    mode: Extract<LumenPresentationMode, 'preview' | 'fullscreen'>
  ): void {
    this.presentationMode = mode;
    this.setCompactPresentationActionsEnabled(mode === 'preview');
    if (!this.pendingBack) {
      return;
    }

    this.pendingBack = false;
    if (mode === 'fullscreen') {
      this.leaveFullscreen();
    } else {
      this.closePreview();
    }
  }

  private prepareOverlay(story: LumenWowItem, origin: LumenVideoOrigin): void {
    const geometry = this.getPresentationGeometry();
    const backdrop = this.getSubView<ImageView>('lumenPreviewBackdrop');
    const playerMask = this.getSubView<MaskView>('lumenPreviewPlayerMask');
    const chrome = this.getSubView<GroupView>('lumenPreviewChrome');
    const sourceScale: [number, number] = [
      origin.frame.width / geometry.previewWidth,
      origin.frame.height / geometry.previewHeight,
    ];

    backdrop?.setState({
      imageUri: story.backdropUrl,
      opacity: 0,
      scale: [1.04, 1.04],
    });
    this.getSubView<RectangleView>('lumenPreviewBackdropTint')?.setState({
      opacity: 0,
    });
    this.getSubView<RectangleView>('lumenPreviewSideWash')?.setState({
      color: story.accentColor,
      opacity: 0,
    });
    this.getSubView<RectangleView>('lumenPreviewAccentRail')?.setState({
      color: story.accentColor,
      opacity: 0,
    });
    this.getSubView<RectangleView>('lumenPreviewChromeRail')?.setState({
      color: story.accentColor,
    });
    this.getSubView<LabelView>('lumenPreviewEyebrow')?.setState({
      text: `${story.eyebrow}  /  LIVE PREVIEW`,
      color: story.accentColor,
    });
    this.getSubView<LabelView>('lumenPreviewTitle')?.setState({
      text: story.title,
    });
    this.getSubView<LabelView>('lumenPreviewMetadata')?.setState({
      text: story.metadata,
    });
    this.getSubView('lumenPreviewFrame')?.setState({ opacity: 0 });
    chrome?.setState({
      opacity: 0,
      translation: [geometry.chromeX, geometry.chromeY - 8],
    });
    if (playerMask) {
      this.setViewTransformNow(
        playerMask,
        [origin.frame.x, origin.frame.y],
        sourceScale
      );
    }
  }

  private setCompactPresentationActionsEnabled(enabled: boolean): void{
return;
}

  private runPresentationAnimation(
    values: Record<string, Partial<ViewState>>,
    duration: number,
    onCompleted: () => void
  ): void {
    this.stopPresentationAnimation();
    const transitionId = ++this.transitionId;
    this.presentationAnimator = this.animateViews(
      values,
      duration,
      () => {
        if (transitionId !== this.transitionId) {
          return;
        }
        this.presentationAnimator = undefined;
        onCompleted();
      }
    );
  }

  private stopPresentationAnimation(): void {
    this.transitionId++;
    this.presentationAnimator?.stop();
    this.presentationAnimator = undefined;
  }

  private restorePresentationImmediately(): void {
    this.stopPresentationAnimation();
    const presentation = this.activePresentation;
    if (presentation) {
      restoreLumenVideoToOrigin(
        presentation.video,
        presentation.origin,
        presentation.video.state === VideoState.Playing
      );
      releaseLumenVideoFromPresentation(presentation.video);
    }
    const overlay = this.getSubView<GroupView>('lumenMotionPreviewOverlay');
    if (overlay) {
      this.setOverlayOpacityNow(overlay, 0);
      this.setOverlayVisibleNow(overlay, false);
    }
    this.getSubView<MaskView>('lumenPreviewPlayerMask')?.setState({
      canReceiveFocus: false,
    });
    this.activePresentation = undefined;
    this.presentationMode = 'cell';
    this.setCompactPresentationActionsEnabled(false);
    this.pendingBack = false;
    this.pendingPreviewSelection = false;
  }

  private setViewTransformNow(
    view: MaskView,
    translation: [number, number],
    scale: [number, number]
  ): void {
    view.renderer!.translation = translation;
    view.renderer!.scale = scale;
    view.setState({ translation, scale });
  }

  private setOverlayOpacityNow(view: GroupView, opacity: number): void {
    view.renderer!.opacity = opacity;
    view.setState({ opacity });
  }

  private setOverlayVisibleNow(view: GroupView, visible: boolean): void {
    view.renderer!.visible = visible;
    view.setState({ visible });
  }

  private registerVideoFragmentCallbacks(): void {
    this.viewFragmentProvider.registerViewFragmentCallback<ViewFragmentCallbackHandler>(
      ViewFragmentCallbackType.OnDataChange,
      LUMEN_VIDEO_DATA_CALLBACK,
      configureLumenVideoCell
    );
    this.viewFragmentProvider.registerViewFragmentCallback<ViewFragmentCallbackHandler>(
      ViewFragmentCallbackType.OnUnmount,
      LUMEN_VIDEO_UNMOUNT_CALLBACK,
      releaseLumenVideoCell
    );
  }
}
