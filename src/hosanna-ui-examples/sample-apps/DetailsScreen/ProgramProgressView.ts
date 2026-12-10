import { SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { IProgressReportingItem } from '@hs-src/hosanna-ui/hosanna-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ProgramProgressViewViewStruct, ProgramProgressView } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/ProgramProgressView-generated-struct';

export { ProgramProgressViewViewStruct, ProgramProgressView };


export interface ProgramProgressViewState extends ViewState {
  progressInfo: IProgressReportingItem;
  showText?: boolean;
  text?: string;
  textStyleKey?: string;
  barWidth?: number;
}

@view('ProgramProgressView')
export class ProgramProgressViewView extends BaseView<ProgramProgressViewState> {
  @state barHeight = 6;
  @state progressBarColor = '#D91423';
  @state barWidth = 300;
  @state bottomBarColor = '#2F373F';
  @state showText = false;
  @state text = '';
  @state textStyleKey = 'controls.Label.programProgressDescription';
  @state progressInfo: IProgressReportingItem = { position: 0, duration: 1 };

  private barTextGap = 24;

  compositeView = false;

  protected override getViews(): ViewStruct<ViewState>[] {

    const percentViewed = Math.min((this.progressInfo.position ?? 0) / (this.progressInfo.duration ?? 1), 1);
    return [
      HGroup([
        Group([
          Rectangle({
            id: 'bottomBar',
            width: this.barWidth,
            color: this.bottomBarColor,
            height: this.barHeight,
          }),

          Rectangle({
            id: 'progressBar',
            width: this.barWidth * percentViewed,
            color: this.progressBarColor,
            height: this.barHeight,
          })
        ]),

        Label({
          id: 'description',
          text: this.text,
          height: this.height,
          verticalAlignment: SGVerticalAlignment.Center,
          styleKey: this.textStyleKey,
        })
          .hidden(!this.showText)
      ])
        .height(this.barHeight)
        .itemSpacing(this.barTextGap)
        .vertAlignment(SGVerticalAlignment.Center)
    ];
  }
}