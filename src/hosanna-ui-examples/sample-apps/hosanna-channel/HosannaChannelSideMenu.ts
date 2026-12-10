// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelSideMenuViewStruct, HosannaChannelSideMenu } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelSideMenu-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelSideMenuState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelSideMenu-generated-struct';

export { HosannaChannelSideMenuViewStruct, HosannaChannelSideMenu };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { FocusChildChangeEvent, IHosannaView, ITabControllerTab, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import {
  HosannaChannelSideMenuButton,
  HosannaChannelSideMenuButtonEvent,
  HosannaChannelSideMenuButtonView,
} from './HosannaChannelSideMenuButton';
import { ViewStatus } from '@hs-src/hosanna-ui/hosanna-api';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';

export enum HosannaChannelSideMenuStatus {
  closed = 'closed',
  open = 'open',
}

/** Icon mapping for menu items. Use PNG on Roku (SVG not supported); PNG works on all platforms. */
export const HOSANNA_CHANNEL_MENU_ICON_MAP: Record<string, string> = {
  search: 'pkg:/assets/images/hosanna-channel/search.png',
  home: 'pkg:/assets/images/hosanna-channel/home.png',
  movies: 'pkg:/assets/images/hosanna-channel/movies.png',
  tvSeries: 'pkg:/assets/images/hosanna-channel/tv_series.png',
  liveTV: 'pkg:/assets/images/hosanna-channel/live_tv.png',
  premium: 'pkg:/assets/images/hosanna-channel/premium.png',
  freeTV: 'pkg:/assets/images/hosanna-channel/free_tv.png',
  categories: 'pkg:/assets/images/hosanna-channel/categories.png',
};

@view('HosannaChannelSideMenu')
export class HosannaChannelSideMenuView extends BaseExampleScreenView<HosannaChannelSideMenuState> {
  @state tabs: ITabControllerTab[] = [];
  @state contentLoading?: boolean;
  @state onSelectTab?: (tabId: string) => void;
  @state menuStatus = HosannaChannelSideMenuStatus.open;
  @state onExpandMenu?: () => void;
  @state onCollapseMenu?: () => void;
  @state onExitMenu?: () => void;

  private selectedButtonId = 'home';

  private _selectTabDebounceTimer: ReturnType<typeof setTimeout> | undefined;
  private static readonly SELECT_TAB_DEBOUNCE_MS = 120;


  protected override getViews(): ViewStruct<ViewState>[] {
    const status = this.menuStatus;
    const isExpanded = status === HosannaChannelSideMenuStatus.open;
    const buttonWidth = isExpanded ? 280 : 96;
    const buttonHeight = 88;
    const iconSizeW = isExpanded ? 48 : 56;
    const iconSizeH = isExpanded ? 48 : 56;
    const menuButtons: ViewStruct<ViewState>[] = [];
    const tabs = this.tabs;
    if (tabs != null) {
      for (let i = 0; i < tabs.length; i++) {
        const tabItem = tabs[i];
        if (tabItem.isHiddenTab) continue;
        const isSelected = tabItem.id === this.selectedButtonId;
        const menuHasFocus = this.isInFocusChain();
        const viewStatus = isSelected
          ? (menuHasFocus && isExpanded ? ViewStatus.FocusSelected : ViewStatus.Selected)
          : ViewStatus.Normal;
        const iconUri = HOSANNA_CHANNEL_MENU_ICON_MAP[tabItem.id];
        menuButtons.push(
          HosannaChannelSideMenuButton({
            id: tabItem.id,
            text: isExpanded ? (tabItem.title ?? tabItem.id) : '',
            iconUri: iconUri != null && iconUri !== '' ? iconUri : '',
            iconColor: isSelected ? '#FFFFFF' : '#D1C4E9',
            iconSize: [iconSizeW, iconSizeH],
            width: buttonWidth,
            height: buttonHeight,
            menuCollapsed: this.selectedButtonId === 'search',
          })
            .styleKey('controls.hosannaChannel.Button.hosannaChannelSideMenu')
            .onClick((event: HosannaChannelSideMenuButtonEvent) => {
              if (this._selectTabDebounceTimer != null) {
                clearTimeout(this._selectTabDebounceTimer);
                this._selectTabDebounceTimer = undefined;
              }
              this.selectedButtonId = event.view.id;
              this.onSelectTab?.(event.view.id);
            })
            .onInputEvent((event: HsInputEvent) => {
              if (event.key === Key.Right && event.isKeyPress) {
                this.onExitMenu?.();
                event.preventDefault = true;
              }
            })
            .isInitialFocus(isSelected)
            .viewStatus(viewStatus)
        );
      }
    }
    return [
      Group([
        VGroup(menuButtons)
          .id('menuGroup')
          .itemSpacing(24)
          .translation([20, 200])
          .onFocusedChildChange((event: FocusChildChangeEvent) => {
            const tabId = event.view?.id;
            if (tabId) {
              const prevSelected = this.selectedButtonId;
              this.selectedButtonId = tabId;
              if (this.onSelectTab && tabId !== prevSelected) {
                if (this._selectTabDebounceTimer != null) {
                  clearTimeout(this._selectTabDebounceTimer);
                }
                this._selectTabDebounceTimer = setTimeout(() => {
                  this._selectTabDebounceTimer = undefined;
                  this.onSelectTab?.(tabId);
                }, HosannaChannelSideMenuView.SELECT_TAB_DEBOUNCE_MS);
              }
            }
          }),
      ]),
    ];
  }

  protected override getInitialFocusId() {
    return 'menuGroup';
  }

  onFocus(): void {
    if (this.onExpandMenu) {
      this.onExpandMenu();
    } else {
      this.setState({ menuStatus: HosannaChannelSideMenuStatus.open });
    }
    // Set focus to selected button BEFORE calling super.onFocus() to prevent
    // focus from bouncing back to the previous view (e.g., CollectionView).
    // The original setTimeout approach created a race condition where focus
    // would return to CollectionView before the deferred setFocus could execute.
    const selectedBtn = this.getSubView(this.selectedButtonId, true);
    if (selectedBtn && selectedBtn.canReceiveFocus !== false) {
      this.focusManager.setFocus(selectedBtn);
    }
    super.onFocus();
  }

  onBlur(): void {
    const btn = this.getSubView<HosannaChannelSideMenuButtonView>(this.selectedButtonId, true);
    let focusStillInMenu = false;
    const focusedView = this.focusManager.focusedView as IHosannaView<ViewState> | undefined;
    if (focusedView != null) {
      let v: IHosannaView<ViewState> | undefined = focusedView;
      while (v != null) {
        if ((v as { _hid?: string })._hid === (this as { _hid?: string })._hid) {
          focusStillInMenu = true;
          break;
        }
        v = v.parent;
      }
    }
    if (btn && !focusStillInMenu) {
      btn.forceSelection();
    }
    super.onBlur();
    if (this.onCollapseMenu) {
      this.onCollapseMenu();
    } else {
      this.setState({ menuStatus: HosannaChannelSideMenuStatus.closed });
    }
  }

}
