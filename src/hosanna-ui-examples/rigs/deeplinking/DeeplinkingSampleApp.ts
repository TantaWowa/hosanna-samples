// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { DeeplinkingSampleAppViewStruct, DeeplinkingSampleApp } from '@hs-generated/hosanna-ui-examples/rigs/deeplinking/DeeplinkingSampleApp-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { DeeplinkingSampleAppState } from '@hs-generated/hosanna-ui-examples/rigs/deeplinking/DeeplinkingSampleApp-generated-struct';
export { DeeplinkingSampleAppViewStruct, DeeplinkingSampleApp };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseExampleScreenView } from '../BaseExampleScreen';
 
import { ViewStruct, ViewState, ITabControllerTab } from '@hs-src/hosanna-ui/views/lib/view-api';

import { ExampleSideMenu } from '../navigation/ExampleSideMenu';
import { TabController } from '@hs-src/hosanna-ui/views/aggregate-views/TabController';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { NavigationChildView } from '../navigation/NavigationChildView';
import { SimpleTabChildView } from '../navigation/SimpleTabChildView';
import { injectObservable } from '@hs-src/hosanna-bridge-core/decorators';
import { SharedDeeplinkInfo } from '@hs-src/hosanna-ui/deeplinking/SharedDeeplinkInfo';
import { DeeplinkScreen } from '@hs-src/hosanna-ui/deeplinking/DeeplinkScreen';

@view('DeeplinkingSampleApp')
export class DeeplinkingSampleAppView extends BaseExampleScreenView<DeeplinkingSampleAppState> {

  @state selectedButtonId: string = 'home';
  @injectObservable() sharedDeeplinkInfo!: SharedDeeplinkInfo;

  private tabs: ITabControllerTab[] = [
    {
      id: 'home',
      title: 'Home',
      view: SimpleTabChildView({
        id: 'Home',
        title: 'Home',
        handleBackButton: false,
      })
    },
    {
      id: 'nav',
      title: 'Nav',
      view: NavigationChildView({
        id: 'Nav',
        handleBackButton: false,
      })
    },
    {
      id: 'deeplinking',
      title: 'Deeplinking',
      isHiddenTab: true,
      view: DeeplinkScreen({ id: 'Deeplinking' })
    }
  ];

  protected getViews(): ViewStruct<ViewState>[] {
    const selectedButtonId = this.getSelectedButtonId();
    return [
      Group([
        Rectangle({ id: 'rect', color: '#00ff00' }).size(1920, 1080),
        TabController({ id: 'tabController' })
          .tabs(this.tabs)
          .selectedTab(selectedButtonId)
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
          .selectedButtonId(selectedButtonId)
          .onSelectTab((tabId: string) => {
            console.info(`Tab selected: ${tabId}`);
            this.selectedButtonId = tabId;
            this.sharedDeeplinkInfo.cancel();
          }),
      ]),
    ];
  }

  getSelectedButtonId() {
    return this.sharedDeeplinkInfo.isDeeplinkingActive() ? 'deeplinking' : this.selectedButtonId;
  }
}