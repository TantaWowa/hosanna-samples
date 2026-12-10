// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { PanelPageViewStruct, PanelPage } from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/components/PanelPage-generated-struct';

export { PanelPageViewStruct, PanelPage };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { IRokuMenuNode } from '../data/roku-menu-data';
import type { PanelViewView } from './PanelView';

export interface PanelPageState extends ViewState {
  panelWidth?: number;
  menuNode?: IRokuMenuNode;
}

@view('PanelPage')
export class PanelPageView<T extends PanelPageState = PanelPageState> extends BaseView<T, ISGNGroup> {
  compositeView = true;

  @state panelWidth = 400;
  @state menuNode: IRokuMenuNode | undefined = undefined;

  panelView: PanelViewView | undefined = undefined;

  protected override createRenderer(): ISGNGroup {
    return this.reserveRenderer('Group') as ISGNGroup;
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    return [];
  }

  /** Returns child structs for manual building when panel is added via buildView (struct has empty _children). */
  getPanelContentStructs(): ViewStruct<ViewState>[] {
    const structs = this.getViews();
    return structs ?? [];
  }
}
