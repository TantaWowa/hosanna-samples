/* eslint-disable @hosanna-eslint/no-hosanna-generated-imports */
import {
  HosannaScreenSaverViewStruct,
  HosannaScreenSaver,
} from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/screensaver/HosannaScreenSaverView-generated-struct';

export { HosannaScreenSaverViewStruct, HosannaScreenSaver };

import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseExampleScreenView } from '../../../rigs/BaseExampleScreen';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';
import { ViewPhase } from '@hs-src/hosanna-ui/lib/renderer-api';
import type { ITickable } from '@hs-src/hosanna-bridge-core/TimerService';
import type { TimerService } from '@hs-src/hosanna-bridge-core/TimerService';
import type { IHosannaView } from '@hs-src/hosanna-ui/views/lib/view-api';
import type { ImageView } from '@hs-src/hosanna-ui/views/primitives/Image';

const ASSETS = 'pkg:/assets/images/sampleApps/screensaver/';
const BG_URI = `${ASSETS}bg-sky.png`;
const MG_URI = `${ASSETS}mg-city.png`;
const FG_BUILDING_WIDTH = 384;
const FG_STRIP_WIDTH = FG_BUILDING_WIDTH * 5;
const FG_BUILDING_URIS = [
  `${ASSETS}fg-building-1.png`,
  `${ASSETS}fg-building-2.png`,
  `${ASSETS}fg-building-3.png`,
  `${ASSETS}fg-building-4.png`,
  `${ASSETS}fg-building-5.png`,
];
const VEHICLE_URIS = [
  `${ASSETS}vehicle-1.png`,
  `${ASSETS}vehicle-2.png`,
  `${ASSETS}vehicle-3.png`,
  `${ASSETS}vehicle-4.png`,
];

const LAYER_WIDTH = 1920;
const LAYER_HEIGHT = 1080;
const VIEWPORT_WIDTH = 1920;
const BG_SPEED = 8;
const MG_SPEED = 25;
const FG_SPEED = 50;
const VEHICLE_MIN_SPEED = 30;
const VEHICLE_MAX_SPEED = 120;
const VEHICLE_Y_BASE = 920;
const VEHICLE_Y_VARIANCE = 40;
const MAX_VEHICLES = 5;
const SPAWN_DELAY_MIN = 2000;
const SPAWN_DELAY_MAX = 5000;

interface ActiveVehicle {
  view: ImageView;
  speed: number;
  direction: number;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface HosannaScreenSaverState extends ViewState {}

@view('HosannaScreenSaver')
export class HosannaScreenSaverView
  extends BaseExampleScreenView<HosannaScreenSaverState>
  implements ITickable
{
  @inject() private timerService!: TimerService;

  private bgOffset = 0;
  private mgOffset = 0;
  private fgOffset = 0;
  private vehicles: ActiveVehicle[] = [];
  private vehicleIdCounter = 0;
  private spawnTimerId: number = -1;

  compositeView = true;

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Group([
        Group([
          Image({
            id: 'bg-a',
            imageUri: BG_URI,
            width: LAYER_WIDTH,
            height: LAYER_HEIGHT,
          }).translation([0, 0]),
          Image({
            id: 'bg-b',
            imageUri: BG_URI,
            width: LAYER_WIDTH,
            height: LAYER_HEIGHT,
          }).translation([LAYER_WIDTH, 0]),
        ]).id('bgLayer'),
        Group([
          Image({
            id: 'mg-a',
            imageUri: MG_URI,
            width: LAYER_WIDTH,
            height: LAYER_HEIGHT,
          }).translation([0, 0]),
          Image({
            id: 'mg-b',
            imageUri: MG_URI,
            width: LAYER_WIDTH,
            height: LAYER_HEIGHT,
          }).translation([LAYER_WIDTH, 0]),
        ]).id('mgLayer'),
        Group([
          Group([
            Image({
              id: 'fg-1',
              imageUri: FG_BUILDING_URIS[0],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([0, 0]),
            Image({
              id: 'fg-2',
              imageUri: FG_BUILDING_URIS[1],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([FG_BUILDING_WIDTH, 0]),
            Image({
              id: 'fg-3',
              imageUri: FG_BUILDING_URIS[2],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([FG_BUILDING_WIDTH * 2, 0]),
            Image({
              id: 'fg-4',
              imageUri: FG_BUILDING_URIS[3],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([FG_BUILDING_WIDTH * 3, 0]),
            Image({
              id: 'fg-5',
              imageUri: FG_BUILDING_URIS[4],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([FG_BUILDING_WIDTH * 4, 0]),
          ]).id('fgStripA'),
          Group([
            Image({
              id: 'fg-6',
              imageUri: FG_BUILDING_URIS[0],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([0, 0]),
            Image({
              id: 'fg-7',
              imageUri: FG_BUILDING_URIS[1],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([FG_BUILDING_WIDTH, 0]),
            Image({
              id: 'fg-8',
              imageUri: FG_BUILDING_URIS[2],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([FG_BUILDING_WIDTH * 2, 0]),
            Image({
              id: 'fg-9',
              imageUri: FG_BUILDING_URIS[3],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([FG_BUILDING_WIDTH * 3, 0]),
            Image({
              id: 'fg-10',
              imageUri: FG_BUILDING_URIS[4],
              width: FG_BUILDING_WIDTH,
              height: LAYER_HEIGHT,
            }).translation([FG_BUILDING_WIDTH * 4, 0]),
          ]).id('fgStripB'),
        ]).id('fgLayer'),
        Group([]).id('vehicleContainer'),
      ])
        .id('parallaxRoot')
        .width(VIEWPORT_WIDTH)
        .height(LAYER_HEIGHT),
    ];
  }

  protected override onViewPhaseChange(phase: ViewPhase): void {
    super.onViewPhaseChange(phase);
    if (phase === ViewPhase.Mounted) {
      this.timerService.registerTickable(this, this.id);
      this.scheduleNextSpawn();
    } else if (phase === ViewPhase.Unmounted) {
      this.timerService.unregisterTickable(this, this.id);
      if (this.spawnTimerId >= 0) {
        AppUtils.clearInterval(this.spawnTimerId);
        this.spawnTimerId = -1;
      }
    }
  }

  _tick(delta: number): void {
    const dt = Math.min(delta, 50) / 1000;

    this.bgOffset -= BG_SPEED * dt;
    this.mgOffset -= MG_SPEED * dt;
    this.fgOffset -= FG_SPEED * dt;

    if (this.bgOffset <= -LAYER_WIDTH) this.bgOffset += LAYER_WIDTH;
    if (this.mgOffset <= -LAYER_WIDTH) this.mgOffset += LAYER_WIDTH;
    if (this.fgOffset <= -FG_STRIP_WIDTH) this.fgOffset += FG_STRIP_WIDTH;

    this.updateLayerPosition('bg-a', 'bg-b', this.bgOffset);
    this.updateLayerPosition('mg-a', 'mg-b', this.mgOffset);
    this.updateLayerPosition('fgStripA', 'fgStripB', this.fgOffset, FG_STRIP_WIDTH);

    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      const t = v.view.renderer?.translation ?? v.view.translation ?? [0, 0];
      const newX = t[0] + v.speed * v.direction * dt;
      if (v.view.renderer) {
        v.view.renderer.translation = [newX, t[1]];
      }
      if (newX < -300 || newX > VIEWPORT_WIDTH + 300) {
        this.removeVehicle(i);
      }
    }
  }

  private updateLayerPosition(
    idA: string,
    idB: string,
    offset: number,
    stripWidth: number = LAYER_WIDTH
  ): void {
    const viewA = this.getSubView(idA, true);
    const viewB = this.getSubView(idB, true);
    if (viewA?.renderer) {
      viewA.renderer.translation = [offset, 0];
    }
    if (viewB?.renderer) {
      viewB.renderer.translation = [offset + stripWidth, 0];
    }
  }

  private scheduleNextSpawn(): void {
    const delay =
      SPAWN_DELAY_MIN + Math.random() * (SPAWN_DELAY_MAX - SPAWN_DELAY_MIN);
    this.spawnTimerId = AppUtils.setTimer(() => {
      this.spawnVehicle();
      this.scheduleNextSpawn();
    }, delay, false);
  }

  private spawnVehicle(): void {
    if (this.vehicles.length >= MAX_VEHICLES) return;

    const container = this.getSubView('vehicleContainer', true);
    if (!container) return;

    const direction = Math.random() < 0.5 ? 1 : -1;
    const speed =
      VEHICLE_MIN_SPEED +
      Math.random() * (VEHICLE_MAX_SPEED - VEHICLE_MIN_SPEED);
    const uri =
      VEHICLE_URIS[Math.floor(Math.random() * VEHICLE_URIS.length)];
    const y =
      VEHICLE_Y_BASE + (Math.random() - 0.5) * 2 * VEHICLE_Y_VARIANCE;
    const x = direction > 0 ? -250 : VIEWPORT_WIDTH + 250;

    this.vehicleIdCounter++;
    const vehicleId = `vehicle-${this.vehicleIdCounter}`;

    const vehicleStruct = Image({
      id: vehicleId,
      imageUri: uri,
      width: 200,
      height: 80,
    })
      .translation([x, y])
      .scale(direction < 0 ? [-1, 1] : [1, 1]);

    const vehicleView = this.buildView(
      vehicleStruct,
      container as IHosannaView<ViewState>
    ) as unknown as ImageView;

    if (vehicleView.renderer && direction < 0) {
      vehicleView.renderer.scale = [-1, 1];
    }

    this.vehicles.push({ view: vehicleView, speed, direction });
  }

  private removeVehicle(index: number): void {
    const v = this.vehicles[index];
    const container = this.getSubView('vehicleContainer', true);
    if (container) {
      container.removeChild(v.view as unknown as IHosannaView<ViewState>);
    }
    this.vehicles.splice(index, 1);
  }
}
