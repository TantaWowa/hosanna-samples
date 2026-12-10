// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { BaseHosannaChannelViewViewStruct, BaseHosannaChannelView } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/BaseHosannaChannelView-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { BaseHosannaChannelViewState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/BaseHosannaChannelView-generated-struct';

export { BaseHosannaChannelViewViewStruct, BaseHosannaChannelView };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { IAggregateView } from '@hs-src/hosanna-ui/views/aggregate-views/IAggregateView';
import { IHosannaView, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { ViewDataState, HOSANNA_CHANNEL_SKELETON_IMAGE_URI } from './hosanna-channel-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';




/** Interface for the HosannaChannel app with details overlay visibility control. */
export interface IHosannaChannelApp extends IHosannaView<ViewState> {
  setDetailsOverlayVisible(visible: boolean): void;
  collapseMenu(): void;
  isMenuExpanded(): boolean;
}

/** Walks parent chain to find the root view (the top-most parent). */
export function findAppRoot(v: IHosannaView<ViewState>): IHosannaView<ViewState> | undefined {
  let p: IHosannaView<ViewState> | undefined = v;
  while (p?.parent != null) {
    p = p.parent;
  }
  return p;
}

/** Marker value for `__isHosannaChannelApp` (string for Roku basic-type comparison). */
export const HOSANNA_CHANNEL_APP_MARKER_VALUE = '1';

/**
 * True if this view is the Hosanna Channel app root (has overlay API + chrome children).
 * Used when the `__isHosannaChannelApp` marker is missing (Roku transpiler may not emit computed property names).
 */
function isHosannaChannelAppRoot(p: IHosannaView<ViewState>): p is IHosannaChannelApp {
  const app = p as IHosannaChannelApp;
  // HS-1103: avoid `typeof` on node methods — copy refs first, then check callability.
  const setDetailsOverlayVisible = app.setDetailsOverlayVisible;
  const collapseMenu = app.collapseMenu;
  if (typeof setDetailsOverlayVisible !== 'function' || typeof collapseMenu !== 'function') {
    return false;
  }
  const tc = p.getSubView?.('tabController');
  const sm = p.getSubView?.('sideMenu');
  return tc != null && sm != null;
}

/** Walks parent chain to find the nearest ancestor that implements IHosannaChannelApp. */
export function findHosannaChannelApp(v: IHosannaView<ViewState>): IHosannaChannelApp | undefined {
  let p: IHosannaView<ViewState> | undefined = v;
  while (p != null) {
    const pWithMarker = p as IHosannaChannelApp & { __isHosannaChannelApp?: unknown };
    const marked = pWithMarker.__isHosannaChannelApp;
    const markedStr = String(marked);
    if (markedStr === HOSANNA_CHANNEL_APP_MARKER_VALUE) {
      return p as IHosannaChannelApp;
    }
    if (isHosannaChannelAppRoot(p)) {
      return p as IHosannaChannelApp;
    }
    p = p.parent;
  }
  return undefined;
}

@view('BaseHosannaChannelView')
export class BaseHosannaChannelViewView<T extends BaseHosannaChannelViewState> extends BaseExampleScreenView<T> {
  @state dataState: ViewDataState = ViewDataState.None;

  /** Incremented when tab is switched away; in-flight loads check this and ignore stale results. */
  protected _loadId = 0;

  override onDisappear(): void {
    super.onDisappear();
    this._loadId++;
  }

  override onAppear(): void {
    super.onAppear();
    // Re-trigger load when returning to a section that was loading when we switched away
    if (this.dataState === ViewDataState.Loading || this.isSkeleton) {
      this.loadData();
    }
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Back && this.handleBackButton && keyEvent.isKeyPress) {
      const nav = this.getNavController();
      if (nav && nav.numberOfViews > 1) {
        keyEvent.preventDefault = true;
        this.dismiss();
        return;
      }
      // We're the root of the tab — let Back bubble to HosannaChannelApp so it can
      // dismiss the whole app and return to springboard. Don't call super (which would
      // dismiss this screen from the tab) or preventDefault.
      return;
    }
    super.onInputEvent(keyEvent);
  }

  override onFocus(): void {
    // Only redirect to side menu when loading (skeleton). When content is loaded, keep focus on content.
    if (this.isSkeleton) {
      const appRoot = findAppRoot(this);
      const sideMenu = appRoot?.getSubView('sideMenu');
      if (sideMenu && sideMenu.canReceiveFocus !== false && sideMenu.visible !== false) {
        this.focusManager.setFocus(sideMenu as Parameters<typeof this.focusManager.setFocus>[0]);
        return;
      }
    }
    super.onFocus();
  }

  protected override getInitialFocusId(): string | undefined {
    return this.isSkeleton ? undefined : 'collectionView';
  }

  override onChildrenChanged(forced = false): void {
    super.onChildrenChanged(forced);
  }

  override onDidAddToAggregateView(view: IAggregateView): void {
    super.onDidAddToAggregateView(view);
    if (this.dataState !== ViewDataState.Loaded) {
      this.loadData();
    }
  }

  protected loadData(): void {
    // Override in subclasses to dispatch async commands
  }

  /** Call at start of load to show skeleton. */
  protected setLoading(loading: boolean): void {
    this.setState({
      dataState: loading ? ViewDataState.Loading : ViewDataState.Loaded,
      isSkeleton: loading,
    } as Partial<T>);
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    return [];
  }

  /** Default skeleton for horizontal row layouts. Override for list/grid. */
  protected override getSkeletonViews(): ViewStruct<ViewState>[] {
    const cx = 350;
    const cy = 160;
    const cellW = 480;
    const cellH = 270;
    const spacing = 20;
    const rowSpacing = 120;
    const skeletons: ViewStruct<ViewState>[] = [];
    for (let row = 0; row < 4; row++) {
      const y = cy + row * (cellH + rowSpacing);
      for (let col = 0; col < 3; col++) {
        const x = cx + col * (cellW + spacing);
        skeletons.push(Image({ imageUri: HOSANNA_CHANNEL_SKELETON_IMAGE_URI, translation: [x, y], width: cellW, height: cellH }));
      }
    }
    return [Group(skeletons).id('skeletonContent').translation([0, 0]).canReceiveFocus(false)];
  }
}
