import { describe, expect, it } from 'vitest';
import { LumenWowStory } from './LumenWowContent';
import {
  buildLumenTextToSpeechRow,
  formatLumenSpokenSettingsSummary,
  getLumenStoryNarration,
  LUMEN_TEXT_TO_SPEECH_STORY_IDS,
} from './LumenTextToSpeechContent';

function makeStory(id: string): LumenWowStory {
  return {
    id,
    title: `Title ${id}`,
    eyebrow: 'ORIGINAL',
    metadata: '42 min · Nature',
    description: `Description ${id}`,
    accentColor: '#83F2F0',
    backdropUrl: `pkg:/${id}-backdrop.jpg`,
    landscapeUrl: `pkg:/${id}-landscape.jpg`,
    wideUrl: `pkg:/${id}-wide.jpg`,
    portraitUrl: `pkg:/${id}-portrait.jpg`,
  };
}

describe('LumenTextToSpeechContent', () => {
  const stories = LUMEN_TEXT_TO_SPEECH_STORY_IDS.map((id) => makeStory(id));

  it('builds one focused spoken-world row without duplicate filler items', () => {
    const row = buildLumenTextToSpeechRow(stories);

    expect(row.id).toBe('lumen-spoken-worlds');
    expect(row.items).toHaveLength(4);
    expect(row.items.map(({ id }) => id)).toEqual(LUMEN_TEXT_TO_SPEECH_STORY_IDS);
    expect(row.items.every(({ rowLabel }) => rowLabel.includes('Choose a story'))).toBe(true);
  });

  it('offers meaningfully different concise, balanced, and rich speech', () => {
    const story = stories[0];
    const concise = getLumenStoryNarration(story, 'concise');
    const balanced = getLumenStoryNarration(story, 'balanced');
    const rich = getLumenStoryNarration(story, 'rich');

    expect(concise).toContain(story.title);
    expect(balanced.length).toBeGreaterThan(concise.length);
    expect(rich.length).toBeGreaterThan(balanced.length);
  });

  it('speaks a complete summary of checkbox and combo-box settings', () => {
    const summary = formatLumenSpokenSettingsSummary({
      autoNarrate: true,
      quietBackground: true,
      announceMilestones: false,
      detailLevel: 'rich',
      queuesGuidance: true,
    });

    expect(summary).toContain('rich descriptions');
    expect(summary).toContain('background audio lowered');
    expect(summary).toContain('new screens narrated automatically');
    expect(summary).toContain('playback milestones quiet');
    expect(summary).toContain('speech queue');
  });
});
