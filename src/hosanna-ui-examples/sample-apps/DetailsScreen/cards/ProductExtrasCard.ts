// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ProductExtrasCardViewStruct, ProductExtrasCard } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/cards/ProductExtrasCard-generated-struct';

export { ProductExtrasCardViewStruct, ProductExtrasCard };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Mask } from '@hs-src/hosanna-ui/views/groups/Mask';

export interface ProductExtrasCardState extends ViewState {
  title?: string;
  titleColor?: string;
  titleFontKey?: string;
  imageHeight?: number;
  backgroundUri?: string;
  isTop10?: boolean;
  isPremiere?: boolean;
  maskUri?: string;
}

@view('ProductExtrasCard')
export class ProductExtrasCardView extends BaseView<ProductExtrasCardState> {
  @state title = '';
  @state titleColor = '';
  @state titleFontKey = '';
  @state imageHeight = 0;
  @state backgroundUri = '';
  @state isTop10 = false;
  @state isPremiere = false;
  @state maskUri = '';

  compositeView = false;

  private backgroundPlaceholder = this.appConfig.get<string>('cells.backgroundPlaceholderUri');

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Mask([
        Image({
          imageUri: this.backgroundUri || this.backgroundPlaceholder,
          width: this.width,
          height: this.imageHeight,
          failedBitmapOpacity: 1,
          loadingBitmapOpacity: 0.5,
          failedBitmapUri: this.backgroundPlaceholder,
          loadingBitmapUri: this.backgroundPlaceholder,
        })
      ])
        .maskUri(this.maskUri)
        .maskSize([this.width, this.imageHeight]),
      //TODO - remove this when the focus indicator is added
      Image({
        imageUri: 'pkg:/assets/images/sampleApps/detailsScreen/border_3_rad_12_all@res.9.png',
        color: this.isFocused ? '#ffffff' : '#ffffff00',
        width: this.width,
        height: this.imageHeight,
      }),

      Label({
        text: this.title,
        color: this.titleColor,
        fontKey: this.titleFontKey,
        width: this.width,
        height: 30,
        translation: [0, this.height - 30],
        verticalAlignment: SGVerticalAlignment.Center,
      }),
    ];
  }
}