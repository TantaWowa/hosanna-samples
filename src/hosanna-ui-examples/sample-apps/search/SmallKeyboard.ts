// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { SmallKeyboardViewStruct, SmallKeyboard } from '@hs-generated/hosanna-ui-examples/sample-apps/search/SmallKeyboard-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { SmallKeyboardState } from '@hs-generated/hosanna-ui-examples/sample-apps/search/SmallKeyboard-generated-struct';
export { SmallKeyboardViewStruct, SmallKeyboard };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { FocusChildChangeEvent, IHosannaView, ViewDataEventHandler, ViewEvent, ViewState, ViewStaticType, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { GridGroup } from '@hs-src/hosanna-ui/views/groups/GridGroup';
import { ISGNLabel, SGHorizontalAlignment, SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Image, ImageView } from '@hs-src/hosanna-ui/views/primitives/Image';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { LabelView } from '@hs-src/hosanna-ui/views/primitives/Label';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { NativeVoiceTextEditBox, NativeVoiceTextEditBoxEvent, NativeVoiceTextEditBoxView } from '@hs-src/hosanna-ui/views/controls/NativeVoiceTextEditBox';
import { FragmentView } from '@hs-src/hosanna-ui/views/controls/FragmentView';
import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { IViewFragmentProvider } from '@hs-src/hosanna-ui/views/lib/ViewFragmentProvider';
import { ViewFragmentCallbackHandler, ViewFragmentCallbackType } from '@hs-src/hosanna-ui/views/lib/AppConfig';

export interface SmallKeyboardEvent extends ViewEvent<SmallKeyboardView> {
  text?: string;
  letterFontStyle: string;
  focusFontStyle: string;
  focusBackgroundColor: string;
}

export interface KeyboardKey {
  key: string;
  styleKey: string;
  fragmentStyleKey: string;
  index: [number, number];
}

//NOTE - we might rewrite this with imperical style, if performance is an issue
@view('SmallKeyboard')
export class SmallKeyboardView extends BaseExampleScreenView<SmallKeyboardState> {
  @inject() private viewFragmentProvider!: IViewFragmentProvider;

  @state isResetRequired = false;
  @state text = '';
  @state placeholderText = 'Search';
  @state onTextChange?: ViewDataEventHandler<string>;
  @state letterFontStyleKey = 'controls.Label.smallKeyboardLetter';
  @state numberFontStyleKey = 'controls.Label.smallKeyboardNumber';
  @state focusBackgroundColor = '#aaaaaa';

  private currentText = '';

  protected keys: KeyboardKey[] = [
    { key: 'a', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [0, 0] },
    { key: 'b', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [1, 0] },
    { key: 'c', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [2, 0] },
    { key: 'd', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [3, 0] },
    { key: 'e', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [4, 0] },
    { key: 'f', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [5, 0] },
    { key: 'g', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [0, 1] },
    { key: 'h', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [1, 1] },
    { key: 'i', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [2, 1] },
    { key: 'j', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [3, 1] },
    { key: 'k', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [4, 1] },
    { key: 'l', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [5, 1] },
    { key: 'm', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [0, 2] },
    { key: 'n', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [1, 2] },
    { key: 'o', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [2, 2] },
    { key: 'p', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [3, 2] },
    { key: 'q', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [4, 2] },
    { key: 'r', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [5, 2] },
    { key: 's', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [0, 3] },
    { key: 't', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [1, 3] },
    { key: 'u', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [2, 3] },
    { key: 'v', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [3, 3] },
    { key: 'w', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [4, 3] },
    { key: 'x', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [5, 3] },
    { key: 'y', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [0, 4] },
    { key: 'z', styleKey: this.letterFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyLetter', index: [1, 4] },
    { key: '1', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [2, 4] },
    { key: '2', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [3, 4] },
    { key: '3', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [4, 4] },
    { key: '4', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [5, 4] },
    { key: '5', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [0, 5] },
    { key: '6', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [1, 5] },
    { key: '7', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [2, 5] },
    { key: '8', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [3, 5] },
    { key: '9', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [4, 5] },
    { key: '0', styleKey: this.numberFontStyleKey, fragmentStyleKey: 'smallKeyboard.keyNumber', index: [5, 5] },
  ];

  private keyWidth = 63;
  private keyHeight = 63;
  private spaceKeyWidth = 4 * this.keyWidth;
  private deleteKeyWidth = 2 * this.keyWidth;
  protected bottomKeysGap = 15;

  constructor() {
    super();
    this.registerFragmentCallbacks();
  }

  private registerFragmentCallbacks(): void {
    this.viewFragmentProvider.registerViewFragmentCallback<ViewFragmentCallbackHandler>(
      ViewFragmentCallbackType.OnDataChange,
      'smallKeyboardApplyKeyText',
      (_host, fragment, data) => {
        const label = fragment.viewsById['label'] as ISGNLabel | undefined;
        const key = data?.key;
        if (label && typeof key === 'string') {
          label.text = key;
        }
      }
    );
  }

  protected getGridKeyWidth(): number {
    return this.keyWidth;
  }
  protected getGridKeyHeight(): number {
    return this.keyHeight;
  }
  protected getGridSpacing(): number {
    return 0;
  }
  protected getBottomRowKeyHeight(): number {
    return this.keyHeight;
  }
  protected getBottomRowDeleteKeyWidth(): number {
    return this.deleteKeyWidth;
  }
  protected getBottomRowSpaceKeyWidth(): number {
    return this.spaceKeyWidth;
  }
  protected getBottomRowSpacing(): number {
    return 0;
  }

  override applyInitialState(state: Partial<SmallKeyboardState>): void {
    super.applyInitialState(state);
    this.currentText = this.text ?? '';
  }

  override setField<K extends keyof SmallKeyboardState>(field: K, value: SmallKeyboardState[K]): void {
    if (field === 'text') {
      this.state[field] = value;
      this.currentText = (value as string | undefined) ?? '';
      this.updateTextEditBox(this.currentText);
      return;
    }
    super.setField(field, value);
  }

  // protected onViewPhaseChange(phase: ViewPhase): void {
  //   if (phase === ViewPhase.Mounted) {
  //     setInterval(() => {
  //       const textEditBox = this.getSubView<NativeVoiceTextEditBoxView>('textEditBox');
  //       console.info('textEditBox.voiceEnabled', textEditBox?.voiceEnabled);
  //       if (textEditBox) {
  //         textEditBox.voiceEnabled = !textEditBox.voiceEnabled;
  //       }
  //     }, 3000);
  //   }
  // }


  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Group([

        Group([
          VGroup([
            GridGroup(
              this.keys.map((key) => {
                return FragmentView({
                  id: key.key,
                  fragmentStyleKey: key.fragmentStyleKey,
                  itemContent: { key: key.key },
                  width: this.keyWidth,
                  height: this.keyHeight,
                  canReceiveFocus: true,
                  customData: key,
                })
              })
            )
              .id('gridGroup')
              .isInitialFocus()
              .staticType(ViewStaticType.Complete)
              .columns(6)
              .onFocusedChildChange(this.onKeyboardFocusedChildChange.bind(this)),

            HGroup([
              FragmentView({
                id: 'spaceButton',
                fragmentStyleKey: 'smallKeyboard.spaceKey',
                itemContent: { key: 'space' },
                width: this.spaceKeyWidth,
                height: this.keyHeight,
                canReceiveFocus: true,
                customData: { key: 'space', fragmentStyleKey: 'smallKeyboard.spaceKey', styleKey: '', index: [0, 6] }
              }),

              FragmentView({
                id: 'deleteButton',
                fragmentStyleKey: 'smallKeyboard.deleteKey',
                itemContent: { key: 'delete' },
                width: this.deleteKeyWidth,
                height: this.keyHeight,
                canReceiveFocus: true,
                customData: { key: 'delete', fragmentStyleKey: 'smallKeyboard.deleteKey', styleKey: '', index: [1, 6] }
              })
            ])
              .onFocusedChildChange(this.onKeyboardFocusedChildChange.bind(this))
          ])
            .itemSpacing(this.bottomKeysGap),
          Group([

            Image({
              id: 'focusIndicator',
              imageUri: 'pkg:/assets/images/controls/button-background-fhd.9.png',
              color: '#ffffff',
              // width: this.focusIndicatorWidth,
              height: this.keyHeight,
            }),
            Label({
              id: 'focusIndicatorLabel',
              height: this.keyHeight,
              color: '#000000',
              horizontalAlignment: SGHorizontalAlignment.Center,
              verticalAlignment: SGVerticalAlignment.Center,
            }),
            Image({
              id: 'focusIndicatorIcon',
              color: '#000000',
            })
          ])
            .id('focusIndicatorGroup')
            .canReceiveFocus(false),
        ])
          .id('keyboardGroup')
          .translation([0, 111])
          .canReceiveFocus(true)
          .onInputEvent(this.onKeyboardHsInputEvent.bind(this)),
      ]).nextFocusMap({
        up: 'textEditBox',
      })
        .onBlur(() => {
          console.info('Search keyboard blurred');
          this.getSubView<LabelView>('focusIndicatorGroup')!.visible = false;
        })
        .onFocusedChildChange((event) => {
          console.info('Search keyboard focused');
          this.getSubView<LabelView>('focusIndicatorGroup')!.visible = true;
        }),
      NativeVoiceTextEditBox({
        backgroundUri: 'pkg:/assets/images/controls/search-input-bg@res.png',
        id: 'textEditBox',
        text: this.getDisplayText(),
        placeholderText: this.placeholderText,
        hintText: this.placeholderText,
        secureMode: false,
        voiceEnabled: true,
        width: 360,
      }).nextFocusMap({
        down: 'keyboardGroup',
      })
        .onTextChange(this.onVoiceTextChange.bind(this)),
    ];
  }

  protected onVoiceTextChange(event: NativeVoiceTextEditBoxEvent): void {
    if (event.text !== undefined) {
      this.currentText = event.text;
      this.state.text = event.text;
      this.onTextChange?.(this.createDataEvent('textEvent', this.currentText));
    }
  }

  private getDisplayText(): string {
    return this.currentText?.trim() !== '' ? this.currentText : this.placeholderText;
  }

  private updateTextEditBox(text: string): void {
    const textEditBox = this.getSubView<NativeVoiceTextEditBoxView>('textEditBox');
    if (!textEditBox) {
      return;
    }
    const textEditBoxState = (textEditBox as unknown as { state: { text: string; cursorPosition: number } }).state;
    textEditBoxState.text = text;
    textEditBoxState.cursorPosition = text.length;
    if (textEditBox.renderer) {
      textEditBox.renderer.text = text;
      textEditBox.renderer.cursorPosition = text.length;
    }
  }

  private calculateFocusIndicatorWidth(columnIndex: number, rowIndex: number): number {
    if (rowIndex === 6) {
      const delW = this.getBottomRowDeleteKeyWidth();
      const spaceW = this.getBottomRowSpaceKeyWidth();
      return columnIndex === 0 ? spaceW : delW;
    }
    return this.getGridKeyWidth();
  }

  private calculateFocusIndicatorPosition(columnIndex: number, rowIndex: number): [number, number] {
    const yOffset = rowIndex === 6 ? this.bottomKeysGap : 0;
    const spacing = this.getGridSpacing();
    const gridKeyW = this.getGridKeyWidth();
    const gridKeyH = this.getGridKeyHeight();
    let xPos = columnIndex * (gridKeyW + spacing);
    if (rowIndex === 6) {
      const delW = this.getBottomRowDeleteKeyWidth();
      const spaceW = this.getBottomRowSpaceKeyWidth();
      const bottomSpacing = this.getBottomRowSpacing();
      if (columnIndex === 1) xPos = spaceW + bottomSpacing;
      else if (columnIndex === 2) xPos = spaceW + bottomSpacing + delW + bottomSpacing;
      else xPos = 0;
    }
    return [xPos, rowIndex * (gridKeyH + spacing) + yOffset];
  }

  private getKeyboardLocalPosition(view: IHosannaView<ViewState>): [number, number] | undefined {
    let x = 0;
    let y = 0;
    let current: IHosannaView<ViewState> | undefined = view;

    while (current && current.id !== 'keyboardGroup') {
      x += current.calculatedX ?? 0;
      y += current.calculatedY ?? 0;
      current = current.parent;
    }

    return current?.id === 'keyboardGroup' ? [x, y] : undefined;
  }

  protected adjustFocusIndicator(key: KeyboardKey, focusedView?: IHosannaView<ViewState>): void {
    const [columnIndex, rowIndex] = key.index;
    const focusIndicatorWidth = this.calculateFocusIndicatorWidth(columnIndex, rowIndex);
    const focusIndicatorTranslation = focusedView
      ? this.getKeyboardLocalPosition(focusedView) ?? this.calculateFocusIndicatorPosition(columnIndex, rowIndex)
      : this.calculateFocusIndicatorPosition(columnIndex, rowIndex);
    const focusIndicatorLabel = this.getSubView<LabelView>('focusIndicatorLabel')!;
    const focusIndicatorGroup = this.getSubView<LabelView>('focusIndicatorGroup')!;
    const focusIndicatorImage = this.getSubView<LabelView>('focusIndicator')!;
    const focusIndicatorIcon = this.getSubView<ImageView>('focusIndicatorIcon')!;
    const isIconOnlyKey = key.key === 'delete' || key.key === 'space' || key.key === 'backspace';
    const indicatorHeight = rowIndex === 6 ? this.getBottomRowKeyHeight() : this.getGridKeyHeight();
    focusIndicatorImage.width = focusIndicatorWidth;
    focusIndicatorImage.height = indicatorHeight;
    focusIndicatorLabel.width = focusIndicatorWidth;
    focusIndicatorLabel.height = indicatorHeight;
    focusIndicatorLabel.text = key.key;
    focusIndicatorLabel.visible = !isIconOnlyKey;
    focusIndicatorIcon.visible = isIconOnlyKey;
    if (isIconOnlyKey) {
      const iconWidth = key.key === 'space' ? 90 : 33;
      const iconHeight = key.key === 'space' ? 12 : 33;
      focusIndicatorIcon.width = iconWidth;
      focusIndicatorIcon.height = iconHeight;
      focusIndicatorIcon.imageUri = key.key === 'space'
        ? 'pkg:/assets/images/icons/long-space-fhd.png'
        : 'pkg:/assets/images/icons/delete-key-fhd.png';
      focusIndicatorIcon.translation = [
        (focusIndicatorWidth - iconWidth) / 2,
        (indicatorHeight - iconHeight) / 2
      ];
    }
    focusIndicatorGroup.translation = focusIndicatorTranslation;
  }

  private performKeyAction(key: string): void {
    switch (key) {
      case 'space':
        this.currentText += ' ';
        break;
      case 'delete':
        this.currentText = '';
        break;
      case 'backspace':
        this.currentText = this.currentText.slice(0, -1);
        break;
      default:
        this.currentText += key;
        break;
    }
    this.state.text = this.currentText;
    this.updateTextEditBox(this.currentText);
  }

  // this will work only with corresponding changes in the BaseView:
  // applyLayoutStateToNativeRenderer() =>
  // if (state.translation !== undefined) {
  //    fieldsToUpdate['translation'] = state.translation;
  // }
  protected onKeyboardFocusedChildChange(event: FocusChildChangeEvent): void {
    const focusedChild = event.focusTarget;
    const key = focusedChild.getCustomData<KeyboardKey>();
    if (focusedChild && key) {
      const index = key.index;
      if (!index) {
        return;
      }
      // hs:disable-next-line HS-1037
      this.adjustFocusIndicator(key, focusedChild);
    }
  }

  protected onKeyboardHsInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Ok && keyEvent.isKeyPress) {
      const customData = keyEvent.view.getCustomData<KeyboardKey>();
      this.performKeyAction(customData.key);
      this.adjustFocusIndicator(customData, keyEvent.view as IHosannaView<ViewState>);
      this.onTextChange?.(this.createDataEvent('textEvent', this.currentText));
      keyEvent.preventDefault = true;
    }
  }

}
