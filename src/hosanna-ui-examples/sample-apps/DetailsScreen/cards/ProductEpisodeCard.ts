// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ProductEpisodeCardViewStruct, ProductEpisodeCard } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/cards/ProductEpisodeCard-generated-struct';

export { ProductEpisodeCardViewStruct, ProductEpisodeCard };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Mask } from '@hs-src/hosanna-ui/views/groups/Mask';

export interface ProductEpisodeCardState extends ViewState {
  title?: string;
  titleColor?: string;
  titleFontKey?: string;
  subTitle?: string;
  subTitleStyleKey?: string;
  description?: string;
  descriptionColor?: string;
  descriptionFontKey?: string;
  backgroundUri?: string;
  imageWidth?: string;
  tags?: string[];
  maskUri?: string;
}

@view('ProductEpisodeCard')
export class ProductEpisodeCardView extends BaseView<ProductEpisodeCardState> {
  @state title = '';
  @state titleColor = '';
  @state titleFontKey = '';
  @state subTitle = '';
  @state subTitleStyleKey = '';
  @state description = '';
  @state descriptionColor = '';
  @state descriptionFontKey = '';
  @state backgroundUri = '';
  @state imageWidth = 0;
  @state maskUri = '';

  compositeView = false;

  private imageTextGap = 39;
  private backgroundPlaceholder = this.appConfig.get<string>('cells.backgroundPlaceholderUri');

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Mask([
        Image({
          imageUri: this.backgroundUri || this.backgroundPlaceholder,
          width: this.imageWidth,
          height: this.height,
          failedBitmapOpacity: 1,
          loadingBitmapOpacity: 0.5,
          failedBitmapUri: this.backgroundPlaceholder,
          loadingBitmapUri: this.backgroundPlaceholder,
        })
      ])
        .maskUri(this.maskUri)
        .maskSize([this.imageWidth, this.height]),
      //TODO - remove this when the focus indicator is added
      Image({
        imageUri: 'pkg:/assets/images/sampleApps/detailsScreen/border_3_rad_12_all@res.9.png',
        color: this.isFocused ? '#ffffff' : '#ffffff00',
        width: this.imageWidth,
        height: this.height,
      }),

      VGroup([
        Label({
          text: this.subTitle,
          styleKey: this.subTitleStyleKey,
          height: 24,
          verticalAlignment: SGVerticalAlignment.Center,
        }),

        Spacer({ height: 15 }),

        Label({
          text: this.title,
          color: this.titleColor,
          fontKey: this.titleFontKey,
          width: this.width - this.imageWidth - this.imageTextGap,
          height: 33,
          verticalAlignment: SGVerticalAlignment.Center,
        }),

        Spacer({ height: 12 }),

        Label({
          text: this.description,
          color: this.descriptionColor,
          fontKey: this.descriptionFontKey,
          width: this.width - this.imageWidth - this.imageTextGap,
          wrap: true,
          maxLines: 2,
        }),
      ])
        .translation([this.imageWidth + this.imageTextGap, 0])
    ];
  }
}