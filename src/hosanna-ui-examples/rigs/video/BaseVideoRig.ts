// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { BaseVideoRigViewStruct, BaseVideoRig } from '@hs-generated/hosanna-ui-examples/rigs/video/BaseVideoRig-generated-struct';

export { BaseVideoRigViewStruct, BaseVideoRig };



import { ISGNContentNode, ISGNGroup, ISGNVideo, VideoControl } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { ViewState } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';


// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface VideoRigState extends ViewState { }

@view('BaseVideoRig')
export class BaseVideoRigView extends BaseExampleScreenView<VideoRigState> {

  protected videoComponent: ISGNVideo | undefined;
  protected videoContent: ISGNContentNode | undefined;

  protected createRenderer(): ISGNGroup {
    const group = CreateObject<ISGNGroup>('roSGNode', 'Group');
    return group;
  }




  override onInputEvent(keyEvent: HsInputEvent): void {
    super.onInputEvent(keyEvent);
    if (this.videoComponent !== undefined && keyEvent.key === Key.Back) {
      this.videoComponent.control = VideoControl.Stop;
      this.videoComponent = undefined;
      this.videoContent = undefined;
    }
  }

  /**
   * Pooled rigs retain `videoComponent` / `videoContent` across presentations
   * unless explicitly cleared. Mirror the Back-key cleanup so any release path
   * (NavController pop/reset, aggregate transition, direct instancePool.release)
   * leaves the rig in a fresh state for the next pop from the pool.
   *
   * This ensures the next presentation starts from a clean state.
   */
  override onWillReuse(): void {
    if (this.videoComponent !== undefined) {
      this.videoComponent.control = VideoControl.Stop;
      this.videoComponent = undefined;
    }
    this.videoContent = undefined;
    super.onWillReuse();
  }

}
