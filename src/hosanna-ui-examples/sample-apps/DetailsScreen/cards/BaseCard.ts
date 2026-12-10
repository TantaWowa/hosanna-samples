// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { BaseCardViewStruct, BaseCard } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/cards/BaseCard-generated-struct';

export { BaseCardViewStruct, BaseCard };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Mask } from '@hs-src/hosanna-ui/views/groups/Mask';

export interface BaseCardState extends ViewState {
  backgroundUri?: string;
  title?: string;
  titleTranslation?: [number, number];
  titleStyleKey?: string;
  showTitle?: boolean;
  showIsPremiere?: boolean;
  showIsTop10?: boolean;
  top10Size?: [number, number];
  premierSize?: [number, number];
  maskUri?: string;
}

@view('BaseCard')
export class BaseCardView extends BaseView<BaseCardState> {
  @state backgroundUri = '';
  @state title = '';
  @state titleTranslation = [0, 0];
  @state titleStyleKey = '';
  @state showTitle = false;
  @state showIsPremiere = false;
  @state showIsTop10 = false;
  @state top10Size = [0, 0];
  @state premierSize = [0, 0];
  @state maskUri = '';

  compositeView = false;

  private backgroundPlaceholder = this.appConfig.get<string>('cells.backgroundPlaceholderUri');

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      this.getBaseBackground(this.width, this.height),

      Label({
        text: this.title,
        width: this.width,
        translation: this.titleTranslation,
        styleKey: this.titleStyleKey,
      })
        .hidden(!this.showTitle),
    ];
  }

  protected getBaseBackground(width: number, height: number): ViewStruct<ViewState> {
    return Mask([
      Image({
        imageUri: this.backgroundUri || this.backgroundPlaceholder,
        width,
        height,
        failedBitmapOpacity: 1,
        loadingBitmapOpacity: 0.5,
        failedBitmapUri: this.backgroundPlaceholder,
        loadingBitmapUri: this.backgroundPlaceholder,
      }),

      // TODO: remove this after implementing focus indicator
      Image({
        imageUri: 'pkg:/assets/images/sampleApps/detailsScreen/border_3_rad_12_all@res.9.png',
        color: this.isFocused ? '#ffffff' : '#ffffff00',
        width: this.width,
        height: this.height,
      }),
    ])
      .maskUri(this.maskUri)
      .maskSize([width, height]);
  }
}