// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenTextToSpeechShowcaseRigViewStruct, LumenTextToSpeechShowcaseRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenTextToSpeechShowcaseRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenTextToSpeechShowcaseRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenTextToSpeechShowcaseRig-generated-struct';

export { LumenTextToSpeechShowcaseRigViewStruct, LumenTextToSpeechShowcaseRig };

import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { ITextToSpeechManager } from '@hs-src/hosanna-ui/hosanna-api';
import { NavController } from '@hs-src/hosanna-ui/views/aggregate-views/NavController';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseLumenScreenView } from './BaseLumenScreen';
import { LumenTextToSpeechBrowsePage } from './LumenTextToSpeechBrowsePage';

@view('LumenTextToSpeechShowcaseRig')
export class LumenTextToSpeechShowcaseRigView extends BaseLumenScreenView<LumenTextToSpeechShowcaseRigState> {
  @inject() private textToSpeechManager!: ITextToSpeechManager;

  protected override readonly bundleName = 'lumen-text-to-speech-showcase';

  private speechStateCaptured = false;
  private wasSpeechEnabled = false;

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    const width = this.getRigDesignWidth();
    const height = this.getRigDesignHeight();
    return [
      NavController({
        id: 'lumenTextToSpeechNavController',
        initialView: LumenTextToSpeechBrowsePage({
          id: 'lumenTextToSpeechBrowsePage',
        }),
      })
        .width(width)
        .height(height)
        .canReceiveFocus(true)
        .isInitialFocus(),
    ];
  }

  override onMount(
    parent: Parameters<BaseLumenScreenView<LumenTextToSpeechShowcaseRigState>['onMount']>[0],
    childIndex = -1
  ): void {
    if (!this.speechStateCaptured) {
      this.speechStateCaptured = true;
      this.wasSpeechEnabled = this.textToSpeechManager.getEnabled();
      if (!this.wasSpeechEnabled) {
        this.textToSpeechManager.setEnabled(true);
      }
    }
    super.onMount(parent, childIndex);
  }

  override onUnmount(): void {
    this.textToSpeechManager.clearQueue();
    if (this.speechStateCaptured && !this.wasSpeechEnabled) {
      this.textToSpeechManager.setEnabled(false);
    }
    this.speechStateCaptured = false;
    super.onUnmount();
  }

  protected override getInitialFocusId(): string {
    return 'lumenTextToSpeechNavController';
  }
}
