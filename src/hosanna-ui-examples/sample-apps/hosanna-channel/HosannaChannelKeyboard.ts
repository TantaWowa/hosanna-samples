// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelKeyboardViewStruct, HosannaChannelKeyboard } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelKeyboard-generated-struct';

export { HosannaChannelKeyboardViewStruct, HosannaChannelKeyboard };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { ViewState, ViewStruct, ViewStaticType, NextViewFocus } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { GridGroup } from '@hs-src/hosanna-ui/views/groups/GridGroup';
import { SGHorizontalAlignment, SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { SmallKeyboardView, type KeyboardKey } from '../search/SmallKeyboard';
import { NativeVoiceTextEditBox, NativeVoiceTextEditBoxView } from '@hs-src/hosanna-ui/views/controls/NativeVoiceTextEditBox';
import type { ImageView } from '@hs-src/hosanna-ui/views/primitives/Image';
import type { RectangleView } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import type { FocusChildChangeEvent } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import type { NativeVoiceTextEditBoxEvent } from '@hs-src/hosanna-ui/views/controls/NativeVoiceTextEditBox';
/**
 * HosannaChannelKeyboard extends SmallKeyboard with styled key backgrounds
 * for the Hosanna Channel search screen.
 */
const KEY_RECT_COLOR = '#652f9f';
const GRID_KEY_SIZE = 63;
const GRID_SPACING = 4;
const BOTTOM_ROW_HEIGHT = 44;
const BOTTOM_DELETE_WIDTH = 88;
const BOTTOM_SPACING = 4;
const BOTTOM_SPACE_WIDTH = 214;
const BOTTOM_BACKSPACE_WIDTH = 88;
const COMPACT_GRID_KEY_WIDTH = 54;
const COMPACT_GRID_KEY_HEIGHT = 44;
const COMPACT_GRID_SPACING = 3;
const COMPACT_BOTTOM_ROW_HEIGHT = 44;
const COMPACT_BOTTOM_KEYS_GAP = 15;
const COMPACT_TEXT_EDIT_BOX_Y = 0;
const COMPACT_TEXT_EDIT_BOX_HEIGHT = 44;
const COMPACT_KEYBOARD_GROUP_Y = 50;

export const HOSANNA_CHANNEL_COMPACT_KEYBOARD_HEIGHT =
  COMPACT_KEYBOARD_GROUP_Y +
  6 * COMPACT_GRID_KEY_HEIGHT +
  5 * COMPACT_GRID_SPACING +
  COMPACT_BOTTOM_KEYS_GAP +
  COMPACT_BOTTOM_ROW_HEIGHT;

const ICON_BUTTON_IDS: Record<string, string> = {
  deleteButton: 'deleteIcon',
  spaceButton: 'spaceIcon',
  backspaceButton: 'backspaceIcon',
};

@view('HosannaChannelKeyboard')
export class HosannaChannelKeyboardView extends SmallKeyboardView {
  @state keyLetterStyleKey = 'controls.Label.hosannaChannelKeyboardLetter';
  @state keyNumberStyleKey = 'controls.Label.hosannaChannelKeyboardNumber';
  @state compact = false;
  @state dense = false;
  @state showFocusIndicator = true;
  private lastFocusedIconButtonId: string | undefined;
  private _kbText = '';
  private _rebuildCount = 0;

  protected override getGridKeyWidth(): number {
    if (this.dense) return 30;
    return this.compact ? COMPACT_GRID_KEY_WIDTH : GRID_KEY_SIZE;
  }
  protected override getGridKeyHeight(): number {
    if (this.dense) return 30;
    return this.compact ? COMPACT_GRID_KEY_HEIGHT : GRID_KEY_SIZE;
  }
  protected override getGridSpacing(): number {
    if (this.dense) return 2;
    return this.compact ? COMPACT_GRID_SPACING : GRID_SPACING;
  }
  protected override getBottomRowKeyHeight(): number {
    if (this.dense) return 28;
    return this.compact ? COMPACT_BOTTOM_ROW_HEIGHT : BOTTOM_ROW_HEIGHT;
  }
  protected override getBottomRowDeleteKeyWidth(): number {
    if (this.dense) return 48;
    return this.compact ? 72 : BOTTOM_DELETE_WIDTH;
  }
  protected override getBottomRowSpaceKeyWidth(): number {
    if (this.dense) return 92;
    return this.compact ? 184 : BOTTOM_SPACE_WIDTH;
  }
  protected override getBottomRowSpacing(): number {
    if (this.dense) return 2;
    return this.compact ? 3 : BOTTOM_SPACING;
  }

  private getBottomRowBackspaceKeyWidth(): number {
    if (this.dense) return 48;
    return this.compact ? 72 : BOTTOM_BACKSPACE_WIDTH;
  }

  private getTextEditBoxY(): number {
    if (this.dense) return 0;
    return this.compact ? COMPACT_TEXT_EDIT_BOX_Y : 0;
  }

  private getTextEditBoxHeight(): number {
    if (this.dense) return 40;
    return this.compact ? COMPACT_TEXT_EDIT_BOX_HEIGHT : 58;
  }

  private getKeyboardGroupY(): number {
    if (this.dense) return 46;
    return this.compact ? COMPACT_KEYBOARD_GROUP_Y : 74;
  }

  private getBottomKeysGap(): number {
    if (this.dense) return 8;
    return this.compact ? COMPACT_BOTTOM_KEYS_GAP : this.bottomKeysGap;
  }

  private getKeyAtKeyboardPoint(localX: number, localY: number): KeyboardKey | undefined {
    const keyWidth = this.getGridKeyWidth();
    const keyHeight = this.getGridKeyHeight();
    const spacing = this.getGridSpacing();
    const gridStepX = keyWidth + spacing;
    const gridStepY = keyHeight + spacing;
    const gridHeight = 6 * keyHeight + 5 * spacing;

    if (localY >= 0 && localY <= gridHeight) {
      const col = Math.floor(localX / gridStepX);
      const row = Math.floor(localY / gridStepY);
      const insideKeyX = localX - col * gridStepX <= keyWidth;
      const insideKeyY = localY - row * gridStepY <= keyHeight;
      if (col >= 0 && col < 6 && row >= 0 && row < 6 && insideKeyX && insideKeyY) {
        return this.keys[row * 6 + col];
      }
    }

    const bottomY = 6 * gridStepY + this.getBottomKeysGap();
    const bottomHeight = this.getBottomRowKeyHeight();
    if (localY < bottomY || localY > bottomY + bottomHeight) return undefined;

    const deleteWidth = this.getBottomRowDeleteKeyWidth();
    const spaceWidth = this.getBottomRowSpaceKeyWidth();
    const backspaceWidth = this.getBottomRowBackspaceKeyWidth();
    const bottomSpacing = this.getBottomRowSpacing();
    if (localX >= 0 && localX <= deleteWidth) {
      return { key: 'delete', styleKey: '', fragmentStyleKey: '', index: [0, 6] };
    }
    const spaceX = deleteWidth + bottomSpacing;
    if (localX >= spaceX && localX <= spaceX + spaceWidth) {
      return { key: 'space', styleKey: '', fragmentStyleKey: '', index: [1, 6] };
    }
    const backspaceX = spaceX + spaceWidth + bottomSpacing;
    if (localX >= backspaceX && localX <= backspaceX + backspaceWidth) {
      return { key: 'backspace', styleKey: '', fragmentStyleKey: '', index: [2, 6] };
    }
    return undefined;
  }

  private getPointerKey(keyEvent: HsInputEvent): KeyboardKey | undefined {
    const sourceAdapter: string = keyEvent.sourceAdapter ?? '';
    if (sourceAdapter.indexOf('touch') < 0 && sourceAdapter.indexOf('Touch') < 0 && sourceAdapter.indexOf('mouse') < 0) {
      return undefined;
    }
    if (keyEvent.sceneX === undefined || keyEvent.sceneY === undefined) return undefined;
    const keyboardGroup = this.getSubView('keyboardGroup', true) as unknown as {
      getBoundsInApp?: () => { x: number; y: number };
    } | undefined;
    const bounds = keyboardGroup?.getBoundsInApp?.();
    if (!bounds) return undefined;
    return this.getKeyAtKeyboardPoint(keyEvent.sceneX - bounds.x, keyEvent.sceneY - bounds.y);
  }

  private resolveKeyInputData(keyEvent: HsInputEvent, explicitKey?: KeyboardKey): KeyboardKey | undefined {
    return this.getPointerKey(keyEvent) ?? explicitKey ?? keyEvent.view?.getCustomData<KeyboardKey>();
  }

  private applyHosannaKeyAction(key: string): void {
    switch (key) {
      case 'space':
        this._kbText += ' ';
        break;
      case 'delete':
        this._kbText = '';
        break;
      case 'backspace':
        this._kbText = this._kbText.slice(0, -1);
        break;
      default:
        this._kbText += key;
        break;
    }

    const textEditBox = this.getSubView<NativeVoiceTextEditBoxView>('textEditBox', true);
    if (textEditBox) {
      textEditBox.text = this._kbText.trim() !== '' ? this._kbText : '';
    }
  }

  private setIconButtonFocusState(buttonId: string, focused: boolean): void {
    const iconId = ICON_BUTTON_IDS[buttonId];
    if (!iconId) return;
    const btn = this.getSubView(buttonId, true);
    if (!btn) return;
    const rect = btn.children[0] as unknown as RectangleView;
    const icon = btn.children[1] as unknown as ImageView;
    if (!this.showFocusIndicator) {
      if (rect) rect.color = KEY_RECT_COLOR;
      if (icon) icon.color = '#FFFFFF';
      return;
    }
    if (rect) rect.color = focused ? '#ffffff' : KEY_RECT_COLOR;
    if (icon) icon.color = focused ? '#000000' : '#FFFFFF';
  }

  private onBottomRowFocusChange = (event: FocusChildChangeEvent): void => {
    if (this.lastFocusedIconButtonId) {
      this.setIconButtonFocusState(this.lastFocusedIconButtonId, false);
      this.lastFocusedIconButtonId = undefined;
    }
    const focused = event.focusTarget;
    if (focused && ICON_BUTTON_IDS[focused.id]) {
      this.setIconButtonFocusState(focused.id, true);
      this.lastFocusedIconButtonId = focused.id;
    }
    const focusGroup = this.getSubView('focusIndicatorGroup', true);
    if (focusGroup) {
      focusGroup.visible = false;
    }
  };

  private onGridFocusChange = (event: FocusChildChangeEvent): void => {
    const focusedChild = event.view;
    const key = focusedChild?.getCustomData<KeyboardKey>();
    if (this.lastFocusedIconButtonId) {
      this.setIconButtonFocusState(this.lastFocusedIconButtonId, false);
      this.lastFocusedIconButtonId = undefined;
    }
    if (focusedChild && key) {
      const index = key.index;
      if (index) {
        this.adjustFocusIndicator(key);
        const focusGroup = this.getSubView('focusIndicatorGroup', true);
        if (focusGroup) {
          focusGroup.visible = this.showFocusIndicator;
        }
      }
    }
  };

  protected override onKeyboardHsInputEvent(keyEvent: HsInputEvent, explicitKey?: KeyboardKey): void {
    if (keyEvent.key === Key.Ok && keyEvent.isKeyPress) {
      const customData = this.resolveKeyInputData(keyEvent, explicitKey);
      if (!customData) return;

      this.applyHosannaKeyAction(customData.key);
      this.adjustFocusIndicator(customData);
      this.onTextChange?.(this.createDataEvent('textEvent', this._kbText));
      keyEvent.preventDefault = true;
    }
  }

  protected override onVoiceTextChange(event: NativeVoiceTextEditBoxEvent): void {
    if (event.text !== undefined) {
      this._kbText = event.text;
      this.onTextChange?.(this.createDataEvent('textEvent', this._kbText));
    }
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    this._rebuildCount++;
    this.bottomKeysGap = this.dense ? 8 : 15;
    const keys = this.keys;
    const keyWidth = this.getGridKeyWidth();
    const keyHeight = this.getGridKeyHeight();
    const spacing = this.getGridSpacing();
    const bottomRowHeight = this.getBottomRowKeyHeight();
    const bottomDeleteWidth = this.getBottomRowDeleteKeyWidth();
    const bottomSpaceWidth = this.getBottomRowSpaceKeyWidth();
    const bottomBackspaceWidth = this.getBottomRowBackspaceKeyWidth();
    const bottomSpacing = this.getBottomRowSpacing();
    const bottomKeysGap = this.getBottomKeysGap();
    const totalGridWidth = 6 * keyWidth + 5 * spacing;
    const totalKeyboardWidth = Math.max(totalGridWidth, bottomDeleteWidth + bottomSpaceWidth + bottomBackspaceWidth + 2 * bottomSpacing);
    const letterStyle = this.keyLetterStyleKey;
    const numberStyle = this.keyNumberStyleKey;
    const iconSize = this.dense ? 16 : 22;
    return [
      Group([
        Group([
          VGroup([
            GridGroup(
              keys.map((key) => {
                const styleKey = key.styleKey === this.letterFontStyleKey ? letterStyle : numberStyle;
                const labelState = this.dense || this.compact
                  ? {
                      id: key.key,
                      height: keyHeight,
                      width: keyWidth,
                      text: key.key,
                      color: '#FFFFFF',
                      fontKey: this.dense ? '~theme.fonts.text-bold-20' : '~theme.fonts.text-bold-24',
                      horizontalAlignment: SGHorizontalAlignment.Center,
                      verticalAlignment: SGVerticalAlignment.Center,
                    }
                  : {
                      id: key.key,
                      height: keyHeight,
                      width: keyWidth,
                      text: key.key,
                      styleKey,
                      horizontalAlignment: SGHorizontalAlignment.Center,
                      verticalAlignment: SGVerticalAlignment.Center,
                    };
                return Group([
                  Rectangle({
                    width: keyWidth,
                    height: keyHeight,
                    color: KEY_RECT_COLOR,
                  }),
                  Label(labelState),
                ])
                  .id(key.key)
                  .canReceiveFocus(true)
                  .customData(key)
                  .onInputEvent((event) => this.onKeyboardHsInputEvent(event, key))
                  .translation([0, 0]);
              })
            )
              .id('gridGroup')
              .isInitialFocus()
              .staticType(ViewStaticType.Complete)
              .columns(6)
              .itemSpacing(spacing)
              .onFocusedChildChange(this.onGridFocusChange),

            HGroup([
              Group([
                Rectangle({ width: bottomDeleteWidth, height: bottomRowHeight, color: KEY_RECT_COLOR }),
                Image({
                  id: 'deleteIcon',
                  imageUri: 'pkg:/assets/images/hosanna-channel/keyboard-delete.png',
                  color: '#FFFFFF',
                  width: iconSize,
                  height: iconSize,
                })
                  .translation([(bottomDeleteWidth - iconSize) / 2, (bottomRowHeight - iconSize) / 2]),
              ])
                .id('deleteButton')
                .canReceiveFocus(true)
                .onInputEvent((event) => this.onKeyboardHsInputEvent(event, { key: 'delete', index: [0, 6], styleKey: '', fragmentStyleKey: '' }))
                .customData({ key: 'delete', index: [0, 6] }),
              Group([
                Rectangle({ width: bottomSpaceWidth, height: bottomRowHeight, color: KEY_RECT_COLOR }),
                Image({
                  id: 'spaceIcon',
                  imageUri: 'pkg:/assets/images/hosanna-channel/keyboard-space.png',
                  color: '#FFFFFF',
                  width: 60,
                  height: 10,
                })
                  .translation([(bottomSpaceWidth - 60) / 2, (bottomRowHeight - 10) / 2]),
              ])
                .id('spaceButton')
                .canReceiveFocus(true)
                .onInputEvent((event) => this.onKeyboardHsInputEvent(event, { key: 'space', index: [1, 6], styleKey: '', fragmentStyleKey: '' }))
                .customData({ key: 'space', index: [1, 6] }),
              Group([
                Rectangle({ width: bottomBackspaceWidth, height: bottomRowHeight, color: KEY_RECT_COLOR }),
                Image({
                  id: 'backspaceIcon',
                  imageUri: 'pkg:/assets/images/hosanna-channel/keyboard-backspace.png',
                  color: '#FFFFFF',
                  width: iconSize,
                  height: iconSize,
                })
                  .translation([(bottomBackspaceWidth - iconSize) / 2, (bottomRowHeight - iconSize) / 2]),
              ])
                .id('backspaceButton')
                .canReceiveFocus(true)
                .onInputEvent((event) => this.onKeyboardHsInputEvent(event, { key: 'backspace', index: [2, 6], styleKey: '', fragmentStyleKey: '' }))
                .customData({ key: 'backspace', index: [2, 6] }),
            ])
              .itemSpacing(bottomSpacing)
              .onFocusedChildChange(this.onBottomRowFocusChange)
              .nextFocusMap({
                right: 'collectionView',
                down: NextViewFocus.None,
              }),
          ]).itemSpacing(bottomKeysGap),
          Group([
            Image({
              id: 'focusIndicator',
              imageUri: 'pkg:/assets/images/sampleApps/detailsScreen/rectangle_64-fhd.9.png',
              color: '#ffffff',
              height: keyHeight,
            }),
            Label({
              id: 'focusIndicatorLabel',
              height: keyHeight,
              color: '#000000',
              fontKey: this.dense ? '~theme.fonts.text-bold-20' : this.compact ? '~theme.fonts.text-bold-24' : '~theme.fonts.text-bold-28',
              horizontalAlignment: SGHorizontalAlignment.Center,
              verticalAlignment: SGVerticalAlignment.Center,
            }),
          ])
          .id('focusIndicatorGroup')
            .visible(false)
            .canReceiveFocus(false),
        ])
          .id('keyboardGroup')
          .translation([0, this.getKeyboardGroupY()])
          .canReceiveFocus(true)
          .onInputEvent(this.onKeyboardHsInputEvent.bind(this)),
      ])
        .id('keyboardWrapper')
        .nextFocusMap({
          up: 'textEditBox',
          right: 'collectionView',
        })
        .onFocusedChildChange((event) => {
          const focusTarget = event.focusTarget;
          const isBottomRowButton = focusTarget != null && ICON_BUTTON_IDS[focusTarget.id] !== undefined;
          const focusGroup = this.getSubView('focusIndicatorGroup', true);
          if (focusGroup && !isBottomRowButton) {
            focusGroup.visible = this.showFocusIndicator;
          }
        })
        .onBlur(() => {
          const focusGroup = this.getSubView('focusIndicatorGroup', true);
          if (focusGroup) {
            focusGroup.visible = false;
          }
          if (this.lastFocusedIconButtonId) {
            this.setIconButtonFocusState(this.lastFocusedIconButtonId, false);
            this.lastFocusedIconButtonId = undefined;
          }
        }),
      Group([
        NativeVoiceTextEditBox({
          backgroundUri: 'pkg:/assets/images/sampleApps/detailsScreen/rectangle_64-fhd.9.png',
          textColor: '#FFFFFF',
          id: 'textEditBox',
          text: this._kbText?.trim() !== '' ? this._kbText : '',
          placeholderText: '',
          hintText: '',
          secureMode: false,
          voiceEnabled: true,
          width: totalKeyboardWidth,
          height: this.getTextEditBoxHeight(),
        })
          .translation([0, this.getTextEditBoxY()])
          .onTextChange(this.onVoiceTextChange.bind(this)),
      ])
        .nextFocusMap({
          down: 'keyboardGroup',
        }),
    ];
  }

}
