// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { PanelViewViewStruct, PanelView } from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/components/PanelView-generated-struct';

export { PanelViewViewStruct, PanelView };

import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { IHosannaView, NextViewFocus, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import type { IFocusable, INextFocusResolutionEvent, HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { Direction, Key } from '@hs-src/hosanna-bridge-core/api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { PanelDirection } from '../data/roku-menu-data';
import { PanelPageView, PanelPageState } from './PanelPage';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface PanelViewState extends ViewState {
}

const PANEL_SLIDE_DURATION = 300;
const PANEL_FADE_DURATION = 200;

@view('PanelView')
export class PanelViewView extends BaseView<PanelViewState, ISGNGroup> {
  compositeView = true;

  /** Arrow visibility - use plain properties to avoid triggering PanelView reconcile (which would replace slidingContainer and lose panels) */
  private showLeftArrow = false;
  private showRightArrow = true;

  private panels: PanelPageView<PanelPageState>[] = [];
  private focusedPanelIndex = 0;
  private viewportOffset = 0;

  protected override createRenderer(): ISGNGroup {
    return this.reserveRenderer('Group') as ISGNGroup;
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.isKeyPress && (keyEvent.key === Key.Left || keyEvent.key === Key.Back)) {
      if (this.handleLeftBackKey(keyEvent)) {
        return;
      }
    }
    super.onInputEvent(keyEvent);
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Group([])
        .id('slidingContainer')
        .width(3840)
        .height(900),
      Label({
        id: 'leftArrow',
        text: '\u276E',
        color: '#FFFFFF',
        width: 40,
        height: 900,
        fontKey: '~theme.fonts.heading-40',
      })
        .visible(false)
        .translation([10, 400])
        .opacity(0.7),
      Label({
        id: 'rightArrow',
        text: '\u276F',
        color: '#FFFFFF',
        width: 40,
        height: 900,
        fontKey: '~theme.fonts.heading-40',
      })
        .visible(true)
        .translation([1870, 400])
        .opacity(0.7),
    ];
  }

  pushPanel(panelStruct: ViewStruct<ViewState>): PanelPageView<PanelPageState> {
    const x = this.getTotalPanelWidth();
    const container = this.getSubView('slidingContainer', true) as BaseView<ViewState, ISGNGroup>;
    const panel = this.buildView(panelStruct, container) as unknown as PanelPageView<PanelPageState>;
    if (panel) {
      panel.panelView = this;
      // Manually build panel content - structs from factories have empty _children
      const childStructs = panel.getPanelContentStructs();
      if (childStructs && childStructs.length > 0) {
        for (const childStruct of childStructs) {
          this.buildView(childStruct, panel);
        }
      }
      panel.setState({ translation: [x, 0] });
    }
    this.panels.push(panel);
    this.updateArrowVisibility();
    return panel;
  }

  popPanel(animated = true): PanelPageView<PanelPageState> | undefined {
    if (this.panels.length <= 1) {
      return undefined;
    }

    const panel = this.panels.pop()!;
    const container = this.getSubView('slidingContainer', true) as BaseView<ViewState, ISGNGroup>;

    if (animated) {
      this.animateViews(
        // eslint-disable-next-line @hosanna-eslint/computed-property-in-object-literal
        { [panel.id]: { opacity: 0 } },
        PANEL_FADE_DURATION,
        () => {
          if (container) {
            container.removeChild(panel as unknown as IHosannaView<ViewState>);
          }
        }
      );
    } else {
      if (container) {
        container.removeChild(panel as unknown as IHosannaView<ViewState>);
      }
    }

    if (this.focusedPanelIndex >= this.panels.length) {
      this.focusedPanelIndex = this.panels.length - 1;
    }
    this.updateArrowVisibility();
    return panel;
  }

  focusPanel(direction: PanelDirection, isMoving: boolean, animated: boolean) {
    const newIndex = direction === PanelDirection.Right
      ? Math.min(this.focusedPanelIndex + 1, this.panels.length - 1)
      : Math.max(this.focusedPanelIndex - 1, 0);

    if (newIndex === this.focusedPanelIndex) {
      return;
    }

    this.focusedPanelIndex = newIndex;

    if (isMoving) {
      const targetPanel = this.panels[this.focusedPanelIndex];
      if (targetPanel) {
        const targetX = -(targetPanel.translation?.[0] ?? 0);
        this.slideContainer(targetX, animated);
      }
    }

    const panelToFocus = this.panels[this.focusedPanelIndex];
    if (panelToFocus) {
      this.focusManager.setFocus(panelToFocus as unknown as IFocusable);
    }

    this.updateArrowVisibility();
  }

  swapRightPanel(panelStruct: ViewStruct<ViewState>, animated = true): PanelPageView<PanelPageState> | undefined {
    animated = false;
    const rightIndex = this.focusedPanelIndex + 1;

    while (this.panels.length > rightIndex) {
      const removed = this.panels.pop()!;
      const container = this.getSubView('slidingContainer', true) as BaseView<ViewState, ISGNGroup>;
      if (container) {
        container.removeChild(removed as unknown as IHosannaView<ViewState>);
      }
    }

    const x = this.getTotalPanelWidth();
    const container = this.getSubView('slidingContainer', true) as BaseView<ViewState, ISGNGroup>;
    const newPanel = this.buildView(panelStruct, container) as unknown as PanelPageView<PanelPageState>;
    if (newPanel) {
      newPanel.panelView = this;
      // Manually build panel content - structs from createPanelForNode have empty _children
      const childStructs = newPanel.getPanelContentStructs();
      if (childStructs && childStructs.length > 0) {
        for (const childStruct of childStructs) {
          this.buildView(childStruct, newPanel);
        }
      }
      if (animated) {
        newPanel.setState({ opacity: 0 });
      }
      newPanel.setState({ translation: [x, 0] });
    }
    this.panels.push(newPanel);

    if (animated) {
      this.animateViews(
        // eslint-disable-next-line @hosanna-eslint/computed-property-in-object-literal
        { [newPanel.id]: { opacity: 1 } },
        PANEL_FADE_DURATION,
      );
    }

    this.updateArrowVisibility();
    return newPanel;
  }

  goBack(animated = true) {
    if (this.panels.length > 2) {
      this.popPanel(animated);

      const panelToShow = this.panels[this.focusedPanelIndex];
      if (panelToShow) {
        const targetX = -(panelToShow.translation?.[0] ?? 0);
        this.slideContainer(targetX, animated);
      }

      const panelToFocus = this.panels[this.focusedPanelIndex];
      if (panelToFocus) {
        this.focusManager.setFocus(panelToFocus as unknown as IFocusable);
      }
      this.updateArrowVisibility();
    }
  }

  getFocusedPanel(): PanelPageView<PanelPageState> | undefined {
    return this.panels[this.focusedPanelIndex];
  }

  getPanelAtIndex(index: number): PanelPageView<PanelPageState> | undefined {
    return this.panels[index];
  }

  getPanelCount(): number {
    return this.panels.length;
  }

  /**
   * Handles Left and Back keys - moves focus to previous panel when not on leftmost panel.
   * Returns false (and does not preventDefault) when there are no pages to go back to,
   * allowing the key to bubble for app-level back handling (e.g. exit).
   */
  handleLeftBackKey(keyEvent: HsInputEvent): boolean {
    if (!keyEvent.isKeyPress || keyEvent.preventDefault) {
      return false;
    }
    if (keyEvent.key !== Key.Left && keyEvent.key !== Key.Back) {
      return false;
    }
    const focused = this.getFocusedPanel();
    const leftmost = this.getPanelAtIndex(0);
    // eslint-disable-next-line @hosanna-eslint/no-basic-type-binary-comparison
    if (focused === leftmost || this.panels.length < 2) {
      return false;
    }
    if (keyEvent.key === Key.Back && this.panels.length > 2) {
      this.goBack(true);
      keyEvent.preventDefault = true;
      return true;
    }
    this.focusPanel(PanelDirection.Left, true, true);
    keyEvent.preventDefault = true;
    return true;
  }

  override findNextFocusable(event: INextFocusResolutionEvent): IFocusable | NextViewFocus | undefined {
    if (event.direction === Direction.Left) {
      if (this.focusedPanelIndex > 0) {
        return this.panels[this.focusedPanelIndex - 1] as unknown as IFocusable;
      }
      return this.findNextFocusableUsingFocusMap(event.direction);
    }
    if (event.direction === Direction.Right) {
      if (this.focusedPanelIndex < this.panels.length - 1) {
        return this.panels[this.focusedPanelIndex + 1] as unknown as IFocusable;
      }
      return this.findNextFocusableUsingFocusMap(event.direction);
    }
    return super.findNextFocusable(event);
  }

  private slideContainer(targetX: number, animated: boolean) {
    this.viewportOffset = targetX;
    if (animated) {
      this.animateViews(
        { slidingContainer: { translation: [targetX, 0] } },
        PANEL_SLIDE_DURATION,
      );
    } else {
      const container = this.getSubView('slidingContainer', true);
      if (container) {
        container.setState({ translation: [targetX, 0] });
      }
    }
  }

  private getTotalPanelWidth(): number {
    let total = 0;
    for (const panel of this.panels) {
      total += panel.panelWidth + 20;
    }
    return total;
  }

  private updateArrowVisibility() {
    this.showLeftArrow = this.viewportOffset < 0;
    this.showRightArrow = this.focusedPanelIndex < this.panels.length - 1;
    const leftArrow = this.getSubView('leftArrow', true);
    const rightArrow = this.getSubView('rightArrow', true);
    if (leftArrow) {
      leftArrow.setState({ visible: this.showLeftArrow });
    }
    if (rightArrow) {
      rightArrow.setState({ visible: this.showRightArrow });
    }
  }
}
