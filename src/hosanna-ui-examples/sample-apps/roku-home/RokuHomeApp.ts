// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { RokuHomeAppViewStruct, RokuHomeApp } from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/RokuHomeApp-generated-struct';

export { RokuHomeAppViewStruct, RokuHomeApp };

import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { IHosannaView, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';

import { RokuAnimatedBackground } from './components/RokuAnimatedBackground';
import { PanelView } from './components/PanelView';
import { PanelViewView } from './components/PanelView';
import { MenuPanel } from './components/panels/MenuPanel';
import { MenuPanelView } from './components/panels/MenuPanel';
import { HomePanel } from './components/panels/HomePanel';
import { HomePanelView } from './components/panels/HomePanel';
import { GridPanel } from './components/panels/GridPanel';
import { DetailPanel } from './components/panels/DetailPanel';
import { RokuContentService } from './data/RokuContentService';
import { IRokuMenuNode, PanelType, ROKU_MENU_TREE } from './data/roku-menu-data';
import { HosannaChannelApp } from '../hosanna-channel/HosannaChannelApp';
import { HosannaScreenSaver } from './screensaver/HosannaScreenSaverView';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface RokuHomeAppState extends ViewState {
}

@view('RokuHomeApp')
export class RokuHomeAppView extends BaseExampleScreenView<RokuHomeAppState> {
  private contentService = new RokuContentService();
  private panelViewRef: PanelViewView | undefined;

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      RokuAnimatedBackground({
        id: 'background',
        width: 1920,
        height: 1080,
      }),
      PanelView({
        id: 'panelView',
        width: 1920,
        height: 900,
      }).translation([0, 100]),
    ];
  }

  override onMount(parent: IHosannaView<ViewState> | BaseApp, childIndex?: number): void {
    super.onMount(parent, childIndex);
    AppUtils.register('rokuContentService', this.contentService);

    setTimeout(() => {
      this.setupInitialPanels();
    }, 100);
  }

  private setupInitialPanels() {
    this.panelViewRef = this.getSubView('panelView', true) as unknown as PanelViewView;
    if (!this.panelViewRef) {
      return;
    }

    const mainMenuPanel = this.panelViewRef.pushPanel(
      MenuPanel({
        id: 'mainMenu',
        panelWidth: 400,
        items: ROKU_MENU_TREE,
      })
    ) as unknown as MenuPanelView;

    mainMenuPanel.setGetPanelForItem((item) => this.createPanelForNode(item));
    mainMenuPanel.setOnScreensaverItemSelected(() => {
      this.present(HosannaScreenSaver({ id: 'screensaver' }));
    });

    const homeNode = ROKU_MENU_TREE[0];
    const homeStruct = this.createPanelForNode(homeNode);
    if (homeStruct && this.panelViewRef) {
      const homePanel = this.panelViewRef.swapRightPanel(homeStruct, false);
      if (homePanel instanceof HomePanelView) {
        homePanel.setOnAppSelected((appId) => this.handleAppSelected(appId));
      }
    }
  }

  private handleAppSelected(appId: string) {
    if (appId === 'roku') {
      this.present(HosannaChannelApp({ id: 'hosannaChannelApp' }));
    }
  // Other app IDs can be stubbed or open DetailPanel later
  }

  private createPanelForNode(node: IRokuMenuNode): ViewStruct<ViewState> | undefined {
    const contentWidth = 600;

    switch (node.panelType) {
      case PanelType.Home:
        return HomePanel({
          id: `home_${node.id}`,
          panelWidth: contentWidth,
          apps: this.contentService.getHomeApps(),
          topPicks: this.contentService.getTopPicks(),
        });

      case PanelType.Grid:
        return GridPanel({
          id: `grid_${node.id}`,
          panelWidth: contentWidth,
          gridItems: this.contentService.getGridItemsForNode(node.id),
          gridTitle: node.label,
          columns: 3,
        });

      case PanelType.Detail:
        return DetailPanel({
          id: `detail_${node.id}`,
          panelWidth: contentWidth,
          detailTitle: node.label,
          detailDescription: `${node.label} settings and configuration options.`,
          actionLabel: node.id === 'wallpapers' ? 'Set as wallpaper' : '',
        });

      case PanelType.Menu: {
        // Show menu of options (like main menu) - each item opens another menu page
        if (node.children && node.children.length > 0) {
          return MenuPanel({
            id: `menu_${node.id}`,
            panelWidth: contentWidth,
            items: node.children,
            title: node.label,
          });
        }
        return DetailPanel({
          id: `detail_${node.id}`,
          panelWidth: contentWidth,
          detailTitle: node.label,
          detailDescription: `Configure ${node.label.toLowerCase()} options.`,
        });
      }

      default:
        return DetailPanel({
          id: `detail_${node.id}`,
          panelWidth: contentWidth,
          detailTitle: node.label,
          detailDescription: `${node.label} content.`,
        });
    }
  }
}
