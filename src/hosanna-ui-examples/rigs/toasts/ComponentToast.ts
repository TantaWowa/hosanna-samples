// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ComponentToastViewStruct, ComponentToast } from '@hs-generated/hosanna-ui-examples/rigs/toasts/ComponentToast-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { ComponentToastState } from '@hs-generated/hosanna-ui-examples/rigs/toasts/ComponentToast-generated-struct';

export { ComponentToastViewStruct, ComponentToast };

import { SGHorizontalAlignment, SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';

const TOAST_WIDTH = 560;
const TOAST_HEIGHT = 72;

@view('ComponentToast')
export class ComponentToastView extends BaseView<ComponentToastState> {
  @state text = '';

  canReceiveFocus = false;

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Group([
        Rectangle({
          id: 'componentToastBackground',
          color: '#3B285C',
          width: TOAST_WIDTH,
          height: TOAST_HEIGHT,
        }),
        Label({
          id: 'componentToastLabel',
          text: this.text,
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
        .canReceiveFocus(false),
    ];
  }
}
