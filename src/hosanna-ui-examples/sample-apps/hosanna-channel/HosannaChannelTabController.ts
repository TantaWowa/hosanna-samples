// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HosannaChannelTabControllerViewStruct, HosannaChannelTabController } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelTabController-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HosannaChannelTabControllerState } from '@hs-generated/hosanna-ui-examples/sample-apps/hosanna-channel/HosannaChannelTabController-generated-struct';
export { HosannaChannelTabControllerViewStruct, HosannaChannelTabController };
export type { HosannaChannelTabControllerState };
/**
 * Custom TabController for Hosanna Channel that extends TabControllerView and overrides layoutAt
 * so that when a translation animation is active, layout does not overwrite the animator's value.
 *
 * This allows the content slide animation (menu open/close) to run smoothly without layout snapping
 * the value back each frame.
 */
import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { TabControllerView } from '@hs-src/hosanna-ui/views/aggregate-views/TabController';

@view('HosannaChannelTabController')
export class HosannaChannelTabControllerView extends TabControllerView {

  /** When a translation animation is active, skip layout overwriting it so the animator owns the value. */
  override layoutAt(x: number, y: number, parentWidth: number, parentHeight: number): void {
    this.calculatedX = x;
    this.calculatedY = y;
    const renderer = this.renderer as { translation?: [number, number]; width?: number; height?: number } | undefined;
    if (renderer) {
      const animating = !!(this as unknown as { activeAnimation?: unknown }).activeAnimation;
      if (!animating && renderer.translation) {
        // Note: x and y already include state.translation offset (applied by parent layout).
        // Do NOT add state.translation again here or it will be double-applied.
        renderer.translation = [x, y];
        (this as unknown as { _rendereredTranslation: [number, number] })._rendereredTranslation = [x, y];
      } else if (animating && renderer.translation) {
        (this as unknown as { _rendereredTranslation: [number, number] })._rendereredTranslation = [
          renderer.translation[0],
          renderer.translation[1],
        ];
      }
      const width = this.calculatedWidth || this.width;
      if (width !== 0 && renderer.width !== undefined) {
        renderer.width = width;
      }
      const height = this.calculatedHeight || this.height;
      if (height !== 0 && renderer.height !== undefined) {
        renderer.height = height;
      }
    }
  }
}
