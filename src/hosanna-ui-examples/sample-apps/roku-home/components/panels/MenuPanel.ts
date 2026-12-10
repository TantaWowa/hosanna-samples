// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { MenuPanelViewStruct, MenuPanel } from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/components/panels/MenuPanel-generated-struct';

export { MenuPanelViewStruct, MenuPanel };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { IHosannaView, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import type { IFocusable } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { PanelPageView, PanelPageState } from '../PanelPage';
import { IRokuContentItem } from '../../data/roku-menu-data';
import { IRokuMenuNode, PanelDirection, PanelType } from '../../data/roku-menu-data';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { GridPanelView } from './GridPanel';

export interface MenuPanelState extends PanelPageState {
  items?: IRokuMenuNode[];
  title?: string;
}

@view('MenuPanel')
export class MenuPanelView extends PanelPageView<MenuPanelState> {
  @state items: IRokuMenuNode[] = [];
  @state title = '';

  private focusedItemIndex = 0;
  private getPanelForItem: ((item: IRokuMenuNode) => ViewStruct<ViewState> | undefined) | undefined;
  private onScreensaverItemSelected: ((item: IRokuContentItem, index: number) => void) | undefined;

  setGetPanelForItem(callback: (item: IRokuMenuNode) => ViewStruct<ViewState> | undefined) {
    this.getPanelForItem = callback;
  }

  setOnScreensaverItemSelected(callback: (item: IRokuContentItem, index: number) => void) {
    this.onScreensaverItemSelected = callback;
  }

  override onFocus(): void {
    super.onFocus();
    const firstFocusable = this.getFirstFocusableInMenuList();
    if (firstFocusable) {
      this.focusManager.setFocus(firstFocusable);
    }
  }

  private getFirstFocusableInMenuList(): IFocusable | undefined {
    const menuList = this.getSubView<IHosannaView<ViewState>>('menuList', true);
    const list: IHosannaView<ViewState>[] = menuList?.children ?? menuList?.subViews ?? [];
    for (const child of list) {
      if (child.canReceiveFocus && child.visible !== false) return child;
    }
    return undefined;
  }

  protected override createRenderer(): ISGNGroup {
    return this.reserveRenderer('Group') as ISGNGroup;
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    if (!this.items || this.items.length === 0) {
      return [];
    }

    const buttonViews: ViewStruct<ViewState>[] = this.items.map((item: IRokuMenuNode, index: number) => {
      return Button({
        id: `menuBtn_${item.id}`,
        text: item.label,
        styleKey: 'controls.rokuHome.Button.menuItem',
        width: this.panelWidth - 40,
        height: 55,
      })
        .customData({ menuNode: item, index })
        .onClick(() => this.handleItemSelected(item, index))
        .onFocus(() => this.handleItemFocused(item, index));
    });

    return [
      Group([
        Rectangle({
          id: 'menuBg',
          color: '#00000066',
          width: this.panelWidth,
          height: 900,
        }),
        Group([
          this.title
            ? Label({
              id: 'menuTitle',
              text: this.title,
              color: '#FFFFFF',
              fontKey: '~theme.fonts.text-bold-20',
              width: this.panelWidth - 40,
              height: 30,
            }).translation([20, 10]) as unknown as ViewStruct<ViewState>
            : undefined as unknown as ViewStruct<ViewState>,
          VGroup(
            buttonViews,
          )
            .id('menuList')
            .itemSpacing(4)
            .translation([20, this.title ? 50 : 15])
            .width(this.panelWidth - 40),
        ].filter(Boolean))
          .id('menuContent')
          .width(this.panelWidth)
          .height(900)
      ])
    ];
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Ok && keyEvent.isKeyPress) {
      const item = this.items[this.focusedItemIndex];
      if (item) {
        this.handleItemSelected(item, this.focusedItemIndex);
        keyEvent.preventDefault = true;
        return;
      }
    }
    if (keyEvent.key === Key.Right && keyEvent.isKeyPress) {
      const item = this.items[this.focusedItemIndex];
      if (item) {
        this.doItemAction(item, true);
        keyEvent.preventDefault = true;
        return;
      }
    }
    super.onInputEvent(keyEvent);
  }

  private handleItemFocused(item: IRokuMenuNode, index: number) {
    this.focusedItemIndex = index;
    this.swapRightPanelContent(item, false);
  }

  private handleItemSelected(item: IRokuMenuNode, index: number) {
    this.focusedItemIndex = index;
    this.doItemAction(item, false);
  }

  private swapRightPanelContent(item: IRokuMenuNode, moveFocus: boolean) {
    const pv = this.panelView;
    if (!pv || !this.getPanelForItem) return;
    const struct = this.getPanelForItem(item);
    if (!struct) return;
    const isMainMenu = pv.getPanelAtIndex(0) === this;
    const hasChildren = item.children && item.children.length > 0 && item.panelType === PanelType.Menu;
    if (isMainMenu) {
      const newPanel = pv.swapRightPanel(struct, true);
      this.wireMenuPanel(newPanel);
    } else if (hasChildren) {
      const newPanel = pv.pushPanel(struct);
      this.wireMenuPanel(newPanel);
      moveFocus = true;
    } else {
      pv.swapRightPanel(struct, true);
      this.wireMenuPanel(undefined);
    }
    if (moveFocus) {
      pv.focusPanel(PanelDirection.Right, true, true);
    }
  }

  private doItemAction(item: IRokuMenuNode, fromFocus: boolean) {
    const pv = this.panelView;
    if (!pv || !this.getPanelForItem) return;
    const hasChildren = item.children && item.children.length > 0 && item.panelType === PanelType.Menu;
    if (fromFocus) {
      this.swapRightPanelContent(item, true);
    } else if (hasChildren) {
      const struct = this.getPanelForItem(item);
      if (!struct) return;
      const newPanel = pv.pushPanel(struct);
      this.wireMenuPanel(newPanel);
      pv.focusPanel(PanelDirection.Right, true, true);
    } else {
      this.swapRightPanelContent(item, true);
    }
  }

  private wireMenuPanel(panel: PanelPageView<PanelPageState> | undefined) {
    if (panel && 'setGetPanelForItem' in panel && this.getPanelForItem) {
      (panel as MenuPanelView).setGetPanelForItem(this.getPanelForItem);
    }
    if (panel && 'setOnGridItemSelected' in panel && panel.id === 'grid_screensavers' && this.onScreensaverItemSelected) {
      (panel as GridPanelView).setOnGridItemSelected(this.onScreensaverItemSelected);
    }
  }
}
