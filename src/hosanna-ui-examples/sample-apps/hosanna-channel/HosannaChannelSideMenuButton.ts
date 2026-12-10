// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelSideMenuButtonViewStruct, HosannaChannelSideMenuButton } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelSideMenuButton-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelSideMenuButtonState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelSideMenuButton-generated-struct';

export { HosannaChannelSideMenuButtonViewStruct, HosannaChannelSideMenuButton };

import { layoutState, state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewEvent, ViewEventHandler, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { MeasurementUtils } from '@hs-src/hosanna-ui/lib/MeasurementUtils';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { SGHorizontalAlignment, SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { IAudioGuideItem, ViewStatus } from '@hs-src/hosanna-ui/hosanna-api';
import { AnimationFieldBinding } from '@hs-src/hosanna-ui/lib/animation';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { Key } from '@hs-src/hosanna-bridge-core/api';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HosannaChannelSideMenuButtonEvent extends ViewEvent<HosannaChannelSideMenuButtonView> {}

/**
 * Custom side menu button with style-based ViewStatus.
 */
@view('HosannaChannelSideMenuButton')
export class HosannaChannelSideMenuButtonView extends BaseView<HosannaChannelSideMenuButtonState> {
  @state text = '';
  @state color = '#ffffff';
  @state iconUri = '';
  @state iconColor = '#ffffff';
  @layoutState iconSize = [48, 48];
  @state backgroundUri = '';
  @state backgroundColor = '#00000000';
  @state focusRectPadding = [0, 0, 0, 0] as [number, number, number, number];
  @state iconLabelGap = 12;
  @state collapsed = false;
  @state titleFontKey = 'Medium,30';
  @state leadingEllipsis = false;
  @state iconStyleKey = '';
  @state bottomTabMode = false;
  @state bottomTabTitleFontKey = '';
  @state bottomTabLabelHeight = 20;
  @layoutState width = 280;
  @layoutState height = 88;
  @state onClick?: ViewEventHandler<HosannaChannelSideMenuButtonEvent>;
  /** When true, don't show focus rect on blur (e.g. search tab with collapsed menu). */
  @state menuCollapsed = false;

  @inject() private measurementUtils!: MeasurementUtils;

  compositeView = false;
  protected defaultStyleKey? = 'controls.hosannaChannel.Button.hosannaChannelSideMenu';

  protected override getViews(): ViewStruct<ViewState>[] {
    const hasIcon = this.iconUri !== '';
    const w = this.calculatedWidth;
    const h = this.calculatedHeight;
    const iconW = this.iconSize[0];
    const iconH = this.iconSize[1];
    const iconLabelOffset = hasIcon ? iconW + this.iconLabelGap : 0;
    const iconX = this.text === '' ? (w - iconW) / 2 : 0;
    const pad = this.focusRectPadding;
    const hasFocusRect = this.backgroundUri !== '';
    const bgW = hasFocusRect ? w - pad[0] - pad[2] : w;
    const bgH = hasFocusRect ? h - pad[1] - pad[3] : h;
    const bgX = hasFocusRect ? pad[0] : 0;
    const bgY = hasFocusRect ? pad[1] : 0;

    if (this.bottomTabMode) {
      if (!hasIcon) {
        return [
          Image({
            id: 'backgroundImage',
            imageUri: this.backgroundUri,
            color: this.backgroundColor,
            width: bgW,
            height: bgH,
          }).translation([bgX, bgY]),

          Label({
            id: 'sgLabel',
            text: this.text,
            fontKey: this.titleFontKey,
            width: w,
            height: h,
            verticalAlignment: SGVerticalAlignment.Center,
            horizontalAlignment: SGHorizontalAlignment.Center,
            color: this.color,
            leadingEllipsis: this.leadingEllipsis,
          })
            .hidden(this.collapsed)
            .translation([0, 0]),
        ];
      }

      const tabIconX = (w - iconW) / 2;
      const labelContentHeight = this.bottomTabLabelHeight;
      const tabContentHeight = this.text === '' ? iconH : iconH + this.iconLabelGap + labelContentHeight;
      const tabIconY = Math.max(0, (h - tabContentHeight) / 2);
      const labelY = tabIconY + iconH + this.iconLabelGap;
      const labelHeight = Math.max(18, h - labelY);
      const titleFontKey = this.bottomTabTitleFontKey !== '' ? this.bottomTabTitleFontKey : this.titleFontKey;
      return [
        Image({
          id: 'backgroundImage',
          imageUri: this.backgroundUri,
          color: this.backgroundColor,
          width: bgW,
          height: bgH,
        }).translation([bgX, bgY]),

        Image({
          id: 'iconImage',
          imageUri: this.iconUri,
          color: this.iconColor,
          width: iconW,
          height: iconH,
          styleKey: this.iconStyleKey,
        })
          .hidden(!hasIcon)
          .translation([tabIconX, tabIconY]),

        Label({
          id: 'sgLabel',
          text: this.text,
          fontKey: titleFontKey,
          width: w,
          height: labelHeight,
          verticalAlignment: SGVerticalAlignment.Top,
          horizontalAlignment: SGHorizontalAlignment.Center,
          color: this.color,
          leadingEllipsis: this.leadingEllipsis,
        })
          .hidden(this.collapsed)
          .translation([0, labelY]),
      ];
    }

    return [
      Image({
        id: 'backgroundImage',
        imageUri: this.backgroundUri,
        color: this.backgroundColor,
        width: bgW,
        height: bgH,
      }).translation([bgX, bgY]),

      Label({
        id: 'sgLabel',
        text: this.text,
        fontKey: this.titleFontKey,
        width: w - iconLabelOffset,
        height: h,
        verticalAlignment: SGVerticalAlignment.Center,
        horizontalAlignment: SGHorizontalAlignment.Left,
        color: this.color,
        leadingEllipsis: this.leadingEllipsis,
      })
        .hidden(this.collapsed)
        .translation([iconLabelOffset, 0]),

      Image({
        id: 'iconImage',
        imageUri: this.iconUri,
        color: this.iconColor,
        width: iconW,
        height: iconH,
        styleKey: this.iconStyleKey,
      })
        .hidden(!hasIcon)
        .translation([iconX, (h - iconH) / 2]),
    ];
  }

  /** Keep Selected styling when user presses Right to leave menu. */
  forceSelection(): void {
    this.updateViewStatus(ViewStatus.Selected);
  }

  /** Keep focus rect visible while the menu itself owns focus. */
  forceFocusSelected(): void {
    this.updateViewStatus(ViewStatus.FocusSelected);
  }

  /**
   * When focus leaves a side-menu item, keep only selected styling. The menu parent
   * applies FocusSelected again when focus is actually inside the menu.
   */
  override onBlur(): void {
    super.onBlur();
    if (this.bottomTabMode) {
      return;
    }
    this.updateViewStatus(ViewStatus.Selected);
  }

  override measure(): void {
    let w = this.width;
    let h = this.height;
    if (w === 0 || h === 0) {
      const size = this.measurementUtils.getTextSize({
        text: this.text,
        fontKey: this.titleFontKey,
        wrap: false,
        maxLines: 1,
        lineSpacing: 0,
        size: [this.width, this.height],
        fontStyleKey: '',
        numLines: 1,
        monospacedDigits: false,
      });
      if (w === 0) {
        const iconSpace = this.iconUri !== '' ? this.iconSize[0] + this.iconLabelGap : 0;
        w = size.width + 24 + iconSpace;
      }
      if (h === 0) {
        h = Math.max(this.iconSize[1], size.height) + 16;
      }
    }
    this.calculatedWidth = w;
    this.calculatedHeight = h;
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Ok && keyEvent.isKeyPress) {
      if (this.onClick) {
        const event: HosannaChannelSideMenuButtonEvent = {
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
    return this.configureAudioGuideItem(this.audioGuideItem || `Menu item: ${this.text}`);
  }

  override getAnimationPropsForStateProperty(prop: string): AnimationFieldBinding[] | undefined {
    if (prop === 'backgroundColor') {
      const bg = this.getSubView('backgroundImage', true);
      return bg ? [{ view: bg, field: 'color' }] : undefined;
    }
    if (prop === 'color') {
      const label = this.getSubView('sgLabel', true);
      return label ? [{ view: label, field: 'color' }] : undefined;
    }
    if (prop === 'iconColor') {
      const icon = this.getSubView('iconImage', true);
      return icon ? [{ view: icon, field: 'color' }] : undefined;
    }
    return super.getAnimationPropsForStateProperty(prop);
  }
}
