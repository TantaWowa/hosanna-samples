// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelDetailsScreenViewStruct, HosannaChannelDetailsScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelDetailsScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelDetailsScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelDetailsScreen-generated-struct';

export { HosannaChannelDetailsScreenViewStruct, HosannaChannelDetailsScreen };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { ScrollView, ScrollVerticalAlignment, ScrollHorizontalAlignment } from '@hs-src/hosanna-ui/views/controls/ScrollView';
import { HosannaChannelButton } from './HosannaChannelButton';
import type { IHosannaView } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import type { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { createHosannaCollectionView } from './HosannaChannelCollectionViewFactory';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import type { CollectionViewEvent } from '@hs-src/hosanna-list/CollectionView';
import type { IHosannaChannelItem, IHosannaChannelItemDetails } from './hosanna-channel-api';
import { HosannaEpisodeDetailsScreen } from './HosannaEpisodeDetailsScreen';
import { HOSANNA_CHANNEL_BASE_ANIM_DURATION, HOSANNA_CHANNEL_FAST_SCROLL_DURATION } from './hosanna-channel-api';
import { getItemDetails } from './services/hosanna-channel-mock-data';
import { findHosannaChannelApp } from './BaseHosannaChannelView';
import { IAggregateView } from '@hs-src/hosanna-ui/views/aggregate-views/IAggregateView';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import { isHosannaChannelTouchOnlyMode } from './HosannaChannelInteractionMode';

const LOG_TAG = '[HCDetails]';

const BUTTON_BG = '#41285E';
const ICON_COLOR = '#FFFFFF';
const ICON_BTN_W = 76;
const ICON_BTN_H = 60;
const ICON_SIZE = 42;

@view('HosannaChannelDetailsScreen')
export class HosannaChannelDetailsScreenView extends BaseExampleScreenView<HosannaChannelDetailsScreenState> {
  @state itemDetails!: IHosannaChannelItemDetails;

  private relatedDataSource = new CollectionViewDataSource([]);

  override onMount(parent: IHosannaView<ViewState> | BaseApp, childIndex = -1): void {
    super.onMount(parent, childIndex);
    console.info(
      `${LOG_TAG} onMount contentId=${this.itemDetails?.contentId ?? '?'} title=${this.itemDetails?.title ?? '?'}`
    );
    this.loadRelatedContent();
  }

  override onDidAddToAggregateView(owner: IAggregateView): void {
    super.onDidAddToAggregateView(owner);
    findHosannaChannelApp(this)?.setDetailsOverlayVisible(true);
  }

  override onWillRemoveFromAggregateView(view: IAggregateView): void {
    super.onWillRemoveFromAggregateView(view);
    findHosannaChannelApp(this)?.setDetailsOverlayVisible(false);
  }

  override onInputEvent(keyEvent: HsInputEvent): void {
    if (keyEvent.key === Key.Back && this.handleBackButton && keyEvent.isKeyPress) {
      keyEvent.preventDefault = true;
      this.dismiss({ animated: false });
      return;
    }
    super.onInputEvent(keyEvent);
  }

  /** Fade distance: hero fades to 0 over this many pixels of scroll. */
  private static readonly HERO_FADE_SCROLL_PX = 250;

  private onRelatedItemSelected = (event: CollectionViewEvent): void => {
    const item = event.view.getFocusedDataSourceItem() as IHosannaChannelItem | undefined;
    if (item?.contentId) {
      this.present(
        HosannaEpisodeDetailsScreen({ id: 'episodeDetailsScreen', item }),
        { animated: false }
      );
    }
  };

  private onScrollPositionChange = (position: [number, number], duration: number): void => {
    // position[1] is negative when scrolled down; -position[1] = scroll amount in px
    const scrollAmount = Math.max(0, -position[1]);
    const targetOpacity = Math.max(0, 1 - scrollAmount / HosannaChannelDetailsScreenView.HERO_FADE_SCROLL_PX);
    this.animateViews({ heroImage: { opacity: targetOpacity } }, duration);
  };

  private loadRelatedContent(): void {
    const relatedIds = this.itemDetails?.relatedContentIds || [];
    const relatedItems = relatedIds
      .map((id) => getItemDetails(id))
      .filter((item) => item !== undefined) as IHosannaChannelItemDetails[];

    console.info(`${LOG_TAG} loadRelated relatedCount=${relatedItems.length}`);

    if (relatedItems.length > 0) {
      this.relatedDataSource.replaceAllRows([
        {
          id: 'related-row',
          index: 0,
          data: { label: 'You May Also Like' },
          items: relatedItems.map((item, i) => ({
            ...item,
            id: `related-${i}`,
            showOnNowBadge: item.badge === 'On Now',
            showPriceBadge: item.badge === '$',
            showNewBadge: item.badge === 'New',
          })),
          settingsKey: 'rows.hosannaChannel.general',
        },
      ]);
    }
  }

  protected override getInitialFocusId(): string {
    return 'trailerBtn';
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const contentWidth = 800;
    const copyWidth = 700;
    const bgWidth = 1920;
    const bgHeight = 1080;
    const heroWidth = 1000;
    const heroHeight = 600;
    const heroX = 920;
    const scrollX = 60;
    const scrollY = 150;
    const scrollHeight = 700;
    const actionSpacing = 12;
    const trailerWidth = 150;
    const saveWidth = 120;
    const iconButtonWidth = ICON_BTN_W;
    const iconButtonHeight = ICON_BTN_H;
    const actionIconSize = ICON_SIZE;
    const actionButtonHeight = 68;
    const relatedHeight = 350;
    const relatedWidth = 1800;
    const showFocusIndicator = !isHosannaChannelTouchOnlyMode();
    const metaText = [
      this.itemDetails?.year?.toString(),
      this.itemDetails?.rating,
      this.itemDetails?.runtime,
    ]
      .filter(Boolean)
      .join(' • ');

    const genresText = this.itemDetails?.genres?.join(' • ') || '';
    const awardsText = this.itemDetails?.awards || '';
    const hasSubscription = !!this.itemDetails?.subscriptionPrice;
    const relatedNextFocusMap = {
          up: hasSubscription ? 'subscriptionBtn' : 'trailerBtn',
        };
    const titleLabel = Label({
          id: 'title',
          text: this.itemDetails?.title || '',
          width: contentWidth,
          wrap: true,
          maxLines: 2,
          styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsTitle',
        });

    return [
      // Hero/poster image on the right side
      Rectangle({
        id: 'bgRectangle',
        width: bgWidth,
        height: bgHeight,
        color: '#000000',
        opacity: 1,
        translation: [0, 0],
      }),
      Image({
        id: 'heroImage',
        imageUri: this.itemDetails?.heroImageUrl || this.itemDetails?.imageUrl,
        width: heroWidth,
        height: heroHeight,
        translation: [heroX, 0],
      }),

      // Darken the text area over the hero artwork.
      Image({
        id: 'detailsOverlay',
        imageUri: 'pkg:/assets/images/hosanna-channel/gradient-fhd.png',
        width: bgWidth,
        height: bgHeight,
      }),

      // Main content - wrapped in ScrollView so user can scroll down to "You May Also Like"
      ScrollView([
        VGroup([
          titleLabel,

        Spacer({ height: 8 }),

        ...(awardsText
          ? [
              Label({
                id: 'awards',
                text: awardsText,
                styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsAwards',
              }),
              Spacer({ height: 8 }),
            ]
          : []),

        Label({
          id: 'meta',
          text: metaText,
          styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsMeta',
        }),

        Spacer({ height: 4 }),

        ...(this.itemDetails?.cast && this.itemDetails.cast.length > 0
          ? [
              Label({
                id: 'cast',
                text: this.itemDetails.cast.join(', '),
                width: copyWidth,
                wrap: true,
                maxLines: 1,
                styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsCast',
              }),
            ]
          : []),

        Spacer({ height: 16 }),

        Label({
          id: 'description',
          text: this.itemDetails?.shortDescription || '',
          width: copyWidth,
          wrap: true,
          maxLines: 4,
          styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsDescription',
        }),

        Spacer({ height: 16 }),

        ...(genresText
          ? [
              Label({
                id: 'genres',
                text: genresText,
                width: copyWidth,
                wrap: true,
                styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsGenres',
              }),
            Spacer({ height: 40 }),
            ]
          : [Spacer({ height: 24 })]),

        // Action buttons row
        HGroup([
          HosannaChannelButton({
            iconUri: 'pkg:/assets/images/hosanna-channel/icons/trailer.png',
            iconColor: ICON_COLOR,
            iconSize: [42, 42],
            label: 'Trailer',
            backgroundColor: BUTTON_BG,
            width: trailerWidth,
            height: actionButtonHeight,
            showFocusIndicator,
          })
            .id('trailerBtn')
            .canReceiveFocus(true)
            .isInitialFocus()
            .nextFocusMap({ right: 'saveBtn' }),

          HosannaChannelButton({
            iconUri: 'pkg:/assets/images/hosanna-channel/icons/save.png',
            iconColor: ICON_COLOR,
            iconSize: [38, 38],
            label: 'Save',
            backgroundColor: BUTTON_BG,
            width: saveWidth,
            height: iconButtonHeight,
            showFocusIndicator,
          })
            .id('saveBtn')
            .canReceiveFocus(true)
            .nextFocusMap({ left: 'trailerBtn', right: 'likeBtn' }),

          HosannaChannelButton({
            iconUri: 'pkg:/assets/images/hosanna-channel/icons/like.png',
            iconColor: ICON_COLOR,
            iconSize: [actionIconSize, actionIconSize],
            backgroundColor: BUTTON_BG,
            width: iconButtonWidth,
            height: iconButtonHeight,
            showFocusIndicator,
          })
            .id('likeBtn')
            .canReceiveFocus(true)
            .nextFocusMap({ left: 'saveBtn', right: 'moreBtn' }),

          // HosannaChannelButton({
          //   iconUri: 'pkg:/assets/images/hosanna-channel/icons/dislike.png',
          //   iconColor: ICON_COLOR,
          //   iconSize: [ICON_SIZE, ICON_SIZE],
          //   backgroundColor: BUTTON_BG,
          //   width: ICON_BTN_W,
          //   height: ICON_BTN_H,
          // })
          //   .id('dislikeBtn')
          //   .canReceiveFocus(true)
          //   .nextFocusMap({ left: 'likeBtn', right: 'moreBtn' }),

          HosannaChannelButton({
            iconUri: 'pkg:/assets/images/hosanna-channel/icons/more.png',
            iconColor: ICON_COLOR,
            iconSize: [actionIconSize, actionIconSize],
            backgroundColor: BUTTON_BG,
            width: iconButtonWidth,
            height: iconButtonHeight,
            showFocusIndicator,
          })
            .id('moreBtn')
            .canReceiveFocus(true)
            .nextFocusMap({ left: 'likeBtn' }),
        ])
          .id('actionButtons')
          .canReceiveFocus(true)
          .itemSpacing(actionSpacing)
          .nextFocusMap({ down: hasSubscription ? 'subscriptionBtn' : 'relatedContent' }),

        Spacer({ height: 80 }),

        ...(hasSubscription
          ? [
              Label({
                id: 'subscriptionLabel',
                text: this.itemDetails.subscriptionPrice!,
                styleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsSubscriptionPrice',
              }),
            Spacer({ height: 12 }),
            HosannaChannelButton({
              iconUri: 'pkg:/assets/images/hosanna-channel/icons/trailer.png',
              iconColor: ICON_COLOR,
              iconSize: [100, 56],
              iconPaddingLeft: 0,
              iconFullHeight: true,
              label: 'See subscription plans',
              labelStyleKey: 'controls.hosannaChannel.Label.hosannaChannelDetailsSubscription',
              labelWrap: true,
              labelMaxLines: 2,
              backgroundColor: BUTTON_BG,
              width: 450,
              height: 90,
              showFocusIndicator,
            })
              .id('subscriptionBtn')
              .canReceiveFocus(true)
              .nextFocusMap({ up: 'trailerBtn', down: 'relatedContent' }),
            Spacer({ height: 48 }),
          ]
          : [Spacer({ height: 24 })]),

          // Related content row — same as home screen (HosannaChannelCollectionView, animations, general row)
          createHosannaCollectionView({
          id: 'relatedContent',
          dataSource: this.relatedDataSource,
          rowSpacing: 100,
          viewportHeight: relatedHeight,
          baseAnimationDuration: HOSANNA_CHANNEL_BASE_ANIM_DURATION,
          fastScrollDuration: HOSANNA_CHANNEL_FAST_SCROLL_DURATION,
        })
          .width(relatedWidth)
          .height(relatedHeight)
          .clippingRect([-30, 0, 2000, 2000])
            .onItemSelected(this.onRelatedItemSelected)
            .nextFocusMap(relatedNextFocusMap),
        ])
          .id('contentArea'),
      ])
        .id('detailsScrollView')
        .viewportHeight(scrollHeight)
        .animationDuration(100)
        .horizontalAlignment(ScrollHorizontalAlignment.None) // Disable horizontal scrolling - buttons are already visible
        .verticalAlignment(ScrollVerticalAlignment.Floating)
        .onAnimateToPosition(this.onScrollPositionChange)
        .translation([scrollX, scrollY]),
    ];
  }
}
