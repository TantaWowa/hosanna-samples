// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { WebTvPlatformContractRigViewStruct, WebTvPlatformContractRig } from '@hs-generated/hosanna-ui-examples/rigs/video/WebTvPlatformContractRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { WebTvPlatformContractRigState } from '@hs-generated/hosanna-ui-examples/rigs/video/WebTvPlatformContractRig-generated-struct';
export { WebTvPlatformContractRigViewStruct, WebTvPlatformContractRig };

import { AppUtils } from '@hs-src/hosanna-bridge-core/AppUtils';
import { ISGNContentNode, MediaType, VideoCaptionMode } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { observable, state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { resolvePlatformCapabilitiesService } from '@hs-src/hosanna-ui/lib/platform-capabilities-service';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { SharedVideoPlayerState } from '@hs-src/hosanna-ui/views/lib/SharedVideoPlayerState';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { VideoPlayer } from '@hs-src/hosanna-ui/views/primitives/VideoPlayer';
import { BaseExampleScreenView } from '../BaseExampleScreen';

@view('WebTvPlatformContractRig')
export class WebTvPlatformContractRigView extends BaseExampleScreenView<WebTvPlatformContractRigState> {
  @observable(['state', 'position', 'duration', 'currentSubtitleTrack', 'availableSubtitleTracks'])
  videoPlayerState = new SharedVideoPlayerState();

  @state contentNode: ISGNContentNode | undefined = undefined;
  @state currentCue = 'No rendered sidecar cue';
  @state platformSummary = 'Platform capabilities unavailable';

  private cueTimer: ReturnType<typeof setInterval> | undefined;

  protected override getViews(): ViewStruct<ViewState>[] {
    const position = this.formatTime(this.videoPlayerState.position);
    const duration = this.formatTime(this.videoPlayerState.duration);
    const report = [
      this.platformSummary,
      `state=${this.videoPlayerState.state} position=${position} duration=${duration}`,
      `subtitle=${this.videoPlayerState.currentSubtitleTrack || 'none'} tracks=${this.videoPlayerState.availableSubtitleTracks.length}`,
      `cue=${this.currentCue}`,
    ].join('\n');

    return [
      VideoPlayer({
        id: 'webTvContractVideo',
        videoPlayerState: this.videoPlayerState,
        content: this.contentNode,
        globalCaptionMode: VideoCaptionMode.On,
      }),
      VGroup([
        Label({ text: 'Web TV Platform Contract', width: 1680 }),
        Label({ id: 'webTvContractReport', text: report, width: 1680, height: 220, wrap: true, maxLines: 8 }),
        Button({ id: 'webTvContractPlayPause', text: 'Play / Pause', width: 320, height: 56 })
          .isInitialFocus()
          .onClick(() => this.videoPlayerState.togglePlayPause()),
      ]).itemSpacing(18).translation([120, 80]),
    ];
  }

  override onAppear(): void {
    const capabilities = resolvePlatformCapabilitiesService();
    this.platformSummary = capabilities
      ? `platform=${capabilities.platformId} os=${capabilities.os} runtime=${capabilities.runtime} remote=${capabilities.input.remote}`
      : 'Platform capabilities unavailable';
    const baseUrl = this.resolveFixtureBaseUrl();
    const content = CreateObject<ISGNContentNode>('roSGNode', 'ContentNode');
    content.url = `${baseUrl}/contract/sample.mp4`;
    content.streamFormat = MediaType.MP4;
    content.subtitleTracks = [{
      Description: 'Hosanna WebVTT contract',
      Language: 'en',
      TrackName: `${baseUrl}/contract/sample.vtt`,
      HasAccessibilityDescription: false,
      HasAccessibilityCaption: true,
      HasAccessibilitySign: false,
    }];
    this.contentNode = content;
    this.videoPlayerState.subtitleTrack = content.subtitleTracks[0].TrackName;
    this.cueTimer = setInterval(() => this.readRenderedCue(), 250);
  }

  override onDisappear(): void {
    if (this.cueTimer !== undefined) {
      clearInterval(this.cueTimer);
      this.cueTimer = undefined;
    }
    this.videoPlayerState.stop();
    this.contentNode = undefined;
    this.currentCue = 'No rendered sidecar cue';
  }

  private resolveFixtureBaseUrl(): string {
    const app = AppUtils.resolve<{ launchArgs?: Record<string, unknown> }>('app', false);
    const configured = app?.launchArgs?.testStreamBaseUrl;
    if (typeof configured === 'string' && configured.trim().length > 0) {
      return configured.replace(/\/$/, '');
    }
    throw new Error(
      'WebTvPlatformContractRig requires the non-secret testStreamBaseUrl launch argument.',
    );
  }

  private readRenderedCue(): void {
    // hs:exclude-from-platform roku
    const cue = document.querySelector<HTMLElement>('.hosanna-video-sidecar-captions')?.textContent?.trim();
    this.currentCue = cue || 'No rendered sidecar cue';
  }

  private formatTime(value: number): string {
    if (!Number.isFinite(value) || isNaN(value)) {
      return '0.00';
    }
    return value.toFixed(2) || '0.00';
  }
}
