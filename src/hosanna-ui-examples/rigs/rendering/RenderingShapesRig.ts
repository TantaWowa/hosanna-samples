// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { RenderingShapesRigViewStruct, RenderingShapesRig } from '@hs-generated/hosanna-ui-examples/rigs/rendering/RenderingShapesRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { RenderingShapesRigState } from '@hs-generated/hosanna-ui-examples/rigs/rendering/RenderingShapesRig-generated-struct';
export { RenderingShapesRigViewStruct, RenderingShapesRig };

import {
  SGHorizontalAlignment,
  SGVerticalAlignment,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { Shape } from '@hs-src/hosanna-ui/views/primitives/Shape';
import { BaseExampleScreenView } from '../BaseExampleScreen';

interface ShapeSample {
  id: string;
  label: string;
  shapeStyleKey: string;
  width: number;
  height: number;
}

const SAMPLES: ShapeSample[] = [
  {
    id: 'renderingShapeRuntime',
    label: 'RUNTIME DELIVERY',
    shapeStyleKey: 'shapeDeliveryRuntime',
    width: 420,
    height: 220,
  },
  {
    id: 'renderingShapeEmbedded',
    label: 'EMBEDDED DELIVERY',
    shapeStyleKey: 'shapeDeliveryEmbedded',
    width: 420,
    height: 220,
  },
  {
    id: 'renderingShapeBundled',
    label: 'BUNDLED DELIVERY',
    shapeStyleKey: 'shapeDeliveryBundled',
    width: 420,
    height: 220,
  },
  {
    id: 'renderingShapePill',
    label: 'PILL RADIUS + STROKE',
    shapeStyleKey: 'chipSelected',
    width: 360,
    height: 120,
  },
  {
    id: 'renderingShapeAsymmetric',
    label: 'ASYMMETRIC RADII',
    shapeStyleKey: 'asymmetricBadge',
    width: 360,
    height: 120,
  },
  {
    id: 'renderingShapeShadow',
    label: 'MULTI-SHADOW + INSET',
    shapeStyleKey: 'glassCard',
    width: 420,
    height: 220,
  },
];

@view('RenderingShapesRig')
export class RenderingShapesRigView extends BaseExampleScreenView<RenderingShapesRigState> {
  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Group([
        Rectangle({ width: 1920, height: 1080, color: '#07111FFF' }),
        Label({
          id: 'renderingShapesTitle',
          text: 'Shape fill, stroke, radius, shadow and delivery contracts',
          width: 1760,
          height: 52,
          color: '#FFFFFFFF',
          fontKey: 'pkg:/assets/fonts/Poppins-Medium.ttf,34',
        }).translation([80, 28]),
        ...SAMPLES.map((sample, index) => this.samplePanel(
          sample,
          80 + (index % 3) * 620,
          index < 3 ? 120 : 570,
        )),
      ]).id('renderingShapesRoot'),
    ];
  }

  private samplePanel(sample: ShapeSample, x: number, y: number): ViewStruct<ViewState> {
    const contentX = Math.floor((520 - sample.width) / 2);
    const contentY = 82 + Math.floor((260 - sample.height) / 2);
    return Group([
      Rectangle({ width: 520, height: 390, color: '#101C2CFF' }),
      Label({
        text: sample.label,
        width: 480,
        height: 42,
        color: '#CFE5FFFF',
        fontKey: 'pkg:/assets/fonts/Poppins-Medium.ttf,24',
        horizontalAlignment: SGHorizontalAlignment.Center,
      }).translation([20, 18]),
      Shape({
        id: sample.id,
        width: sample.width,
        height: sample.height,
        shapeStyleKey: sample.shapeStyleKey,
      }).translation([contentX, contentY]),
      Label({
        id: `${sample.id}StyleLabel`,
        text: sample.shapeStyleKey,
        width: 480,
        height: 40,
        color: '#A9B8C8FF',
        fontKey: 'pkg:/assets/fonts/Poppins-Regular.ttf,18',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
      }).translation([20, 342]),
    ]).translation([x, y]);
  }
}
