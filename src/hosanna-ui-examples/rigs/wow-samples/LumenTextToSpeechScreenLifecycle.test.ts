import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { prepareUITestEnv } from '@hs-src/hosanna-ui/lib/test-utils';
import { LumenTextToSpeechBrowsePageView } from './LumenTextToSpeechBrowsePage';
import { LumenTextToSpeechDetailsPageView } from './LumenTextToSpeechDetailsPage';

describe('Lumen text-to-speech screen lifecycle', () => {
  const sayAudioItem = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    prepareUITestEnv({
      __hs_container: {
        textToSpeechManager: { sayAudioItem },
        notificationCenter: {
          dispatch: vi.fn(),
          subscribe: vi.fn(),
          unsubscribe: vi.fn(),
        },
        appConfig: {
          resolveRowStyle: vi.fn(() => ({ success: true })),
        },
      },
    });
    globalThis.ReadAsciiFile = vi.fn(() =>
      readFileSync('asset-bundles/lumen-wow/content/lumen-wow-content.json', 'utf8')
    );
  });

  it('announces the browse screen every time it appears', () => {
    const page = new LumenTextToSpeechBrowsePageView();

    page.onAppear();
    page.onAppear();

    expect(sayAudioItem).toHaveBeenCalledTimes(2);
    expect(sayAudioItem).toHaveBeenLastCalledWith(expect.objectContaining({
      text: expect.stringContaining('Welcome to Lumen Spoken Worlds'),
      flushPrevious: true,
    }));
  });

  it('announces the details screen every time it appears', () => {
    const page = new LumenTextToSpeechDetailsPageView();

    page.onAppear();
    page.onAppear();

    expect(sayAudioItem).toHaveBeenCalledTimes(2);
    expect(sayAudioItem).toHaveBeenLastCalledWith(expect.objectContaining({
      text: expect.stringContaining('Details screen'),
      flushPrevious: true,
    }));
  });
});
