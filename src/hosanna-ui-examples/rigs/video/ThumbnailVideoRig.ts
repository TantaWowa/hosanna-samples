// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ThumbnailVideoRigViewStruct, ThumbnailVideoRig } from '@hs-generated/hosanna-ui-examples/rigs/video/ThumbnailVideoRig-generated-struct';

export { ThumbnailVideoRigViewStruct, ThumbnailVideoRig };



import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { IHosannaView, ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ISGNContentNode, MediaType, VideoState } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { VideoPlayer } from '@hs-src/hosanna-ui/views/primitives/VideoPlayer';
import { VideoThumbnail } from '@hs-src/hosanna-ui/lib/video/views/VideoThumbnail';
import { BaseApp } from '@hs-src/hosanna-ui/lib/BaseApp';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import { SharedVideoPlayerState } from '@hs-src/hosanna-ui/views/lib/SharedVideoPlayerState';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ThumbnailVideoRigState extends ViewState {
}

@view('ThumbnailVideoRig')
export class ThumbnailVideoRigView extends BaseExampleScreenView<ThumbnailVideoRigState> {
  @state videoPlayerState = new SharedVideoPlayerState();

  /**
   * Pool reuse: reset the shared player state so a subsequent presentation starts
   * at position 0 with no stale control / subtitle selection.
   */
  override onWillReuse(): void {
    this.videoPlayerState.reset();
    super.onWillReuse();
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      VideoPlayer({
        id: 'videoPlayer',
        videoPlayerState: this.videoPlayerState,
        content: this.createVideoContentNode(),
        mute: true
      })
        .onStateChange((state: VideoState) => {
          console.info('ThumbnailVideoRigView.onStateChange', state);
        }),

      VideoThumbnail({
        id: 'thumbnail',
        videoPlayerState: this.videoPlayerState,
      }),

      HGroup([
        Button({
          id: 'togglePlayPauseButton',
          text: 'Play/Pause',
          onClick: () => {
            if (this.videoPlayerState.state === VideoState.Playing) {
              this.videoPlayerState.pause();
            } else {
              // toggle between play and resume to check state change callbacks
              // this.videoPlayerState.play();
              this.videoPlayerState.resume();
            }
          },
        })
          .isInitialFocus(),

        Button({
          id: 'stopButton',
          text: 'Stop',
          onClick: () => {
            this.videoPlayerState.stop();
          },
        })
      ])
        .itemSpacing(24)
        .translation([940, 801]),
    ];
  }

  private createVideoContentNode(): ISGNContentNode {
    const videoContent = CreateObject<ISGNContentNode>('roSGNode', 'ContentNode');
    videoContent.url = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
    videoContent.streamFormat = MediaType.HLS
    return videoContent;
  }

  onMount(parent: IHosannaView<ViewState> | BaseApp, childIndex?: number): void {
    super.onMount(parent, childIndex);
    setTimeout(() => this.videoPlayerState.play(), 500);
  }

}

