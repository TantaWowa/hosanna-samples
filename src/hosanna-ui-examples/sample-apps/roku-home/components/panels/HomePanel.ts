// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HomePanelViewStruct, HomePanel } from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/components/panels/HomePanel-generated-struct';

export { HomePanelViewStruct, HomePanel };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { GridGroup } from '@hs-src/hosanna-ui/views/groups/GridGroup';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { PanelPageView, PanelPageState } from '../PanelPage';
import { IRokuAppItem, IRokuContentItem } from '../../data/roku-menu-data';

export interface HomePanelState extends PanelPageState {
  apps?: IRokuAppItem[];
  topPicks?: IRokuContentItem[];
}

@view('HomePanel')
export class HomePanelView extends PanelPageView<HomePanelState> {
  @state apps: IRokuAppItem[] = [];
  @state topPicks: IRokuContentItem[] = [];

  private onAppSelectedCallback: ((appId: string) => void) | undefined;

  setOnAppSelected(callback: (appId: string) => void) {
    this.onAppSelectedCallback = callback;
  }

  protected override createRenderer(): ISGNGroup {
    return this.reserveRenderer('Group') as ISGNGroup;
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const topPickCards = this.topPicks.map((item, index) => {
      return Button({
        id: `topPick_${item.id}`,
        text: item.title,
        styleKey: 'controls.rokuHome.Button.topPickCard',
        width: 240,
        height: 135,
      }).customData({ item, index });
    });

    const appTiles = this.apps.map((item, index) => {
      return Button({
        id: `app_${item.id}`,
        text: item.title,
        styleKey: 'controls.rokuHome.Button.appTile',
        width: 185,
        height: 115,
      })
        .customData({ item, index })
        .onClick(() => {
          if (this.onAppSelectedCallback) {
            this.onAppSelectedCallback(item.id);
          }
        });
    });

    return [
      Group([
        Label({
          id: 'topPicksLabel',
          text: 'Top Picks for You',
          color: '#FFFFFF',
          fontKey: '~theme.fonts.text-regular-20',
          width: this.panelWidth,
          height: 30,
        }).translation([0, 0]),

        HGroup(topPickCards)
          .id('topPicksRow')
          .itemSpacing(15)
          .translation([0, 35])
          .height(135),

        Label({
          id: 'appsLabel',
          text: 'Apps',
          color: '#FFFFFF',
          fontKey: '~theme.fonts.text-regular-20',
          width: this.panelWidth,
          height: 30,
        }).translation([0, 190]),

        GridGroup(appTiles)
          .id('appsGrid')
          .columns(3)
          .itemSpacing([15, 15])
          .translation([0, 225]),
      ])
        .id('homeContent')
        .width(this.panelWidth)
        .height(900),
    ];
  }
}
