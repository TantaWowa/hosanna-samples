// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { SearchResultCardViewStruct, SearchResultCard } from '@hs-generated/hosanna-ui-examples/sample-apps/search/SearchResultCard-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { SearchResultCardState } from '@hs-generated/hosanna-ui-examples/sample-apps/search/SearchResultCard-generated-struct';
export { SearchResultCardViewStruct, SearchResultCard };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';

@view('SearchResultCard')
export class SearchResultCardView extends BaseView<SearchResultCardState> {
  @state title = '';
  @state titleColor = '';
  @state titleFontKey = '';
  @state subTitle = '';
  @state subTitleColor = '';
  @state subTitleFontKey = '';
  @state description = '';
  @state descriptionColor = '';
  @state descriptionFontKey = '';
  @state moreDetails = '';
  @state moreDetailsColor = '';
  @state moreDetailsFontKey = '';
  @state imageUri = '';
  @state imageWidth = 0;
  @state textBlockYOffset = 0;
  @state isIndicatorShown = false;

  compositeView = false;

  private imageTextGap = 39;

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Image({
        imageUri: this.imageUri,
        width: this.imageWidth,
        height: this.height,
      }),
      Image({
        imageUri: 'pkg:/assets/images/controls/collection-view/focusrect.9.png',
        color: this.isIndicatorShown ? '#ffffff' : '#ffffff00',
        width: this.imageWidth,
        height: this.height,
      }),

      VGroup([
        Label({
          text: this.title,
          color: this.titleColor,
          fontKey: this.titleFontKey,
          width: this.width - this.imageWidth - this.imageTextGap,
          wrap: true,
          maxLines: 2,
        }),

        Spacer({ height: 3 }),

        Label({
          text: this.subTitle,
          color: this.subTitleColor,
          fontKey: this.subTitleFontKey,
          width: this.width - this.imageWidth - this.imageTextGap,
          wrap: true,
          maxLines: 2,
        }),

        Spacer({ height: 15 }),

        Label({
          text: this.description,
          color: this.descriptionColor,
          fontKey: this.descriptionFontKey,
          width: this.width - this.imageWidth - this.imageTextGap,
          wrap: true,
          maxLines: 2,
        }),

        Spacer({ height: 24 }),

        HGroup([

          Label({
            text: 'More Info',
            color: this.moreDetailsColor,
            fontKey: this.moreDetailsFontKey,
          })
        ])
          .height(33)
          .itemSpacing(12)
          .vertAlignment(SGVerticalAlignment.Center)
      ])
        .translation([this.imageWidth + this.imageTextGap, this.textBlockYOffset])
    ];
  }

  onFocus(): void {
    super.onFocus();
    this.isIndicatorShown = true;
  }

  onBlur(): void {
    super.onBlur();
    this.isIndicatorShown = false;
  }
}