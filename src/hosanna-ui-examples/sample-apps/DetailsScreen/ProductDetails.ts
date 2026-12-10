// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ProductDetailsViewStruct, ProductDetails } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/ProductDetails-generated-struct';

export { ProductDetailsViewStruct, ProductDetails };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ResizeEvent, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { GridGroup } from '@hs-src/hosanna-ui/views/groups/GridGroup';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { SGHorizontalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { IProductContentItem, SelectedViewType } from './details-screen-api';
import { AdvancedButton } from './additionalControls/AdvancedButton';

export interface ProductDetailsState extends ViewState {
  pageData?: IProductContentItem;
  onToggleScroll?: (isScrolled: boolean, hiddenHeight: number) => void;
}

@view('ProductDetails')
export class ProductDetailsView extends BaseView<ProductDetailsState> {
  @state pageData: IProductContentItem = { id: 'productDetailsData', settingsKey: '', title: '', data: {}, items: [], viewType: SelectedViewType.Details };
  @state onToggleScroll?: (isScrolled: boolean, hiddenHeight: number) => void;
  @state isScrolled = false;
  @state buttonContainerYOffset = 0;

  private readonly descriptionBlockWidth = 1014;
  private readonly buttonBottomMargin = 39;
  private readonly buttonHeight = 51;
  private readonly descriptionDetailsGap = 96;
  private readonly detailsSectionBlockWidth = 253;
  private readonly gradientHeight = 192;

  private buttonContainerWidth = this.descriptionBlockWidth + this.descriptionDetailsGap + 2 * this.detailsSectionBlockWidth
  private hiddenHeight = 0;

  protected override getViews(): ViewStruct<ViewState>[] {
    const programInfo = this.pageData.data;
    return [
      //TODO wrap witha scrollable, and show a "V view more" button, which shows up
      //when the height is bigger than the display area
      Group([
        HGroup([
          VGroup([
            Label({
              id: 'title',
              text: programInfo.title,
              width: this.descriptionBlockWidth,
              wrap: true,
              styleKey: 'controls.Label.productDetails.title'
            }),

            Spacer({ height: 30 }),

            Label({
              id: 'text',
              text: programInfo.longDescription,
              width: this.descriptionBlockWidth,
              wrap: true,
              styleKey: 'controls.Label.productDetails.description'
            })
          ])
            .width(this.descriptionBlockWidth),

          Spacer({ width: this.descriptionDetailsGap }),


          GridGroup(
            this.pageData.items.filter((item: IProductContentItem) => item.value).map((item: IProductContentItem) => this.getDetailSection(item))
          )
            .columns(2)

        ])
          .canReceiveFocus(false)
          .onResize(this.onProductDetailsContainerResize.bind(this)),
      ])
        .id('productDetailsContainer'),

      Image({
        id: 'topGradient',
        imageUri: 'pkg:/assets/images/sampleApps/detailsScreen/product-details-gradient-top@res.png',
        width: this.buttonContainerWidth,
        height: this.gradientHeight,
        visible: this.hiddenHeight > 0 && this.isScrolled
      }),

      Image({
        id: 'bottomGradient',
        imageUri: 'pkg:/assets/images/sampleApps/detailsScreen/product-details-gradient-bottom@res.9.png',
        width: this.buttonContainerWidth,
        height: this.gradientHeight + this.hiddenHeight,
        translation: [0, this.buttonContainerYOffset + this.buttonHeight + this.buttonBottomMargin - this.gradientHeight],
        visible: this.hiddenHeight > 0 && !this.isScrolled
      }),

      HGroup([
        AdvancedButton({
          text: 'View more',
          height: this.buttonHeight,
          styleKey: 'controls.Button.productDetailsViewMore',
          visible: this.hiddenHeight > 0,
          canReceiveFocus: this.hiddenHeight > 0,
          opacity: this.isScrolled ? 0 : 1
        })
          .isInitialFocus()
          .onFocus(this.toggleScroll.bind(this))
          .onBlur(this.toggleScroll.bind(this))
      ])
        .id('buttonContainer')
        .width(this.buttonContainerWidth)
        .translation([0, this.buttonContainerYOffset])
        .horizAlignment(SGHorizontalAlignment.Center)
    ];
  }

  private getDetailSection(item: IProductContentItem): ViewStruct<ViewState> {
    return VGroup([
      Spacer({ height: 33 }),

      Label({
        text: (item.title ?? '').toUpperCase(),
        fontStyleKey: 'theme.fonts.text-medium-18',
        color: this.appConfig.get('theme.colors.grayscale100'),
        width: this.detailsSectionBlockWidth,
      }),

      Spacer({ height: 15 }),

      Label({
        text: item.value,
        fontStyleKey: 'theme.fonts.text-regular-24',
        color: this.appConfig.get('theme.colors.grayscale100'),
        width: this.detailsSectionBlockWidth
      }),
    ])
      .width(this.detailsSectionBlockWidth);
  }

  private toggleScroll() {
    this.isScrolled = !this.isScrolled;
    if (this.onToggleScroll) {
      this.onToggleScroll(this.isScrolled, this.hiddenHeight + this.buttonBottomMargin);
    }
  }

  private onProductDetailsContainerResize(event: ResizeEvent) {
    const productDetailsContainerHeight = event.height;
    const productDetailsContainerYCoord = event.view?.getBoundsInApp().y ?? 0;
    const productDetailsContainerBottomPosition = productDetailsContainerYCoord + productDetailsContainerHeight;
    const productDetailsContainerVisibleHeight = productDetailsContainerBottomPosition <= 1080 ? productDetailsContainerHeight : 1080 - productDetailsContainerYCoord;

    this.buttonContainerYOffset = productDetailsContainerVisibleHeight - this.buttonBottomMargin - this.buttonHeight;
    this.hiddenHeight = productDetailsContainerHeight - productDetailsContainerVisibleHeight;
    this.canReceiveFocus = this.hiddenHeight > 0;
  }

}