// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { CollectionViewFragmentConstraintsJsRigViewStruct, CollectionViewFragmentConstraintsJsRig } from '@hs-generated/hosanna-ui-examples/rigs/collection-view/CollectionViewFragmentConstraintsJsRig-generated-struct';
export { CollectionViewFragmentConstraintsJsRigViewStruct, CollectionViewFragmentConstraintsJsRig };

import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { CollectionViewDeviceFragmentConstraintsEfficientRigView } from './CollectionViewDeviceFragmentConstraintsEfficientRig';

/** Fragment constraints rendered through the framework scrolling engine. */
@view('CollectionViewFragmentConstraintsJsRig')
export class CollectionViewFragmentConstraintsJsRigView extends CollectionViewDeviceFragmentConstraintsEfficientRigView {
  protected override getRigTitle(): string {
    return 'Fragment Constraints — JS scroll';
  }
}
