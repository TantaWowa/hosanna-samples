// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelTopBarViewStruct, HosannaChannelTopBar } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelTopBar-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelTopBarState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelTopBar-generated-struct';

export { HosannaChannelTopBarViewStruct, HosannaChannelTopBar };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { HsDate, HsDateLocale } from '@hs-src/hosanna-bridge-core/hs-date';
import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';
import { SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { ViewPhase } from '@hs-src/hosanna-ui/lib/renderer-api';

function formatTimeString(): string {
  const d = new HsDate();
  return d.toLocaleTimeString(HsDateLocale.enUS, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

@view('HosannaChannelTopBar')
export class HosannaChannelTopBarView extends BaseExampleScreenView<HosannaChannelTopBarState> {
  @state title = 'HosannaChannel';
  @state categoryTitle = '';
  @state time = formatTimeString();

  private timeUpdateTimerId: number = -1;
  private appTitleFontKey = this.appConfig.get<string>('theme.fonts.roboto-bold-54');
  private sectionFontKey = this.appConfig.get<string>('theme.fonts.roboto-regular-32');

  protected override onViewPhaseChange(phase: ViewPhase): void {
    super.onViewPhaseChange(phase);
    if (phase === ViewPhase.Mounted) {
      this.time = formatTimeString();
      this.timeUpdateTimerId = AppUtils.setTimer(this.updateTime, 60000, true);
    } else if (phase === ViewPhase.Unmounted && this.timeUpdateTimerId >= 0) {
      AppUtils.clearInterval(this.timeUpdateTimerId);
      this.timeUpdateTimerId = -1;
    }
  }

  private updateTime = (): void => {
    this.time = formatTimeString();
  };

  protected override getViews(): ViewStruct<ViewState>[] {
    const parts: ViewStruct<ViewState>[] = [
      Label({
        id: 'appTitleLabel',
        text: this.title,
        fontKey: this.appTitleFontKey ?? '',
        color: '#FFFFFF',
        width: 450,
        height: 80,
        verticalAlignment: SGVerticalAlignment.Center,
      }),
    ];
    if (this.categoryTitle !== '') {
      parts.push(
        Label({
          id: 'separatorLabel',
          text: '·',
          fontKey: this.sectionFontKey ?? '',
          color: '#FFFFFF',
          width: 20,
          height: 80,
          verticalAlignment: SGVerticalAlignment.Center,
        }),
        Label({
          id: 'categoryLabel',
          text: this.categoryTitle,
          fontKey: this.sectionFontKey ?? '',
          color: '#FFFFFF',
          width: 400,
          height: 80,
          verticalAlignment: SGVerticalAlignment.Center,
        })
      );
    }
    return [
      Group([
        // RokuChannel (Roboto Bold 700) · Categories (Roboto Regular 300) - vertically centered in 150px bar
        HGroup(parts)
          .itemSpacing(0)
          .vertAlignment(SGVerticalAlignment.Center)
          .height(80)
          .translation([80, 35]),

        // Time - vertically centered with left section
        Label({
          id: 'timeLabel',
          text: this.time,
          fontKey: this.sectionFontKey ?? '',
          color: '#D1C4E9', // slightly faded purpleish white
          width: 200,
          height: 80,
          verticalAlignment: SGVerticalAlignment.Center,
        })
          .horizontalAlignment('right')
          .translation([1640, 35]),
      ]).id('topBarGroup')
        .width(1920)
        .height(150),
    ];
  }
}
