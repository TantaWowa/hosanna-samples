import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import {
  IViewFragment,
  ViewFragmentCallbackHandler,
} from '@hs-src/hosanna-ui/views/lib/AppConfig';

export const LUMEN_MASKED_WORLD_RESET_CALLBACK =
  'lumenResetMaskedWorldCell';

const RESTING_VEIL_OPACITY = 0.22;

/**
 * DynamicCell fragments are pooled. Put every scroll-owned field back into a
 * neutral state when new data arrives or the fragment is released.
 */
export const resetLumenMaskedWorldCell: ViewFragmentCallbackHandler = (
  _host,
  fragment: IViewFragment
): void => {
  const parallaxLayer = fragment.viewsById.parallaxLayer as
    | ISGNGroup
    | undefined;
  if (parallaxLayer) {
    parallaxLayer.translation = [0, 0];
  }

  const veil = fragment.viewsById.parallaxVeil as ISGNGroup | undefined;
  if (veil) {
    veil.opacity = RESTING_VEIL_OPACITY;
  }
};
