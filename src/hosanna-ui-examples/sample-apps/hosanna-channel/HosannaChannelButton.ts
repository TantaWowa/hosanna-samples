// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelButtonViewStruct, HosannaChannelButton } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelButton-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelButtonState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelButton-generated-struct';

export { HosannaChannelButtonViewStruct, HosannaChannelButton };

import { layoutState, state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewEvent, ViewEventHandler, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { IAudioGuideItem } from '@hs-src/hosanna-ui/hosanna-api';
import type { ImageView } from '@hs-src/hosanna-ui/views/primitives/Image';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HosannaChannelButtonEvent extends ViewEvent<HosannaChannelButtonView> {}

const DEFAULT_FOCUS_INDICATOR_URI = 'pkg:/assets/images/input-focusrect-thick.9.png';
const DEFAULT_FOCUS_INDICATOR_PADDING = 8;
const DEFAULT_ICON_LABEL_PADDING = 12;

@view('HosannaChannelButton')
export class HosannaChannelButtonView extends BaseView<HosannaChannelButtonState> {
  @state iconUri = '';
  @state iconColor = '#FFFFFF';
  @layoutState iconSize = [42, 42];
  @state label = '';
  @state labelStyleKey = 'controls.hosannaChannel.Label.hosannaChannelDetailsMeta';
  @state labelColor = '#FFFFFF';
  @state labelWrap = false;
  @state labelMaxLines = 1;
  @state backgroundColor = '#41285E';
  @layoutState width = 76;
  @layoutState height = 60;
  @state focusIndicatorUri = DEFAULT_FOCUS_INDICATOR_URI;
  @state focusIndicatorColor = '#FFFFFF';
  @state focusIndicatorPadding = DEFAULT_FOCUS_INDICATOR_PADDING;
  @state showFocusIndicator = true;
  @state iconPaddingLeft = DEFAULT_ICON_LABEL_PADDING;
  @state iconFullHeight = false;
  @state onClick?: ViewEventHandler<HosannaChannelButtonEvent>;

  compositeView = false;

  override onFocus(): void {
    super.onFocus();
    const focusRect = this.getSubView<ImageView>('focusRect', true);
    if (focusRect) focusRect.visible = this.showFocusIndicator;
  }

  override onBlur(): void {
    const focusRect = this.getSubView<ImageView>('focusRect', true);
    if (focusRect) focusRect.visible = false;
    super.onBlur();
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Ok && keyEvent.isKeyPress) {
      if (this.onClick) {
        const event: HosannaChannelButtonEvent = {
          view: this,
          type: 'click',
          preventDefault: false,
        };
        this.onClick(event);
        keyEvent.preventDefault = true;
      }
    }
    super.onInputEvent(keyEvent);
  }

  override getAudioGuideItem(): IAudioGuideItem {
    const text = this.label || 'Button';
    return this.configureAudioGuideItem(this.audioGuideItem || `Button: ${text}. `);
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const w = this.calculatedWidth;
    const h = this.calculatedHeight;
    const baseIconW = this.iconSize[0];
    const baseIconH = this.iconSize[1];
    const iconFullHeight = this.iconFullHeight;
    const iconW = iconFullHeight ? (baseIconW * h) / baseIconH : baseIconW;
    const iconH = iconFullHeight ? h : baseIconH;
    const hasLabel = this.label !== '';
    const padding = this.focusIndicatorPadding;
    const focusRectW = w + 2 * padding;
    const focusRectH = h + 2 * padding;
    const iconPadLeft = this.iconPaddingLeft;

    const iconCenterX = (w - iconW) / 2;
    const iconCenterY = (h - iconH) / 2;
    const iconX = hasLabel ? iconPadLeft : iconCenterX;
    const iconY = iconFullHeight ? 0 : (hasLabel ? (h - iconH) / 2 : iconCenterY);

    const labelWidth = hasLabel ? w - iconPadLeft - iconW - DEFAULT_ICON_LABEL_PADDING : 0;
    const labelX = hasLabel ? iconPadLeft + iconW : 0;

    const views: ViewStruct<ViewState>[] = [
      Rectangle({
        id: 'bg',
        width: w,
        height: h,
        color: this.backgroundColor,
      }),
      Image({
        id: 'icon',
        imageUri: this.iconUri,
        color: this.iconColor,
        width: iconW,
        height: iconH,
      }).translation([iconX, iconY]),
    ];

    if (hasLabel) {
      views.push(
        Label({
          id: 'label',
          text: this.label,
          styleKey: this.labelStyleKey,
          color: this.labelColor,
        })
          .translation([labelX, 0])
          .width(labelWidth)
          .height(h)
          .verticalAlignment(SGVerticalAlignment.Center)
          .wrap(this.labelWrap)
          .maxLines(this.labelMaxLines)
      );
    }

    views.push(
      Image({
        id: 'focusRect',
        imageUri: this.focusIndicatorUri,
        color: this.focusIndicatorColor,
        width: focusRectW,
        height: focusRectH,
      })
        .translation([-padding, -padding])
        .visible(false)
    );

    return views;
  }

  override measure(): void {
    this.calculatedWidth = this.width;
    this.calculatedHeight = this.height;
  }
}
