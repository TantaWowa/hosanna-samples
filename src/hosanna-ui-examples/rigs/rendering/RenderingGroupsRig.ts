// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { RenderingGroupsRigViewStruct, RenderingGroupsRig } from '@hs-generated/hosanna-ui-examples/rigs/rendering/RenderingGroupsRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { RenderingGroupsRigState } from '@hs-generated/hosanna-ui-examples/rigs/rendering/RenderingGroupsRig-generated-struct';
export { RenderingGroupsRigViewStruct, RenderingGroupsRig };

import {
  SGHorizontalAlignment,
  SGVerticalAlignment,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { GridGroup } from '@hs-src/hosanna-ui/views/groups/GridGroup';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { BaseExampleScreenView } from '../BaseExampleScreen';

const FONT_REGULAR = 'pkg:/assets/fonts/Poppins-Regular.ttf,20';
const FONT_TITLE = 'pkg:/assets/fonts/Poppins-Medium.ttf,28';
const PANEL_WIDTH = 520;
const PANEL_HEIGHT = 390;

@view('RenderingGroupsRig')
export class RenderingGroupsRigView extends BaseExampleScreenView<RenderingGroupsRigState> {
  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Group([
        Rectangle({ width: 1920, height: 1080, color: '#07111FFF' }),
        Label({
          id: 'renderingGroupsTitle',
          text: 'HGroup, VGroup and GridGroup measurement + alignment',
          width: 1760,
          height: 52,
          color: '#FFFFFFFF',
          fontKey: 'pkg:/assets/fonts/Poppins-Medium.ttf,34',
        }).translation([80, 28]),
        this.panel('AUTO VGROUP · 180 × 200', 80, 110, this.autoVGroup()),
        this.panel('AUTO HGROUP · 360 × 90', 700, 110, this.autoHGroup()),
        this.panel('AUTO GRID · 340 × 156', 1320, 110, this.autoGrid()),
        this.panel('FIXED VGROUP · CENTER / BOTTOM', 80, 570, this.fixedVGroup()),
        this.panel('FIXED HGROUP · RIGHT / CENTER', 700, 570, this.fixedHGroup()),
        this.panel('FIXED GRID · CENTER / BOTTOM', 1320, 570, this.fixedGrid()),
      ]).id('renderingGroupsRoot'),
    ];
  }

  private panel(
    title: string,
    x: number,
    y: number,
    content: ViewStruct<ViewState>,
  ): ViewStruct<ViewState> {
    return Group([
      Rectangle({ width: PANEL_WIDTH, height: PANEL_HEIGHT, color: '#101C2CFF' }),
      Label({
        text: title,
        width: PANEL_WIDTH - 40,
        height: 40,
        color: '#CFE5FFFF',
        fontKey: FONT_TITLE,
      }).translation([20, 16]),
      Rectangle({ width: PANEL_WIDTH - 56, height: PANEL_HEIGHT - 94, color: '#263850FF' })
        .translation([28, 74]),
      content.translation([28, 74]),
    ]).translation([x, y]);
  }

  private autoVGroup(): ViewStruct<ViewState> {
    return VGroup([
      this.block('renderingAutoV0', 120, 40, '#FF5263FF', '120×40'),
      this.block('renderingAutoV1', 180, 60, '#49D6C8FF', '180×60'),
      this.block('renderingAutoV2', 90, 80, '#FFCB47FF', '90×80'),
    ])
      .id('renderingAutoVGroup')
      .itemSpacing(10);
  }

  private autoHGroup(): ViewStruct<ViewState> {
    return HGroup([
      this.block('renderingAutoH0', 100, 70, '#FF5263FF', '100'),
      this.block('renderingAutoH1', 150, 40, '#49D6C8FF', '150'),
      this.block('renderingAutoH2', 80, 90, '#FFCB47FF', '80'),
    ])
      .id('renderingAutoHGroup')
      .itemSpacing(15);
  }

  private autoGrid(): ViewStruct<ViewState> {
    return GridGroup(Array.from({ length: 6 }, (_, index) =>
      this.block(
        `renderingAutoGrid${index}`,
        100,
        70,
        index % 2 === 0 ? '#7C68EEFF' : '#3FB7E9FF',
        String(index + 1),
      )))
      .id('renderingAutoGridGroup')
      .columns(3)
      .itemSpacing([20, 16]);
  }

  private fixedVGroup(): ViewStruct<ViewState> {
    return VGroup([
      this.block('renderingFixedV0', 120, 40, '#FF5263FF', '120×40'),
      this.block('renderingFixedV1', 180, 60, '#49D6C8FF', '180×60'),
      this.block('renderingFixedV2', 90, 80, '#FFCB47FF', '90×80'),
    ])
      .id('renderingFixedVGroup')
      .width(320)
      .height(230)
      .itemSpacing(10)
      .horizAlignment(SGHorizontalAlignment.Center)
      .vertAlignment(SGVerticalAlignment.Bottom);
  }

  private fixedHGroup(): ViewStruct<ViewState> {
    return HGroup([
      this.block('renderingFixedH0', 100, 70, '#FF5263FF', '100'),
      this.block('renderingFixedH1', 150, 40, '#49D6C8FF', '150'),
      this.block('renderingFixedH2', 80, 90, '#FFCB47FF', '80'),
    ])
      .id('renderingFixedHGroup')
      .width(420)
      .height(200)
      .itemSpacing(15)
      .horizAlignment(SGHorizontalAlignment.Right)
      .vertAlignment(SGVerticalAlignment.Center);
  }

  private fixedGrid(): ViewStruct<ViewState> {
    return GridGroup(Array.from({ length: 6 }, (_, index) =>
      this.block(
        `renderingFixedGrid${index}`,
        100,
        70,
        index % 2 === 0 ? '#7C68EEFF' : '#3FB7E9FF',
        String(index + 1),
      )))
      .id('renderingFixedGridGroup')
      .columns(3)
      .width(420)
      .height(240)
      .itemSpacing([20, 16])
      .horizAlignment(SGHorizontalAlignment.Center)
      .vertAlignment(SGVerticalAlignment.Bottom);
  }

  private block(
    id: string,
    width: number,
    height: number,
    color: string,
    text: string,
  ): ViewStruct<ViewState> {
    return Group([
      Rectangle({ width, height, color }),
      Label({
        text,
        width,
        height,
        color: '#07111FFF',
        fontKey: FONT_REGULAR,
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
      }),
    ]).id(id).width(width).height(height);
  }
}
