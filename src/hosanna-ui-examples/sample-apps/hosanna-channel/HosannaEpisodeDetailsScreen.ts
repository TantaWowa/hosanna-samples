

// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaEpisodeDetailsScreenViewStruct, HosannaEpisodeDetailsScreen, HosannaEpisodeDetailsScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaEpisodeDetailsScreen-generated-struct';


export { HosannaEpisodeDetailsScreenViewStruct, HosannaEpisodeDetailsScreen };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import {
  ScrollView,
  ScrollVerticalAlignment,
  ScrollHorizontalAlignment,
} from '@hs-src/hosanna-ui/views/controls/ScrollView';
import { Button, ButtonEvent } from '@hs-src/hosanna-ui/views/controls/Button';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import type { IHosannaView } from '@hs-src/hosanna-ui/views/lib/view-api';
import { FocusChildChangeEvent, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ViewStatus } from '@hs-src/hosanna-ui/hosanna-api';
import type { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { createHosannaCollectionView } from './HosannaChannelCollectionViewFactory';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import type { IHosannaChannelItem } from './hosanna-channel-api';
import { HOSANNA_CHANNEL_BASE_ANIM_DURATION, HOSANNA_CHANNEL_FAST_SCROLL_DURATION } from './hosanna-channel-api';
import { getEpisodeDetailsTabMockRows } from './services/hosanna-channel-mock-data';
import { findHosannaChannelApp } from './BaseHosannaChannelView';
import { IAggregateView } from '@hs-src/hosanna-ui/views/aggregate-views/IAggregateView';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';

const LOG_TAG = '[HCEpisodeDetails]';

const EPISODE_TAB_LABELS = ['Episodes', 'Extras'] as const;
const EPISODE_TAB_COUNT = EPISODE_TAB_LABELS.length;
/** Must match `controls.hosannaChannel.Button.hosannaChannelEpisodeTab` width / HGroup itemSpacing in app.config.json */

const EPISODE_TAB_BTN_WIDTH = 200;
const EPISODE_TAB_ITEM_SPACING = 20;
const EPISODE_TAB_BTN_HEIGHT = 56;
const EPISODE_TAB_UNDERLINE_GAP = 6;
/** Narrow bar centered under the label within each tab width */
const EPISODE_TAB_UNDERLINE_WIDTH = 112;

@view('HosannaEpisodeDetailsScreen')
export class HosannaEpisodeDetailsScreenView extends BaseExampleScreenView<HosannaEpisodeDetailsScreenState> {
  @state item!: IHosannaChannelItem;
  @state selectedTabIndex = 0;
  /** Which tab has focus in the row (-1 when focus is elsewhere, e.g. grid). Underline follows this while navigating tabs. */
  @state focusedTabIndex = -1;

  private tab0DataSource = new CollectionViewDataSource([]);
  private tab1DataSource = new CollectionViewDataSource([]);

  override onMount(parent: IHosannaView<ViewState> | BaseApp, childIndex = -1): void {
    super.onMount(parent, childIndex);
    console.info(
      `${LOG_TAG} onMount contentId=${this.item?.contentId ?? '?'} title=${this.item?.title ?? '?'}`
    );
    const { tab0Rows, tab1Rows } = getEpisodeDetailsTabMockRows();
    this.tab0DataSource.replaceAllRows(tab0Rows);
    this.tab1DataSource.replaceAllRows(tab1Rows);
  }

  override onDidAddToAggregateView(owner: IAggregateView): void {
    super.onDidAddToAggregateView(owner);
    findHosannaChannelApp(this)?.setDetailsOverlayVisible(true);
  }

  override onWillRemoveFromAggregateView(view: IAggregateView): void {
    super.onWillRemoveFromAggregateView(view);
    // Do not clear details overlay — parent details screen remains on the stack.
  }


  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Back && this.handleBackButton && keyEvent.isKeyPress) {
      keyEvent.preventDefault = true;
      this.dismiss({ animated: false });
      return;
    }
    super.onInputEvent(keyEvent);
  }

  private onEpisodeTabClick = (event: ButtonEvent): void => {
    const tabIndex = event.view.getCustomData<number>();
    if (typeof tabIndex === 'number' && !isNaN(tabIndex)) {
      this.setState({ selectedTabIndex: tabIndex, focusedTabIndex: tabIndex });
    }
  };

  /** Direct subview only — nested ids are not resolved by the screen’s `restoreFocus`. */
  protected override getInitialFocusId(): string {
    return 'episodeScrollView';
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    

    const bgWidth = 1920;
    const bgHeight = 1080;
    const contentWidth = 900;
    const descriptionWidth = 820;
    const scrollX = 60;
    const scrollY = 120;
    const scrollHeight = 900;
    const tabButtonWidth = EPISODE_TAB_BTN_WIDTH;
    const tabButtonHeight = EPISODE_TAB_BTN_HEIGHT;
    const tabSpacing = EPISODE_TAB_ITEM_SPACING;
    const underlineWidth = EPISODE_TAB_UNDERLINE_WIDTH;
    const rowWidth = 1700;
    const rowHeight = 420;
    const title = this.item?.title ?? '';
    const description =
      this.item?.shortDescription ??
      'Episode details and related clips are available in the tabs below.';
    const tabCollectionNextFocusMap = {
          up: 'episodeTabSelector',
        };

    const episodeTabButtons: ViewStruct<ViewState>[] = [];
    for (let tabIndex = 0; tabIndex < EPISODE_TAB_COUNT; tabIndex++) {
      const label = EPISODE_TAB_LABELS[tabIndex];
      const viewStatus =
        this.selectedTabIndex === tabIndex ? ViewStatus.Selected : ViewStatus.Normal;
      episodeTabButtons.push(
        Button({
          id: `episodeTabBtn${tabIndex}`,
          text: label,
          styleKey: 'controls.hosannaChannel.Button.hosannaChannelEpisodeTab',
        })
          .width(tabButtonWidth)
          .height(tabButtonHeight)
          .customData(tabIndex)
          .viewStatus(viewStatus)
          .audioGuideItem(`Tab ${label}. Tab ${tabIndex + 1} of ${EPISODE_TAB_COUNT}`)
          .onFocus(() => this.setState({ focusedTabIndex: tabIndex }))
          .onClick(this.onEpisodeTabClick)
      );
    }

    const underlineTabIndex =
      this.focusedTabIndex >= 0 ? this.focusedTabIndex : this.selectedTabIndex;
    const tabColumnLeft = underlineTabIndex * (tabButtonWidth + tabSpacing);
    const underlineX =
      tabColumnLeft + (tabButtonWidth - underlineWidth) / 2;

    return [
      Rectangle({
        id: 'bgRectangle',
        width: bgWidth,
        height: bgHeight,
        color: '#000000',
        opacity: 1,
        translation: [0, 0],
      }).canReceiveFocus(false),
      Image({
        id: 'detailsOverlay',
        imageUri: 'pkg:/assets/images/hosanna-channel/gradient-fhd.png',
        width: bgWidth,
        height: bgHeight,
      }).canReceiveFocus(false),
      ScrollView([
        VGroup([
          Label({
            id: 'episodeTitle',
            text: title,
            width: contentWidth,
            wrap: true,
            maxLines: 2,
            styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsTitle',
          }),

          Spacer({ height: 12 }),

          Label({
            id: 'episodeDescription',
            text: description,
            width: descriptionWidth,
            wrap: true,
            maxLines: 8,
            styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsDescription',
          }),

          Spacer({ height: 28 }),

          Group([
            HGroup(episodeTabButtons)
              .id('episodeTabSelector')
              .itemSpacing(tabSpacing)
              .isInitialFocus()
              .canReceiveFocus(EPISODE_TAB_COUNT > 0)
              .onFocusedChildChange((event: FocusChildChangeEvent) => {
                const tabIdx = event.focusTarget?.getCustomData<number>();
                if (typeof tabIdx === 'number' && !isNaN(tabIdx)) {
                  this.setState({ focusedTabIndex: tabIdx });
                }
              })
              .onBlur(() => this.setState({ focusedTabIndex: -1 }))
              .nextFocusMap({
                down: this.selectedTabIndex === 0 ? 'episodeTab0Cv' : 'episodeTab1Cv',
              }),
            Rectangle({
              id: 'episodeTabSelectedUnderline',
              width: underlineWidth,
              height: 4,
              color: '#FFFFFF',
              translation: [underlineX, tabButtonHeight + EPISODE_TAB_UNDERLINE_GAP],
            }).canReceiveFocus(false),
          ]).id('episodeTabRow'),

          Spacer({ height: 20 }),

          createHosannaCollectionView({
            id: 'episodeTab0Cv',
            dataSource: this.tab0DataSource,
            rowSpacing: 72,
            viewportHeight: rowHeight,
            baseAnimationDuration: HOSANNA_CHANNEL_BASE_ANIM_DURATION,
            fastScrollDuration: HOSANNA_CHANNEL_FAST_SCROLL_DURATION,
          })
            .width(rowWidth)
            .height(rowHeight)
            .clippingRect([-30, 0, 2000, 2000])
            .visible(this.selectedTabIndex === 0)
            .canReceiveFocus(this.selectedTabIndex === 0)
            .nextFocusMap(tabCollectionNextFocusMap),

          createHosannaCollectionView({
            id: 'episodeTab1Cv',
            dataSource: this.tab1DataSource,
            rowSpacing: 72,
            viewportHeight: rowHeight,
            baseAnimationDuration: HOSANNA_CHANNEL_BASE_ANIM_DURATION,
            fastScrollDuration: HOSANNA_CHANNEL_FAST_SCROLL_DURATION,
          })
            .width(rowWidth)
            .height(rowHeight)
            .clippingRect([-30, 0, 2000, 2000])
            .visible(this.selectedTabIndex === 1)
            .canReceiveFocus(this.selectedTabIndex === 1)
            .nextFocusMap(tabCollectionNextFocusMap),
        ]).id('episodeContentArea'),
      ])
        .id('episodeScrollView')
        .viewportHeight(scrollHeight)
        .animationDuration(100)
        .horizontalAlignment(ScrollHorizontalAlignment.None)
        .verticalAlignment(ScrollVerticalAlignment.Floating)
        .translation([scrollX, scrollY]),
    ];
  }

}
