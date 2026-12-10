// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { TabControllerRigViewViewStruct, TabControllerRigView } from '@hs-generated/hosanna-ui-examples/rigs/navigation/TabControllerRigView-generated-struct';

import { Group } from '@hs-src/hosanna-ui/views/groups/Group';


export { TabControllerRigViewViewStruct, TabControllerRigView }
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ITabControllerTab, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { TabController } from '@hs-src/hosanna-ui/views/aggregate-views/TabController';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { SimpleTabChildView } from './SimpleTabChildView';
import { ExampleSideMenu } from './ExampleSideMenu';
import { NavigationChildView } from './NavigationChildView';

export interface TabControllerRigViewState extends ViewState {
  selectedButtonId: string;
}

@view('TabControllerRigView')
export class TabControllerRigViewView extends BaseView<TabControllerRigViewState> {

  @state selectedButtonId: string = 'home';

  private tabs: ITabControllerTab[] = [
    {
      id: 'home',
      title: 'Home',
      view: SimpleTabChildView({ id: 'Home', title: 'Home' })
    },
    {
      id: 'simple',
      title: 'simple2',
      view: SimpleTabChildView({ id: 'Simple2', title: 'Simple2' })
    },
    {
      id: 'test',
      title: 'Test',
      view: NavigationChildView({ id: 'Test' })
    },
    {
      id: 'navigation',
      title: 'Navigation',
      view: SimpleTabChildView({ id: 'Navigation', title: 'Navigation' })
    },
    {
      id: 'styles',
      title: 'Styles',
      view: SimpleTabChildView({ id: 'Styles', title: 'Styles' })
    },
    {
      id: 'labels',
      title: 'Labels',
      view: SimpleTabChildView({ id: 'Labels', title: 'Labels' })
    },
    {
      id: 'styledLabels',
      title: 'StyledLabels',
      view: SimpleTabChildView({ id: 'Styled Labels', title: 'Styled Labels' })
    },
  ];

  protected getViews(): ViewStruct<ViewState>[] {
    return [
      Group([
        Rectangle({ id: 'rect', color: '#00ff00' }).size(1920, 1080),
        TabController({ id: 'tabController' })
          .tabs(this.tabs)
          .selectedTab(this.selectedButtonId)
          .onTabSelected((tabId: string) => {
            console.info(`Tab selected: ${tabId}`);
          })
          .onTabHidden((tabId: string) => {
            console.info(`Tab hidden: ${tabId}`);
            if (tabId === '') {
              this.selectedButtonId = 'home';
            }
          }),
        ExampleSideMenu({ id: 'sideMenu', tabs: this.tabs })
          .isInitialFocus()
          .selectedButtonId(this.selectedButtonId)
          .onSelectTab((tabId: string) => {
            console.info(`Tab selected: ${tabId}`);
            this.selectedButtonId = tabId;
          }),
      ]),
    ];
  }
}
