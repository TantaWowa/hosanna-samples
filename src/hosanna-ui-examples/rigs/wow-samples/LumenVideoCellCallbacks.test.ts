import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ISGNVideo } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import {
  VideoControl,
  VideoState,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import type { CollectionViewView } from '@hs-src/hosanna-list/CollectionView';
import {
  playLumenFocusedPreview,
  stopLumenBlurredPreview,
} from './LumenVideoCellCallbacks';

class FakeVideo {
  visible = true;
  state = VideoState.None;
  control = VideoControl.None;
  private stateObserver?: () => void;

  isSameNode(node: unknown): boolean {
    return node === this;
  }

  observeFieldScoped(fieldName: string, observer: () => void): boolean {
    if (fieldName === 'state') {
      this.stateObserver = observer;
    }
    return true;
  }

  unobserveFieldScoped(fieldName: string): boolean {
    if (fieldName === 'state') {
      this.stateObserver = undefined;
    }
    return true;
  }

  setPlaybackState(state: VideoState): void {
    this.state = state;
    this.stateObserver?.();
  }
}

function asVideo(video: FakeVideo): ISGNVideo {
  return video as unknown as ISGNVideo;
}

function collectionWith(video: FakeVideo): CollectionViewView {
  const focusHolder = {
    findNode: (id: string) => id === 'previewVideo' ? asVideo(video) : undefined,
  };
  return {
    getCellForIndex: () => ({
      getFocusHolder: () => focusHolder,
    }),
  } as unknown as CollectionViewView;
}

describe('LumenVideoCellCallbacks', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the poster visible until playback starts', () => {
    vi.useFakeTimers();
    const video = new FakeVideo();
    const collection = collectionWith(video);

    playLumenFocusedPreview(collection, undefined, 0, 0);

    expect(video.control).toBe(VideoControl.Play);
    expect(video.visible).toBe(false);

    video.setPlaybackState(VideoState.Buffering);
    expect(video.visible).toBe(false);

    video.setPlaybackState(VideoState.Playing);
    expect(video.visible).toBe(true);

    stopLumenBlurredPreview(collection, undefined, 0, 0);
  });

  it('does not reveal a player whose focus was cancelled before playback', () => {
    vi.useFakeTimers();
    const video = new FakeVideo();
    const collection = collectionWith(video);

    playLumenFocusedPreview(collection, undefined, 0, 0);
    stopLumenBlurredPreview(collection, undefined, 0, 0);
    video.setPlaybackState(VideoState.Playing);

    expect(video.control).toBe(VideoControl.Stop);
    expect(video.visible).toBe(false);
  });
});
