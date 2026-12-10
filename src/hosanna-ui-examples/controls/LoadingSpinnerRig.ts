// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LoadingSpinnerRigViewStruct, LoadingSpinnerRig } from '@hs-generated/hosanna-ui-examples/controls/LoadingSpinnerRig-generated-struct';

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';

export { LoadingSpinnerRigViewStruct, LoadingSpinnerRig }

import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseExampleScreenView } from '../rigs/BaseExampleScreen';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { LoadingSpinner } from './LoadingSpinner';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface LoadingSpinnerRigState extends ViewState {
}

@view('LoadingSpinnerRig')
export class LoadingSpinnerRigView extends BaseExampleScreenView<LoadingSpinnerRigState> {
  @state isSpinnerActive = true;

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      VGroup([
        Spacer({ height: 50 }),
        Label({
          text: 'Loading Spinner Animation Test',
          color: '#ffffff'
        }),
        Spacer({ height: 50 }),

        // Loading Spinner
        LoadingSpinner({
          id: 'spinner',
          active: this.isSpinnerActive
        }),
        Spacer({ height: 50 }),
        // Control Buttons
        Label({
          text: 'Spinner Controls:',
          color: '#cccccc'
        }),
        Spacer({ height: 20 }),

        HGroup([
          Button({
            text: 'Start Spinner',
            width: 200,
            height: 50
          }).onClick(() => {
            this.isSpinnerActive = true;
          }),

          Spacer({ width: 20 }),

          Button({
            text: 'Stop Spinner',
            width: 200,
            height: 50
          }).onClick(() => {
            this.isSpinnerActive = false;
          }),
        ]),

        Spacer({ height: 50 }),

      ])
    ];
  }
}
