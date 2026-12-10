import {
  ISGNContentNode,
  ISGNVideo,
  MediaType,
  VideoControl,
  VideoState,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import {
  ICollectionViewDataSourceRow,
  CollectionViewTriggerHandler,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { CollectionViewView } from '@hs-src/hosanna-list/CollectionView';
import { JsonData } from '@hs-src/hosanna-ui/async/AsyncApi';
import { ViewStatus } from '@hs-src/hosanna-ui/hosanna-api';
import {
  IViewFragment,
  ViewFragmentCallbackHandler,
} from '@hs-src/hosanna-ui/views/lib/AppConfig';
import { findNode } from '@hs-src/hosanna-ui/views/lib/utils';

export const LUMEN_VIDEO_DATA_CALLBACK = 'lumenConfigureVideoCell';
export const LUMEN_VIDEO_UNMOUNT_CALLBACK = 'lumenReleaseVideoCell';

const LUMEN_HERO_DWELL_MS = 620;
const LUMEN_PIP_DWELL_MS = 360;
const LUMEN_PLAYBACK_CONFIRM_MS = 160;

interface LumenPreviewPlaybackState {
  pendingTimer?: ReturnType<typeof setTimeout>;
  pendingVideo?: ISGNVideo;
  playbackConfirmTimer?: ReturnType<typeof setTimeout>;
  activeVideo?: ISGNVideo;
  presentedVideo?: ISGNVideo;
}

const previewPlaybackState: LumenPreviewPlaybackState = {};

export const configureLumenVideoCell: ViewFragmentCallbackHandler = (
  _host,
  fragment: IViewFragment,
  data: JsonData,
  _status: ViewStatus
): void => {
  const video = fragment.viewsById.previewVideo as ISGNVideo | undefined;
  if (!video) {
    return;
  }
  if (isSameVideo(previewPlaybackState.presentedVideo, video)) {
    return;
  }

  releaseTrackedVideo(video);
  const videoUrl = data.videoUrl as string | undefined;
  video.control = VideoControl.Stop;
  video.visible = false;
  if (!videoUrl) {
    video.content = undefined;
    return;
  }

  const content = CreateObject<ISGNContentNode>('roSGNode', 'ContentNode');
  content.url = videoUrl;
  content.streamFormat = MediaType.MP4;
  video.content = content;
  video.mediaType = MediaType.MP4;
  video.mute = true;
  video.loop = true;
  video.enableUI = false;
};

export const releaseLumenVideoCell: ViewFragmentCallbackHandler = (
  _host,
  fragment: IViewFragment
): void => {
  const video = fragment.viewsById.previewVideo as ISGNVideo | undefined;
  if (!video) {
    return;
  }
  // A promoted player is owned by the presentation overlay until it has been
  // inserted back into this fragment. Never unmount/stop it mid-presentation.
  if (isSameVideo(previewPlaybackState.presentedVideo, video)) {
    return;
  }
  releaseTrackedVideo(video);
  video.control = VideoControl.Stop;
  video.visible = false;
  video.content = undefined;
};

export function playLumenFocusedPreview(
  view: Parameters<CollectionViewTriggerHandler>[0],
  _row: ICollectionViewDataSourceRow | undefined,
  rowIndex: number | undefined,
  itemIndex: number | undefined
): void {
  const video = getLumenVideoForIndices(view as CollectionViewView, rowIndex, itemIndex);
  if (!video) {
    return;
  }
  if (
    isSameVideo(previewPlaybackState.presentedVideo, video) ||
    isSameVideo(previewPlaybackState.activeVideo, video)
  ) {
    showVideoOnlyWhenPlaying(video);
    return;
  }
  cancelPendingPreview();
  stopActivePreview(video);
  startPreviewPlayback(video);
}

export function playLumenFocusedPreviewAfterDwell(
  view: Parameters<CollectionViewTriggerHandler>[0],
  row: ICollectionViewDataSourceRow | undefined,
  rowIndex: number | undefined,
  itemIndex: number | undefined
): void {
  const video = getLumenVideoForIndices(view as CollectionViewView, rowIndex, itemIndex);
  if (!video) {
    return;
  }
  if (
    isSameVideo(previewPlaybackState.presentedVideo, video) ||
    isSameVideo(previewPlaybackState.activeVideo, video)
  ) {
    showVideoOnlyWhenPlaying(video);
    return;
  }

  cancelPendingPreview();
  stopActivePreview(video);
  video.control = VideoControl.Prebuffer;
  previewPlaybackState.pendingVideo = video;
  const delay = row?.id === 'lumen-motion-hero'
    ? LUMEN_HERO_DWELL_MS
    : LUMEN_PIP_DWELL_MS;
  previewPlaybackState.pendingTimer = setTimeout(() => {
    if (!isSameVideo(previewPlaybackState.pendingVideo, video)) {
      return;
    }
    previewPlaybackState.pendingTimer = undefined;
    previewPlaybackState.pendingVideo = undefined;
    startPreviewPlayback(video);
  }, delay);
}

export function stopLumenBlurredPreview(
  view: Parameters<CollectionViewTriggerHandler>[0],
  _row: ICollectionViewDataSourceRow | undefined,
  rowIndex: number | undefined,
  itemIndex: number | undefined
): void {
  const video = getLumenVideoForIndices(view as CollectionViewView, rowIndex, itemIndex);
  if (!video) {
    return;
  }
  if (isSameVideo(previewPlaybackState.presentedVideo, video)) {
    return;
  }
  if (isSameVideo(previewPlaybackState.pendingVideo, video)) {
    cancelPendingPreview();
  }
  cancelPlaybackReveal(video);
  video.control = VideoControl.Stop;
  if (isSameVideo(previewPlaybackState.activeVideo, video)) {
    cancelPlaybackConfirmation();
    previewPlaybackState.activeVideo = undefined;
  }
}

export function stopAllRenderedLumenPreviews(collectionView: CollectionViewView): void {
  cancelPendingPreview();
  cancelPlaybackConfirmation();
  const rows = collectionView.getRows();
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const itemCount = rows[rowIndex].content.items.length;
    for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
      const video = getLumenVideoForIndices(collectionView, rowIndex, itemIndex);
      if (
        video &&
        !isSameVideo(previewPlaybackState.presentedVideo, video)
      ) {
        cancelPlaybackReveal(video);
        video.control = VideoControl.Stop;
      }
    }
  }
  previewPlaybackState.activeVideo = undefined;
}

/**
 * Claims the existing cell player for an overlay without restarting it when it
 * is already playing. If selection beats the dwell timer, that same prebuffered
 * node is promoted to playback once.
 */
export function claimLumenVideoForPresentation(video: ISGNVideo): void {
  const isAlreadyActive = isSameVideo(previewPlaybackState.activeVideo, video);
  cancelPendingPreview();
  stopActivePreview(video);
  if (!isAlreadyActive) {
    startPreviewPlayback(video);
  } else {
    showVideoOnlyWhenPlaying(video);
  }
  previewPlaybackState.presentedVideo = video;
}

export function releaseLumenVideoFromPresentation(video: ISGNVideo): void {
  if (isSameVideo(previewPlaybackState.presentedVideo, video)) {
    previewPlaybackState.presentedVideo = undefined;
  }
}

function cancelPendingPreview(): void {
  if (previewPlaybackState.pendingTimer !== undefined) {
    clearTimeout(previewPlaybackState.pendingTimer);
  }
  previewPlaybackState.pendingTimer = undefined;
  previewPlaybackState.pendingVideo = undefined;
}

function startPreviewPlayback(video: ISGNVideo): void {
  cancelPlaybackConfirmation();
  cancelPlaybackReveal(video);
  previewPlaybackState.activeVideo = video;
  video.observeFieldScoped('state', () => {
    if (video.state !== VideoState.Playing) {
      return;
    }
    video.unobserveFieldScoped('state');
    showVideoOnlyWhenPlaying(video);
  });
  video.control = VideoControl.Play;
  previewPlaybackState.playbackConfirmTimer = setTimeout(() => {
    if (!isSameVideo(previewPlaybackState.activeVideo, video)) {
      return;
    }
    previewPlaybackState.playbackConfirmTimer = undefined;
    // Play is sufficient natively. On web it can trigger an asynchronous source
    // refresh, so Resume confirms playback after that refresh has settled.
    video.control = VideoControl.Resume;
  }, LUMEN_PLAYBACK_CONFIRM_MS);
}

function cancelPlaybackConfirmation(): void {
  if (previewPlaybackState.playbackConfirmTimer !== undefined) {
    clearTimeout(previewPlaybackState.playbackConfirmTimer);
  }
  previewPlaybackState.playbackConfirmTimer = undefined;
}

function stopActivePreview(exceptVideo?: ISGNVideo): void {
  const activeVideo = previewPlaybackState.activeVideo;
  if (!activeVideo || isSameVideo(activeVideo, exceptVideo)) {
    return;
  }
  cancelPlaybackConfirmation();
  cancelPlaybackReveal(activeVideo);
  activeVideo.control = VideoControl.Stop;
  previewPlaybackState.activeVideo = undefined;
}

function releaseTrackedVideo(video: ISGNVideo): void {
  if (isSameVideo(previewPlaybackState.pendingVideo, video)) {
    cancelPendingPreview();
  }
  if (isSameVideo(previewPlaybackState.activeVideo, video)) {
    cancelPlaybackConfirmation();
    previewPlaybackState.activeVideo = undefined;
  }
  cancelPlaybackReveal(video);
}

function showVideoOnlyWhenPlaying(video: ISGNVideo): void {
  video.visible =
    video.state === VideoState.Playing &&
    (isSameVideo(previewPlaybackState.activeVideo, video) ||
      isSameVideo(previewPlaybackState.presentedVideo, video));
}

function cancelPlaybackReveal(video: ISGNVideo): void {
  video.unobserveFieldScoped('state');
  video.visible = false;
}

function isSameVideo(
  first: ISGNVideo | undefined,
  second: ISGNVideo | undefined
): boolean {
  if (!first || !second) {
    return false;
  }
  return first.isSameNode(second);
}

export function getLumenVideoForIndices(
  collectionView: CollectionViewView,
  rowIndex: number | undefined,
  itemIndex: number | undefined
): ISGNVideo | undefined {
  if (rowIndex === undefined || itemIndex === undefined) {
    return undefined;
  }
  const focusHolder = collectionView
    .getCellForIndex(rowIndex, itemIndex)
    ?.getFocusHolder();
  return focusHolder
    ? findNode<ISGNVideo>(focusHolder, 'previewVideo')
    : undefined;
}
