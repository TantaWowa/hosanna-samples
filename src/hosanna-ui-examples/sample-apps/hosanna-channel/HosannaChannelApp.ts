// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelAppViewStruct, HosannaChannelApp } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelApp-generated-struct';
import { HosannaAppUtils } from '@hs-src/hosanna-ui/lib/HosannaAppUtils';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelAppState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelApp-generated-struct';

export { HosannaChannelAppViewStruct, HosannaChannelApp };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { ViewState, ViewStruct, ITabControllerTab, NextViewFocus } from '@hs-src/hosanna-ui/views/lib/view-api';
import type { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { HosannaChannelTabController } from './HosannaChannelTabController';
import type { IAggregateView } from '@hs-src/hosanna-ui/views/aggregate-views/IAggregateView';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { HosannaChannelTopBar } from './HosannaChannelTopBar';
import { HosannaChannelSideMenu } from './HosannaChannelSideMenu';
import { HosannaChannelContentScreen } from './HosannaChannelContentScreen';
import { HosannaChannelCategoriesScreen } from './HosannaChannelCategoriesScreen';
import { HosannaChannelSearchScreen } from './HosannaChannelSearchScreen';
import { HosannaChannelFreeTVScreen } from './HosannaChannelFreeTVScreen';
import { HosannaChannelLiveTVScreen } from './HosannaChannelLiveTVScreen';
import { HosannaChannelPageType } from './hosanna-channel-api';
import { HosannaChannelHomeScreen } from './HosannaChannelHomeScreen';
import { HosannaChannelSideMenuStatus } from './HosannaChannelSideMenu';
import { HOSANNA_CHANNEL_APP_MARKER_VALUE } from './BaseHosannaChannelView';
import { SGImageLoadDisplayMode } from '@hs-src/hosanna-bridge-targets/common/sg-api';

interface HosannaChannelNavigationController {
  readonly numberOfViews: number;
  pop(): unknown;
}

@view('HosannaChannelApp')
export class HosannaChannelAppView extends BaseExampleScreenView<HosannaChannelAppState> {
  protected override showUniversalBackButton = false;

  /**
   * Marker for findHosannaChannelApp. Must be a plain field: Roku/BrightScript transpilation may not
   * emit computed property names (`[HOSANNA_CHANNEL_APP_MARKER]`), which left overlay chrome stuck visible.
   */
  __isHosannaChannelApp = HOSANNA_CHANNEL_APP_MARKER_VALUE;

  @state selectedButtonId = 'home';
  @state menuStatus = HosannaChannelSideMenuStatus.open;
  @state contentOffsetX = HosannaChannelAppView.MENU_EXPANDED_OFFSET;
  @state detailsOverlayVisible = false;


  /** Called by HosannaChannelDetailsScreen when presented/dismissed to hide/show top bar and side menu. */
  setDetailsOverlayVisible(visible: boolean): void {
    if (visible) {
      // Stop in-flight menu slide so HosannaChannelTabController.layoutAt is not stuck in the
      // "animating" branch (it skips applying layout translation while activeAnimation is set).
      // Otherwise content can stay shifted with top bar / side menu still effective for a frame.
      const tc = this.getSubView('tabController') as BaseView<ViewState> | undefined;
      const anim = tc?.activeAnimation;
      if (anim) {
        anim.stop();
      }
      this._menuAnimTarget = undefined;
    }
    this.setState({ detailsOverlayVisible: visible });
    if (visible) {
      // After state flush, snap tab strip to x=0 so renderer matches (menu animator / layoutAt edge cases).
      setTimeout(() => {
        this.animateViews({ tabController: { translation: [0, 0] } }, 0);
      }, 0);
    }
    // No deferred focus restore needed: the NavController's finish() already calls
    // focusManager.setFocus(homeScreen) after the pop transition completes.
    // A deferred setFocusedSubview here caused a spurious blur/focus cycle on the
    // collection view (after its _compactSkippedForDetails flag was already cleared),
    // which re-triggered the compact animation on return from details.
  }

  isMenuExpanded(): boolean {
    return this.menuStatus === HosannaChannelSideMenuStatus.open;
  }

  /** True when the current tab's content screen has isSkeleton (data loading). */
  private isContentLoading(): boolean {
    const tabController = this.getSubView('tabController') as IAggregateView | undefined;
    const nav = tabController?.currentView as IAggregateView | undefined;
    const content = nav?.currentView as { isSkeleton?: boolean } | undefined;
    if (content == null || !('isSkeleton' in content)) return false;
    const isSkeleton: boolean = content.isSkeleton === true;
    return isSkeleton;
  }


  /** Called when content (collection, keyboard, etc.) receives focus to collapse the side menu. */
  collapseMenu(): void {
    if (this.menuStatus !== HosannaChannelSideMenuStatus.closed) {
      this.animateContentOffset(HosannaChannelSideMenuStatus.closed);
    }
  }

  private _menuAnimTarget: HosannaChannelSideMenuStatus | undefined;

  private readonly onExpandMenu = (): void => {
    this.animateContentOffset(HosannaChannelSideMenuStatus.open);
  };

  private readonly onCollapseMenu = (): void => {
    this.animateContentOffset(HosannaChannelSideMenuStatus.closed);
  };

  /** Content slides right over the menu (content is on top). Single animation. */
  private animateContentOffset(targetStatus: HosannaChannelSideMenuStatus): void {
    if (this.detailsOverlayVisible) return; // Don't animate when details screen is open
    if (this._menuAnimTarget === targetStatus) return;
    if (this.menuStatus === targetStatus && this._menuAnimTarget == null) {
      return;
    }
    this._menuAnimTarget = targetStatus;
    const targetX =
      targetStatus === HosannaChannelSideMenuStatus.open
        ? HosannaChannelAppView.MENU_EXPANDED_OFFSET
        : this.selectedButtonId === 'search'
          ? HosannaChannelAppView.SEARCH_COLLAPSED_OFFSET
          : HosannaChannelAppView.MENU_COLLAPSED_OFFSET;
    this.setState({ menuStatus: targetStatus });
    this.animateViews(
      { tabController: { translation: [targetX, 0] } },
      HosannaChannelAppView.MENU_ANIM_DURATION,
      () => {
        this._menuAnimTarget = undefined;
        this.setState({ contentOffsetX: targetX });
      }
    );
  }

  /** Sync contentOffsetX when tab changes with collapsed menu (search uses different offset). */
  private syncContentOffsetForTab(tabId: string): void {
    if (this.menuStatus !== HosannaChannelSideMenuStatus.closed) return;
    const targetX =
      tabId === 'search'
        ? HosannaChannelAppView.SEARCH_COLLAPSED_OFFSET
        : HosannaChannelAppView.MENU_COLLAPSED_OFFSET;
    if (this.contentOffsetX !== targetX) {
      this.setState({ contentOffsetX: targetX });
    }
  }

  private selectTab(tabId: string): void {
    this.setState({ selectedButtonId: tabId });
    this.syncContentOffsetForTab(tabId);
    if (tabId === 'search') {
      this.collapseMenu();
    }
  }

  private getSelectedTabTitle(): string {
    for (let i = 0; i < this.tabs.length; i++) {
      if (this.tabs[i].id === this.selectedButtonId) {
        const t = this.tabs[i].title;
        return t !== undefined ? t : '';
      }
    }
    return '';
  }

  private tabs: ITabControllerTab[] = [
    {
      id: 'search',
      title: 'Search',
      view: HosannaChannelSearchScreen({ id: 'searchScreen' }),
    },
    {
      id: 'home',
      title: 'Home',
      view: HosannaChannelHomeScreen({ id: 'homeScreen' }),
    },
    {
      id: 'movies',
      title: 'Movies',
      view: HosannaChannelContentScreen({ id: 'moviesScreen', pageType: HosannaChannelPageType.Movies }),
    },
    {
      id: 'tvSeries',
      title: 'TV Series',
      view: HosannaChannelContentScreen({ id: 'tvSeriesScreen', pageType: HosannaChannelPageType.TVSeries }),
    },
    {
      id: 'liveTV',
      title: 'Live TV',
      view: HosannaChannelLiveTVScreen({ id: 'liveTVScreen' }),
    },
    {
      id: 'premium',
      title: 'Premium',
      view: HosannaChannelContentScreen({ id: 'premiumScreen', pageType: HosannaChannelPageType.Premium }),
    },
    {
      id: 'freeTV',
      title: 'Free TV',
      view: HosannaChannelFreeTVScreen({ id: 'freeTVScreen' }),
    },
    {
      id: 'categories',
      title: 'Categories',
      view: HosannaChannelCategoriesScreen({ id: 'categoriesScreen' }),
    },
  ];

  /** Content offset when menu expands: 280 - 96 = 184px push to the right */
  private static readonly MENU_EXPANDED_OFFSET = 184;
  /** Content offset when menu collapsed: content closer to menu (half the previous gap) */
  private static readonly MENU_COLLAPSED_OFFSET = -122;
  /** Search screen: offset when collapsed so content doesn't overlap menu (keyboard at 170) */
  private static readonly SEARCH_COLLAPSED_OFFSET = 0;
  /** Animation duration for content slide (ms). */
  private static readonly MENU_ANIM_DURATION = 150;

  protected override getViews(): ViewStruct<ViewState>[] {
    
    
    return this.getViewsForTv();
  }

  private getViewsForTv(): ViewStruct<ViewState>[] {
    // Use contentOffsetX state only — animateViews drives translation; avoid branching on menu+tab here
    // or the rebuild snaps translation before the slide animation runs (visible flicker on collapse).
    const contentOffsetX = this.detailsOverlayVisible ? 0 : this.contentOffsetX;
    return [
      Image({
        id: 'background',
        width: 1920,
        height: 1080,
        imageUri: 'pkg:/assets/images/hosanna-channel/background.png',
        loadDisplayMode: SGImageLoadDisplayMode.ScaleToFill,
        translation: [0, 0]
      }),
      HosannaChannelSideMenu({
        id: 'sideMenu',
        tabs: this.tabs,
        contentLoading: this.isContentLoading(),
        translation: [50, 0],
        menuStatus: this.menuStatus,
        onExpandMenu: this.onExpandMenu,
        onCollapseMenu: this.onCollapseMenu,
        onExitMenu: () => this.setFocusedSubview('tabController'),
      })
        .visible(!this.detailsOverlayVisible)
        .canReceiveFocus(!this.detailsOverlayVisible)
        .onSelectTab((tabId: string) => {
          this.selectTab(tabId);
        })
        .nextFocusMap({
          right: 'tabController',
        }),
      HosannaChannelTabController({
        id: 'tabController',
        tabs: this.tabs,
        selectedTab: this.selectedButtonId,
      })
        .skipFocusOnTabChange(true)
        .translation([contentOffsetX, 0])
        .isInitialFocus()
        .onTabSelected((tabId: string) => {
          if (this.selectedButtonId !== tabId) {
            this.setState({ selectedButtonId: tabId });
          }
          if (tabId === 'search') {
            const tabController = this.getSubView('tabController', true);
            if (tabController && tabController.canReceiveFocus !== false) {
              this.focusManager.setFocus(tabController);
            }
          }
        })
        .onTabHidden((tabId: string) => {
          if (tabId === '') {
            this.setState({ selectedButtonId: 'home' });
            this.syncContentOffsetForTab('home');
          }
        })
        .nextFocusMap(
          this.detailsOverlayVisible
            ? { left: NextViewFocus.None }
            : {
                left: 'sideMenu',
              }
      ),
      HosannaChannelTopBar({
        id: 'topBar',
        title: 'HosannaChannel',
        categoryTitle: this.getSelectedTabTitle(),
      })
        .visible(!this.detailsOverlayVisible)
        .canReceiveFocus(!this.detailsOverlayVisible),
    ];
  }

  

  



  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Back && keyEvent.isKeyPress) {
      const tabNav = keyEvent.view.getNavController() as unknown as HosannaChannelNavigationController | undefined;
      if (tabNav && tabNav.numberOfViews > 1) {
        tabNav.pop();
        keyEvent.preventDefault = true;
        return;
      }
      const appNav = HosannaAppUtils.getApp().getNavController() as unknown as HosannaChannelNavigationController | undefined;
      if (appNav && appNav.numberOfViews > 1) {
        appNav.pop();
        keyEvent.preventDefault = true;
        return;
      }
      // At root: don't preventDefault so Back key can bubble to platform and exit app
      return;
    }
    super.onInputEvent(keyEvent);
  }
}
