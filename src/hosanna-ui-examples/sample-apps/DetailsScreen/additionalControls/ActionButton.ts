// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ActionButtonViewStruct, ActionButton } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/additionalControls/ActionButton-generated-struct';

export { ActionButtonViewStruct, ActionButton };


import { layoutState, state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewEvent, ViewEventHandler, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { IIdentifiable } from '@hs-src/hosanna-bridge-core/brs-api';
import { SGHorizontalAlignment, SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { ActionButtonActionType } from '../details-screen-api';
import { IAudioGuideItem } from '@hs-src/hosanna-ui/hosanna-api';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ActionButtonEvent extends ViewEvent<ActionButtonView> { }


export interface ActionButtonState extends ViewState {
  text?: string;
  isSelected?: boolean;
  isFocused?: boolean;
  titleFontKey?: string;
  iconUri?: string;
  color?: string;
  actionData?: IIdentifiable;
  knownActionType?: ActionButtonActionType;
  onClick?: ViewEventHandler<ActionButtonEvent>;
}

@view('ActionButton')
export class ActionButtonView extends BaseView<ActionButtonState> {
  @state text = 'Click me';
  @state isSelected = false;
  @state isFocused = false;
  @state iconUri = '';
  @state color = '#ffffff';
  @state titleFontKey = 'Medium,16';
  @state backgroundColor = '#000000';
  @state actionData?: IIdentifiable;
  @state knownActionType = ActionButtonActionType.None;
  //FIXMETRANSPILE
  @layoutState width = 60;
  @layoutState height = 50;

  //is this state
  @state onClick?: ViewEventHandler<ActionButtonEvent>;

  private debounce?: ReturnType<typeof setTimeout>;

  protected defaultStyleKey? = 'controls.ActionButton.default';
  compositeView = false;

  protected override getViews(): ViewStruct<ViewState>[] {
    console.debug('label ', this.text, ' is focused ', this.isFocused, ' is selected ', this.isSelected);
    return [
      VGroup([
        Label({ text: this.text.toLocaleUpperCase() })
          .opacity(this.isFocused ? 1 : 0)
          .fontKey(this.titleFontKey)
          .horizontalAlignment(SGHorizontalAlignment.Center)
          .verticalAlignment(SGVerticalAlignment.Center)
          .height(25)
          .color(this.color),
        Spacer({ height: 5 }),
        Image({ imageUri: this.resolveImageUri() })
          .visible(this.iconUri !== '')
          .size(this.width, this.height)
          .imageUri(this.resolveImageUri())
      ])
        .height(this.height)
        .width(this.width)
        .vertAlignment(SGVerticalAlignment.Bottom)
        .horizAlignment(SGHorizontalAlignment.Center),
    ];
  }

  private resolveImageUri(): string {
    if (this.iconUri) {
      const prefix = 'pkg:/assets/images/sampleApps/detailsScreen/';
      if (this.isFocused) {
        return this.isSelected
          ? `${prefix}${this.iconUri}-selected@res.png`
          : `${prefix}${this.iconUri}-focused@res.png`;
      } else {
        return this.isSelected
          ? `${prefix}${this.iconUri}@res.png`
          : `${prefix}${this.iconUri}-default@res.png`;
      }
    } else {
      return '';
    }
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Ok) {
      if (this.knownActionType !== ActionButtonActionType.None) {
        this.performKnownActionDebounced();
      }
      if (this.onClick) {
        const event: ActionButtonEvent = {
          view: this,
          type: 'click',
          preventDefault: false,
        };
        //to debug
        this.onClick(event);
        keyEvent.preventDefault = true;
      }
    }
    super.onInputEvent(keyEvent);
  }

  private performKnownAction() {
    if (!this.actionData) {
      console.error('Action data is required to perform known action', this.knownActionType);
      return;
    }
    //whoever calls this should be responsible for updating the state
  }

  private performKnownActionDebounced() {
    clearTimeout(this.debounce);
    this.debounce = setTimeout(() => {
      this.performKnownAction();
    }, 500);
  }

  override onUnmount(): void {
    if (this.debounce) {
      clearTimeout(this.debounce);
    }
    super.onUnmount();
  }

  override getAudioGuideItem(): IAudioGuideItem {
    return this.configureAudioGuideItem(this.audioGuideItem || `Button: ${this.text}. Selected ${this.isSelected ? 'yes' : 'no'}.`);
  }
}
