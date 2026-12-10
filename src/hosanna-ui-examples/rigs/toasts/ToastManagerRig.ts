// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ToastManagerRigViewStruct, ToastManagerRig } from '@hs-generated/hosanna-ui-examples/rigs/toasts/ToastManagerRig-generated-struct';

export { ToastManagerRigViewStruct, ToastManagerRig };

import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';
import { SGHorizontalAlignment, SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import {
  ToastDisplayMode,
  ToastScreenPosition,
} from '@hs-src/hosanna-ui/views/toasts/ToastManager';
import type {
  ToastHandle,
  ToastManagerOptions,
  ToastOptions,
} from '@hs-src/hosanna-ui/views/toasts/ToastManager';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import { getRandomDialogBackgroundColor, SimpleDialogView } from '../dialogs/SimpleDialogView';
import { ComponentToast } from './ComponentToast';

const TOAST_WIDTH = 560;
const TOAST_HEIGHT = 72;

@view('ToastManagerRig')
export class ToastManagerRigView extends BaseExampleScreenView<ViewState> {
  private stackMiddleHandle?: ToastHandle;
  private stackBottomHandle?: ToastHandle;
  private stackQueuedHandle?: ToastHandle;
  private toastOverlayIndex = 0;
  private positionIndex = 0;

  override onUnmount(): void {
    const manager = this.getApp().getAppToastManager();
    manager?.dismissAll(false);
    manager?.configure({
      displayMode: ToastDisplayMode.Single,
      maxVisibleToasts: 3,
      screenPosition: ToastScreenPosition.Bottom,
    });
    this.stackMiddleHandle = undefined;
    this.stackBottomHandle = undefined;
    this.stackQueuedHandle = undefined;
    this.positionIndex = 0;
    super.onUnmount();
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      VGroup([
        Button({
          id: 'toastSingleFifoButton',
          text: 'Single FIFO queue',
        })
          .styleKey('controls.Button.primary')
          .isInitialFocus()
          .onClick(() => this.showSingleFifo()),
        Button({
          id: 'toastStackButton',
          text: 'Stack with queued overflow',
        })
          .styleKey('controls.Button.primary')
          .onClick(() => this.showStack()),
        Button({
          id: 'toastDismissMiddleButton',
          text: 'Dismiss middle and promote queued toast',
        })
          .styleKey('controls.Button.primary')
          .onClick(() => this.dismissStackMiddle()),
        Button({
          id: 'toastDismissMiddleNoQueueButton',
          text: 'Dismiss middle without queued toast',
        })
          .styleKey('controls.Button.primary')
          .onClick(() => this.dismissStackMiddleWithoutQueue()),
        Button({
          id: 'toastDismissBottomNoQueueButton',
          text: 'Dismiss bottom without queued toast',
        })
          .styleKey('controls.Button.primary')
          .onClick(() => this.dismissStackBottomWithoutQueue()),
        Button({
          id: 'toastPositionButton',
          text: 'Cycle position: Top, Bottom, Center',
        })
          .styleKey('controls.Button.primary')
          .onClick(() => this.showNextPosition()),
        Button({
          id: 'toastDialogButton',
          text: 'Show toast over dialog',
        })
          .styleKey('controls.Button.primary')
          .onClick(() => this.showToastOverDialog()),
        Button({
          id: 'toastClearButton',
          text: 'Clear all toasts',
        })
          .styleKey('controls.Button.primary')
          .onClick(() => this.getApp().getAppToastManager()?.dismissAll(false)),
        Button({
          id: 'toastComponentButton',
          text: 'Single toast from separate component',
        })
          .styleKey('controls.Button.primary')
          .onClick(() => this.showComponentToast()),
      ])
        .itemSpacing(16)
        .translation([120, 80]),
    ];
  }

  private showSingleFifo(): void {
    this.resetManager({
      displayMode: ToastDisplayMode.Single,
      screenPosition: ToastScreenPosition.Bottom,
    });
    this.showPassiveToast('toastSingleFirst', 'Single toast 1', {
      autoDismissEnabled: true,
      autoDismissTimeMs: 700,
    });
    this.showPassiveToast('toastSingleSecond', 'Single toast 2');
  }

  private showStack(): void {
    this.resetManager({
      displayMode: ToastDisplayMode.Stack,
      maxVisibleToasts: 3,
      screenPosition: ToastScreenPosition.Bottom,
    });
    this.showPassiveToast('toastStack1', 'Stack toast 1');
    this.stackMiddleHandle = this.showPassiveToast('toastStack2', 'Stack toast 2');
    this.stackBottomHandle = this.showPassiveToast('toastStack3', 'Stack toast 3');
    this.stackQueuedHandle = this.showPassiveToast('toastStack4', 'Stack toast 4');
  }

  private dismissStackMiddle(): void {
    if (this.stackMiddleHandle !== undefined) {
      this.getApp().getAppToastManager()?.dismiss(this.stackMiddleHandle);
      this.stackMiddleHandle = undefined;
      this.stackQueuedHandle = undefined;
    }
  }

  private dismissStackMiddleWithoutQueue(): void {
    this.removeQueuedStackToast();
    if (this.stackMiddleHandle !== undefined) {
      this.getApp().getAppToastManager()?.dismiss(this.stackMiddleHandle);
      this.stackMiddleHandle = undefined;
    }
  }

  private dismissStackBottomWithoutQueue(): void {
    this.removeQueuedStackToast();
    if (this.stackBottomHandle !== undefined) {
      this.getApp().getAppToastManager()?.dismiss(this.stackBottomHandle);
      this.stackBottomHandle = undefined;
    }
  }

  private removeQueuedStackToast(): void {
    if (this.stackQueuedHandle !== undefined) {
      this.getApp().getAppToastManager()?.dismiss(this.stackQueuedHandle, false);
      this.stackQueuedHandle = undefined;
    }
  }

  private showNextPosition(): void {
    const positions = [
      ToastScreenPosition.Top,
      ToastScreenPosition.Bottom,
      ToastScreenPosition.Center,
    ];
    const labels = ['Top toast', 'Bottom toast', 'Center toast'];
    const ids = ['toastPositionTop', 'toastPositionBottom', 'toastPositionCenter'];
    const index = this.positionIndex;
    this.positionIndex = (this.positionIndex + 1) % positions.length;
    this.resetManager({
      displayMode: ToastDisplayMode.Single,
      screenPosition: positions[index],
    });
    this.showPassiveToast(ids[index], labels[index]);
  }

  private showToastOverDialog(): void {
    const app = this.getApp();
    app.getAppToastManager()?.dismissAll(false);
    app.configureToastManager({
      displayMode: ToastDisplayMode.Single,
      screenPosition: ToastScreenPosition.Top,
    });
    app.showDialog(SimpleDialogView({
      id: 'toastOverlayDialog',
      title: 'Toast overlay',
      message: 'The toast holder is rendered above this dialog.',
      backgroundColor: getRandomDialogBackgroundColor(),
      okText: 'OK',
      cancelText: 'Cancel',
      onDismissed: () => this.setFocusedSubview('toastDialogButton'),
    }), { animated: false });
    this.toastOverlayIndex++;
    this.showPassiveToast(`toastOverDialog${this.toastOverlayIndex}`, 'Toast over dialog');
  }

  private showComponentToast(): void {
    this.resetManager({
      displayMode: ToastDisplayMode.Single,
      screenPosition: ToastScreenPosition.Bottom,
    });
    this.getApp().showToast(ComponentToast({
      id: 'componentToast',
      text: 'Toast from separate component',
    }));
  }

  private resetManager(options: ToastManagerOptions): void {
    const manager = this.getApp().getAppToastManager();
    manager?.dismissAll(false);
    manager?.configure(options);
    this.stackMiddleHandle = undefined;
    this.stackBottomHandle = undefined;
    this.stackQueuedHandle = undefined;
  }

  private showPassiveToast(
    id: string,
    text: string,
    options: ToastOptions = { autoDismissEnabled: true },
  ): ToastHandle {
    return this.getApp().showToast(this.createToast(id, text), options);
  }

  private createToast(id: string, text: string): ViewStruct<ViewState> {
    return Group([
      Rectangle({
        id: `${id}Background`,
        color: '#24364A',
        width: TOAST_WIDTH,
        height: TOAST_HEIGHT,
      }),
      Label({
        id,
        text,
        color: '#FFFFFF',
        width: TOAST_WIDTH - 32,
        height: TOAST_HEIGHT,
      })
        .translation([16, 0])
        .horizontalAlignment(SGHorizontalAlignment.Center)
        .verticalAlignment(SGVerticalAlignment.Center)
        .fontKey('Medium,30'),
    ])
      .size(TOAST_WIDTH, TOAST_HEIGHT)
      .canReceiveFocus(false);
  }

  private getApp(): BaseApp {
    return AppUtils.resolve<BaseApp>('app');
  }
}
