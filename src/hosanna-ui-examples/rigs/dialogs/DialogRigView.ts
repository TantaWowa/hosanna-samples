// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { DialogRigViewViewStruct, DialogRigView } from '@hs-generated/hosanna-ui-examples/rigs/dialogs/DialogRigView-generated-struct';

import { view } from '@hs-src/hosanna-ui/lib/decorators';


export { DialogRigViewViewStruct, DialogRigView }
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';

import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';
import { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { getRandomDialogBackgroundColor, SimpleDialogView } from './SimpleDialogView';
import { ViewStatus } from '@hs-src/hosanna-ui/hosanna-api';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { Dialog } from '@hs-src/hosanna-ui/views/dialogs/Dialog';

export interface DialogRigViewState extends ViewState {
  name?: string;
  isActive?: boolean;
  showFirstLabel?: boolean;
  count?: number;
  // rectangleHeight?: string;
}

@view('DialogRigView')
export class DialogRigViewView extends BaseExampleScreenView<DialogRigViewState> {

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      HGroup([
        Button({
          id: 'simpleButton2',
          text: 'This button does nothing',
        })
          .styleKey('controls.Button.primary')
          .isInitialFocus(),
        Spacer({ width: 40 }),
        Button({
          id: 'simpleButton',
          text: 'This button opens a SimpleDialog view',
        }).styleKey('controls.Button.primary')
          .viewStatus(this.focusId === 'simpleButton' ? ViewStatus.Focused : ViewStatus.Normal)
          .onClick(() => {
            console.info('pushing dialog');
            const dialog = SimpleDialogView({
              id: this.id + '_simpleDialog',
              title: 'Simple Dialog',
              message: 'This is a simple dialog.',
              backgroundColor: getRandomDialogBackgroundColor(),
              okText: 'OK',
              cancelText: 'Cancel',
              onDismissed: (value) => {
                console.info('Dialog dismissed with value:', value);
                this.setFocusedSubview('simpleButton');
              },
            });
            AppUtils.resolve<BaseApp>('app').showDialog(dialog);
          }),

        Button({
          id: 'dialogButton',
          text: 'This button opens a new Dialog view',
        }).styleKey('controls.Button.primary')
          .onClick(() => {
            console.info('pushing dialog');
            const dialog = Dialog({
              id: this.id + '_simpleDialog',
              title: 'New Dialog',
              message: 'This is a new dialog.',
              buttonTexts: ['OK', 'Cancel'],
              buttonCallbacks: [
                () => {
                  console.info('OK button clicked');
                },
                () => {
                  console.info('Cancel button clicked');
                }
              ],
              onDismissed: () => {
                console.info('Dialog dismissed');
                this.setFocusedSubview('simpleButton');
              },
            });
            this.present(dialog, { isDialog: true });
          })
      ]),
    ];
  }

  protected override getInitialFocusId() {
    return 'simpleButton';
  }

}
