// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { AdvancedButtonViewStruct, AdvancedButton } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/additionalControls/AdvancedButton-generated-struct';

export { AdvancedButtonViewStruct, AdvancedButton };


import { layoutState, state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewEvent, ViewEventHandler, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { MeasurementUtils } from '@hs-src/hosanna-ui/lib/MeasurementUtils';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { IAudioGuideItem, ViewStatus } from '@hs-src/hosanna-ui/hosanna-api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { Key } from '@hs-src/hosanna-bridge-core/api';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface AdvancedButtonEvent extends ViewEvent<AdvancedButtonView> { }

export interface AdvancedButtonState extends ViewState {
  text?: string;
  color?: string;
  iconUri?: string;
  iconColor?: string;
  iconSize?: [number, number];
  backgroundUri?: string;
  backgroundColor?: string;
  iconLabelGap?: number;
  collapsed?: boolean;
  titleFontKey?: string;
  leadingEllipsis?: boolean;
  iconStyleKey?: string;
  padding?: { top: number; right: number; bottom: number; left: number };
  onClick?: ViewEventHandler<ViewEvent<AdvancedButtonView>>;
  isSelected?: boolean;
}

@view('AdvancedButton')
export class AdvancedButtonView extends BaseView<AdvancedButtonState> {
  @state text = '';
  @state color = '#ffffff';
  @state iconUri = '';
  @state iconColor = '#ffffff';
  @layoutState iconSize = [36, 36];
  @state backgroundUri = '';
  @state backgroundColor = '#ffffff';
  @state iconLabelGap = 21;
  @state collapsed = false;
  @state titleFontKey = 'Medium,30';
  @state leadingEllipsis = false;
  @state iconStyleKey = '';
  @layoutState width = 0;
  @layoutState height = 63;
  @state padding = { top: 0, right: 33, bottom: 0, left: 15 };
  @state isSelected = false;
  @state onClick?: ViewEventHandler<AdvancedButtonEvent>;

  @inject() private measurementUtils!: MeasurementUtils;

  compositeView = false;
  protected defaultStyleKey? = 'controls.Button.default';
  private _iconTranslation = [0, 0];
  private _labelTranslation = [0, 0];
  private _labelWidth = 0;

  protected override getViews(): ViewStruct<ViewState>[] {
    const hasIcon = this.iconUri !== '';
    const w = this.calculatedWidth;
    const h = this.calculatedHeight;
    const iconUri = this.iconUri;

    return [
      Group([
        Image({
          imageUri: this.backgroundUri,
          color: this.backgroundColor,
          width: w,
          height: h
        }),

        Image({
          imageUri: iconUri,
          color: this.iconColor,
          width: this.iconSize[0],
          height: this.iconSize[1],
          styleKey: this.iconStyleKey,
          translation: this._iconTranslation,
        })
          .hidden(!hasIcon),

        Label({
          text: this.text,
          translation: this._labelTranslation,
          fontKey: this.titleFontKey,
          width: this._labelWidth,
          height: h,
          verticalAlignment: SGVerticalAlignment.Center,
          color: this.color,
          leadingEllipsis: this.leadingEllipsis
        })
          .hidden(this.collapsed)
      ])
    ];
  }

  forceSelection() {
    this.forceUpdateViewStatus(ViewStatus.Selected);
  }

  forceUpdateViewStatus(status: ViewStatus) {
    this.updateViewStatus(status);
  }

  override measure() {
    if (this.width === 0) {
      this.measureNonFixedWidth();
    } else {
      this.measureFixedWidth();
    }
  }

  private measureNonFixedWidth() {
    if (this.collapsed) {
      this.measureNonFixedWidthCollapsed();
    } else {
      this.measureNonFixedWidthNonCollapsed();
    }
  }

  private measureNonFixedWidthCollapsed() {
    const { iconHeight, iconWidth } = this.getIconDimensions();
    const { paddingLeft, paddingTop, paddingBottom } = this.getPaddings();

    let h = this.height;
    if (h === 0) {
      const textSize = this.getTextDimensions();
      h = Math.max(iconHeight, textSize.height) + paddingTop + paddingBottom;
    }
    const w = iconWidth + 2 * paddingLeft;
    this._iconTranslation = [(w - iconWidth) / 2, (h - iconHeight) / 2];

    this.calculatedWidth = w;
    this.calculatedHeight = h;
  }

  private measureNonFixedWidthNonCollapsed() {
    const { iconHeight, iconWidth } = this.getIconDimensions();
    const { paddingLeft, paddingTop, paddingBottom, paddingRight } = this.getPaddings();

    const textSize = this.getTextDimensions();
    const iconLabelGap = iconWidth !== 0 && textSize.width !== 0 ? this.iconLabelGap : 0;

    let w = 0;
    let h = this.height;

    if (h === 0) {
      h = Math.max(iconHeight, textSize.height) + paddingTop + paddingBottom;
    }
    w = paddingLeft + iconWidth + iconLabelGap + textSize.width + paddingRight;

    this._iconTranslation = [paddingLeft, (h - iconHeight) / 2];
    this._labelTranslation = [paddingLeft + iconWidth + iconLabelGap, 0];
    this._labelWidth = textSize.width;

    this.calculatedWidth = w;
    this.calculatedHeight = h;
  }

  private measureFixedWidth() {
    if (this.collapsed) {
      this.measureFixedWidthCollapsed();
    } else {
      this.measureFixedWidthNonCollapsed();
    }
  }

  private measureFixedWidthCollapsed() {
    this.measureNonFixedWidthCollapsed()
  }

  private measureFixedWidthNonCollapsed() {
    const { iconHeight, iconWidth } = this.getIconDimensions();
    const { paddingLeft, paddingTop, paddingBottom, paddingRight } = this.getPaddings();

    const iconLabelGap = this.iconLabelGap;
    const textSize = this.getTextDimensions();

    const w = this.width;
    let h = this.height;
    if (h === 0) {
      h = Math.max(iconHeight, textSize.height) + paddingTop + paddingBottom;
    }

    this._iconTranslation = [paddingLeft, (h - iconHeight) / 2];
    this._labelTranslation = [iconWidth !== 0 ? paddingLeft + iconWidth + iconLabelGap : (w - textSize.width) / 2, 0];
    this._labelWidth = w - iconWidth - iconLabelGap - paddingLeft - paddingRight;

    this.calculatedWidth = w;
    this.calculatedHeight = h;
  }

  private getIconDimensions(): { iconWidth: number; iconHeight: number } {
    return {
      iconWidth: this.iconUri !== '' ? this.iconSize[0] : 0,
      iconHeight: this.iconUri !== '' ? this.iconSize[1] : 0
    };
  }

  private getPaddings(): { paddingLeft: number; paddingTop: number; paddingBottom: number, paddingRight: number } {
    return {
      paddingLeft: this.padding.left ?? 0,
      paddingRight: this.padding.right ?? 0,
      paddingTop: this.padding.top ?? 0,
      paddingBottom: this.padding.bottom ?? 0,
    };
  }

  private getTextDimensions(): { width: number; height: number } {
    let textSize = { width: 0, height: 0 };
    if (this.text) {
      textSize = this.measurementUtils.getTextSize({
        text: this.text,
        fontKey: this.titleFontKey,
        wrap: false,
        maxLines: 1,
        numLines: 1,
        lineSpacing: 0, //TODO fixme
        size: [this.width, this.height],
        fontStyleKey: '',
        monospacedDigits: false
      });
    }
    return textSize;
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Ok && keyEvent.isKeyPress) {
      if (this.onClick) {
        const event: AdvancedButtonEvent = {
          view: this,
          type: 'click',
          preventDefault: false
        }

        this.onClick(event);
        keyEvent.preventDefault = true;
      }
      this.isSelected = true;
    }
    super.onInputEvent(keyEvent);
  }

  override getAudioGuideItem(): IAudioGuideItem {
    return this.configureAudioGuideItem(this.audioGuideItem || `Button: ${this.text}`);
  }
}