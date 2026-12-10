// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenAtmosphericBackdropViewStruct, LumenAtmosphericBackdrop } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenAtmosphericBackdrop-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenAtmosphericBackdropState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenAtmosphericBackdrop-generated-struct';

export { LumenAtmosphericBackdropViewStruct, LumenAtmosphericBackdrop };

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

@view('LumenAtmosphericBackdrop')
export class LumenAtmosphericBackdropView extends BaseView<LumenAtmosphericBackdropState> {
  @state initialBackdropUrl = '';
  @state initialRowLabel = '';
  @state initialEyebrow = '';
  @state initialTitle = '';
  @state initialMetadata = '';
  @state initialDescription = '';
  @state initialAccentColor = '#4DE6E8';
  @state initialDetailsVisible = true;
  @state brandText = 'LUMEN  /  CINEMA';

  private activeLayer: 'A' | 'B' = 'A';
  private currentStoryKey = '';
  private transitionId = 0;
  // Hot reload can retain an instance created before this field existed.
  private areDetailsVisible: boolean | undefined;

  protected override getViews(): ViewStruct<ViewState>[] {
    const screenWidth = this.width || 1920;
    const screenHeight = this.height || 1080;
    const compact = screenWidth < 1200;
    const detailsX = compact ? 20 : 90;
    const detailsY = compact ? 64 : 92;
    const copyWidth = compact ? screenWidth - 40 : 780;
    const areDetailsVisible = this.getAreDetailsVisible();
    return [
      Group([
        Image({
          id: 'lumenBackdropA',
          imageUri: this.initialBackdropUrl,
          width: screenWidth,
          height: screenHeight,
          loadDisplayMode: compact
            ? SGImageLoadDisplayMode.ScaleToZoom
            : SGImageLoadDisplayMode.ScaleToFill,
          loadSync: true,
          opacity: 1,
          scaleRotateCenter: [screenWidth / 2, screenHeight / 2],
        }),
        Image({
          id: 'lumenBackdropB',
          imageUri: this.initialBackdropUrl,
          width: screenWidth,
          height: screenHeight,
          loadDisplayMode: compact
            ? SGImageLoadDisplayMode.ScaleToZoom
            : SGImageLoadDisplayMode.ScaleToFill,
          loadSync: true,
          opacity: 0,
          scaleRotateCenter: [screenWidth / 2, screenHeight / 2],
        }),
        Image({
          id: 'lumenBackdropOverlay',
          imageUri:
            'cachefs:/hosanna-assets/lumen-wow/images/masks/product-page-mask-fhd.png',
          width: screenWidth,
          height: screenHeight,
          loadSync: true,
        }),
        Group([
          Rectangle({
            id: 'lumenBackdropAccentRail',
            color: this.initialAccentColor,
            width: compact ? 5 : 7,
            height: compact ? 48 : 64,
            translation: [0, compact ? 3 : 5],
          }),
          Label({
            id: 'lumenBackdropRowLabel',
            text: this.initialRowLabel,
            color: this.initialAccentColor,
            width: compact ? copyWidth - 26 : 760,
            height: compact ? 24 : 34,
            fontKey: compact
              ? '~theme.fonts.text-bold-14'
              : '~theme.fonts.text-bold-20',
            translation: [compact ? 22 : 32, 0],
          }),
          Label({
            id: 'lumenBackdropEyebrow',
            text: this.initialEyebrow,
            color: '#D5E0E8',
            width: compact ? copyWidth - 26 : 760,
            height: compact ? 22 : 34,
            fontKey: compact
              ? '~theme.fonts.text-medium-16'
              : '~theme.fonts.text-medium-18',
            translation: [compact ? 22 : 32, compact ? 25 : 38],
          }),
          Label({
            id: 'lumenBackdropTitle',
            text: this.initialTitle,
            color: '#F3F5F7',
            width: copyWidth,
            height: compact ? 88 : 150,
            fontKey: compact
              ? '~theme.fonts.heading-36'
              : '~theme.fonts.heading-56',
            wrap: true,
            maxLines: 2,
            translation: [0, compact ? 62 : 92],
          }),
          Label({
            id: 'lumenBackdropMetadata',
            text: this.initialMetadata,
            color: '#C5D1DB',
            width: compact ? copyWidth : 740,
            height: compact ? 24 : 38,
            fontKey: compact
              ? '~theme.fonts.text-medium-16'
              : '~theme.fonts.text-medium-20',
            translation: [0, compact ? 156 : 246],
          }),
          Label({
            id: 'lumenBackdropDescription',
            text: this.initialDescription,
            color: '#AAB6C2',
            width: compact ? copyWidth : 700,
            height: compact ? 66 : 92,
            fontKey: compact
              ? '~theme.fonts.text-regular-16'
              : '~theme.fonts.text-regular-24',
            wrap: true,
            maxLines: 3,
            translation: [0, compact ? 190 : 298],
          }),
          Label({
            text: 'MOVE DOWN  /  FOLLOW THE LIGHT',
            color: '#FFFFFF80',
            width: compact ? copyWidth : 440,
            height: compact ? 22 : 30,
            fontKey: compact
              ? '~theme.fonts.text-bold-12'
              : '~theme.fonts.text-bold-16',
            translation: [0, compact ? 268 : 420],
          }),
        ])
          .id('lumenBackdropDetails')
          .opacity(areDetailsVisible ? 1 : 0)
          .translation([
            detailsX,
            areDetailsVisible ? detailsY : detailsY - 10,
          ]),
        Label({
          text: this.brandText,
          color: '#FFFFFFB8',
          width: compact ? 220 : 380,
          height: compact ? 22 : 34,
          fontKey: compact
            ? '~theme.fonts.text-bold-12'
            : '~theme.fonts.text-bold-18',
          translation: compact
            ? [20, screenHeight - 34]
            : [1460, 68],
        }),
      ]),
    ];
  }

  showStory(story: LumenWowItem, animate = true): void {
    const detailsPosition = this.getDetailsPosition();
    const storyKey = `${story.id}:${story.rowLabel}`;
    if (storyKey === this.currentStoryKey) {
      return;
    }
    this.currentStoryKey = storyKey;
    const transitionId = ++this.transitionId;
    const incomingLayer = this.activeLayer === 'A' ? 'B' : 'A';
    const incomingId = `lumenBackdrop${incomingLayer}`;
    const outgoingId = `lumenBackdrop${this.activeLayer}`;
    const incoming = this.getSubView<ImageView>(incomingId);
    const outgoing = this.getSubView<ImageView>(outgoingId);
    const details = this.getSubView<GroupView>('lumenBackdropDetails');

    if (!incoming || !outgoing || !details) {
      return;
    }

    incoming.setState({
      imageUri: story.backdropUrl,
      opacity: 0,
      scale: [1.035, 1.035],
    });

    if (!animate) {
      outgoing.setState({ opacity: 0, scale: [1.02, 1.02] });
      incoming.setState({ opacity: 1, scale: [1, 1] });
      this.applyStoryText(story);
      details.setState({
        opacity: this.getAreDetailsVisible() ? 1 : 0,
        translation: detailsPosition,
      });
      this.activeLayer = incomingLayer;
      return;
    }

    this.animateViews(
      {
        lumenBackdropDetails: {
          opacity: 0,
          translation: [detailsPosition[0], detailsPosition[1] - 10],
        },
      },
      110,
      () => {
        if (transitionId !== this.transitionId) {
          return;
        }
        this.applyStoryText(story);
        this.activeLayer = incomingLayer;
        const crossfade: Record<string, Partial<ViewState>> = {
          lumenBackdropDetails: {
            opacity: this.getAreDetailsVisible() ? 1 : 0,
            translation: detailsPosition,
          },
        };
        crossfade[incomingId] = { opacity: 1, scale: [1, 1] };
        crossfade[outgoingId] = { opacity: 0, scale: [1.02, 1.02] };
        this.animateViews(crossfade, 460);
      }
    );
  }

  setDetailsVisible(isVisible: boolean, animate = true): void {
    this.areDetailsVisible = isVisible;
    const details = this.getSubView<GroupView>('lumenBackdropDetails');
    if (!details) {
      return;
    }

    const detailsPosition = this.getDetailsPosition();
    const nextState = {
      opacity: isVisible ? 1 : 0,
      translation: [
        detailsPosition[0],
        isVisible ? detailsPosition[1] : detailsPosition[1] - 10,
      ] as [number, number],
    };
    if (animate) {
      this.animateViews({ lumenBackdropDetails: nextState }, 180);
    } else {
      details.setState(nextState);
    }
  }

  private getDetailsPosition(): [number, number] {
    return (this.width || 1920) < 900 ? [20, 64] : [90, 92];
  }

  private getAreDetailsVisible(): boolean {
    return this.areDetailsVisible !== undefined
      ? this.areDetailsVisible
      : this.initialDetailsVisible !== false;
  }

  private applyStoryText(story: LumenWowItem): void {
    this.getSubView<RectangleView>('lumenBackdropAccentRail')?.setState({
      color: story.accentColor,
    });
    this.getSubView<LabelView>('lumenBackdropRowLabel')?.setState({
      text: story.rowLabel,
      color: story.accentColor,
    });
    this.getSubView<LabelView>('lumenBackdropEyebrow')?.setState({
      text: story.eyebrow,
    });
    this.getSubView<LabelView>('lumenBackdropTitle')?.setState({
      text: story.title,
    });
    this.getSubView<LabelView>('lumenBackdropMetadata')?.setState({
      text: story.metadata,
    });
    this.getSubView<LabelView>('lumenBackdropDescription')?.setState({
      text: story.description,
    });
  }
}
