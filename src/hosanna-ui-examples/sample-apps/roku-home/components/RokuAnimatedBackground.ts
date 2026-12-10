// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { RokuAnimatedBackgroundViewStruct, RokuAnimatedBackground } from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/components/RokuAnimatedBackground-generated-struct';

export { RokuAnimatedBackgroundViewStruct, RokuAnimatedBackground };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { IHosannaView, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { SGHorizontalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';

export interface RokuAnimatedBackgroundState extends ViewState {
  clockText?: string;
}

@view('RokuAnimatedBackground')
export class RokuAnimatedBackgroundView extends BaseView<RokuAnimatedBackgroundState, ISGNGroup> {
  compositeView = true;
  canReceiveFocus = false;

  @state clockText = '';

  private clockTimer: ReturnType<typeof setInterval> | undefined;

  protected override createRenderer(): ISGNGroup {
    return this.reserveRenderer('Group') as ISGNGroup;
  }

  override onMount(parent: IHosannaView<ViewState> | BaseApp, childIndex?: number): void {
    super.onMount(parent, childIndex);
    this.updateClock();
    this.clockTimer = setInterval(() => this.updateClock(), 60000);
    this.startSpriteAnimation();
  }

  override onUnmount(): void {
    if (this.clockTimer !== undefined) {
      clearInterval(this.clockTimer);
      this.clockTimer = undefined;
    }
    super.onUnmount();
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Rectangle({
        id: 'bgGradientTop',
        color: '#2D1B69',
        width: 1920,
        height: 400,
      }),

      Rectangle({
        id: 'bgGradientMiddle',
        color: '#4A2B8A',
        width: 1920,
        height: 300,
      }).translation([0, 300]),

      Rectangle({
        id: 'bgGradientBottom',
        color: '#6B3FA0',
        width: 1920,
        height: 380,
      }).translation([0, 600]),

      Rectangle({
        id: 'cityscapeSilhouette',
        color: '#1A0E3A',
        width: 1920,
        height: 120,
      }).translation([0, 500]),

      Rectangle({
        id: 'cityscapeBuildings',
        color: '#251457',
        width: 600,
        height: 80,
      }).translation([200, 460]),

      Rectangle({
        id: 'cityscapeBridge',
        color: '#1A0E3A',
        width: 400,
        height: 40,
      }).translation([800, 520]),

      Rectangle({
        id: 'cityscapeTower',
        color: '#251457',
        width: 80,
        height: 140,
      }).translation([1400, 400]),

      Rectangle({
        id: 'animatedSprite',
        color: '#FFFFFF22',
        width: 30,
        height: 10,
      }).translation([-40, 470]),

      Label({
        id: 'brandingLabel',
        text: 'Hosanna',
        color: '#FFFFFF',
        fontKey: '~theme.fonts.heading-32',
        width: 300,
        height: 50,
      }).translation([60, 25]),

      Label({
        id: 'clockLabel',
        text: this.clockText,
        color: '#FFFFFF',
        fontKey: '~theme.fonts.text-regular-24',
        width: 200,
        height: 40,
        horizontalAlignment: SGHorizontalAlignment.Right,
      }).translation([1660, 30]),
    ];
  }

  private updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    if (hours === 0) {
      hours = 12;
    }
    const minuteStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
    this.clockText = `${hours}:${minuteStr} ${ampm}`;
  }

  private startSpriteAnimation() {
    setTimeout(() => {
      this.animateViews(
        { animatedSprite: { translation: [1960, 470] } },
        30000,
        () => {
          const sprite = this.getSubView('animatedSprite', true);
          if (sprite) {
            sprite.setState({ translation: [-40, 470] });
          }
          this.startSpriteAnimation();
        }
      );
    }, 1000);
  }
}
