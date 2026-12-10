// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ProgramTagViewStruct, ProgramTag } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/ProgramTag-generated-struct';

export { ProgramTagViewStruct, ProgramTag };


import { layoutState, state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { MeasurementUtils } from '@hs-src/hosanna-ui/lib/MeasurementUtils';
import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { SGHorizontalAlignment, SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';

export interface ProgramTagState extends ViewState {
  text?: string;
  imageBackgroundUri?: string;
  labelFontKey?: string;
  color?: string;
  isBackgroundVisible?: boolean;
  padding?: { top: number; right: number; bottom: number; left: number };
}

@view('ProgramTag')
export class ProgramTagView extends BaseView<ProgramTagState> {
  @state text = '';
  @state color = '#ffffff';
  @state imageBackgroundUri = 'pkg:/assets/images/sampleApps/detailsScreen/border_3_rad_12_all@res.9.png';
  @state isBackgroundVisible = true;
  @state labelFontKey = 'Medium,30';
  @layoutState visibleBackgroundPadding = { top: 0, right: 8, bottom: 0, left: 8 };
  @layoutState unvisibleBackgroundPadding = { top: 0, right: 15, bottom: 0, left: 0 };
  @layoutState height = 30;
  @inject() private measurementUtils!: MeasurementUtils;
  canReceiveFocus = false;

  protected override getViews(): ViewStruct<ViewState>[] {
    const w = this.calculatedWidth;
    const h = this.calculatedHeight;
    return [
      Group([
        Image({
          imageUri: this.imageBackgroundUri,
          color: this.color,
          width: w,
          height: h,
        })
          .hidden(!this.isBackgroundVisible),

        Label({
          id: 'label',
          // text: this.translate(this.text),
          text: this.translate('home.settings.title'),
          color: this.color,
          width: w,
          height: h,
          horizontalAlignment: this.isBackgroundVisible ? SGHorizontalAlignment.Center : SGHorizontalAlignment.Left,
          verticalAlignment: SGVerticalAlignment.Center,
          fontKey: this.labelFontKey,
        })
      ])
    ];
  }

  override measure() {
    let w = this.width;
    let h = this.height;
    if (w === 0 || h === 0) {
      let textSize = { width: 0, height: 0 };
      const translatedText = this.translate(this.text)
      if (translatedText) {
        textSize = this.measurementUtils.getTextSize({
          text: translatedText,
          fontKey: this.labelFontKey,
          fontStyleKey: '',
          wrap: false,
          maxLines: 1,
          numLines: 1,
          lineSpacing: 0, //FIXME
          size: [this.width, this.height],
          monospacedDigits: false
        });
      }
      const padding = this.isBackgroundVisible ? this.visibleBackgroundPadding : this.unvisibleBackgroundPadding;
      if (w === 0) {
        const paddingLeft = padding.left ?? 0;
        const paddingRight = padding.right ?? 0;
        w = paddingLeft + textSize.width + paddingRight;
      }

      if (h === 0) {
        h = textSize.height + (padding.top ?? 0) + (padding.bottom ?? 0);
      }
    }
    this.calculatedWidth = w;
    this.calculatedHeight = h;
  }
}