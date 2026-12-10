import {
  loadLumenWowContent,
  LumenWowDataSourceRow,
  LumenWowItem,
  LumenWowStory,
} from './LumenWowContent';

export const LUMEN_TEXT_TO_SPEECH_STORY_IDS = [
  'aurora-coast',
  'desert-observatory',
  'forest-whispers',
  'ocean-luminescence',
] as const;

export type LumenTextToSpeechStoryId = typeof LUMEN_TEXT_TO_SPEECH_STORY_IDS[number];
export type LumenSpeechDetailLevel = 'concise' | 'balanced' | 'rich';

export interface LumenSpokenPlaybackSettings {
  autoNarrate: boolean;
  quietBackground: boolean;
  announceMilestones: boolean;
  detailLevel: LumenSpeechDetailLevel;
  queuesGuidance: boolean;
}

const STORY_NARRATION: Record<LumenTextToSpeechStoryId, {
  balanced: string;
  rich: string;
}> = {
  'aurora-coast': {
    balanced: 'Night settles softly over the Aurora Coast. Emerald light unfurls above the water, while each slow wave gathers the colour and carries it towards shore.',
    rich: 'Night settles softly over the Aurora Coast. Emerald light unfurls across a sky clear enough to feel endless. Below, each slow wave gathers the colour, folds it into silver foam, and carries it towards the dark volcanic shore. Far beyond the headland, a single cabin window glows. For a moment, sea, sky, and shelter seem to breathe together.',
  },
  'desert-observatory': {
    balanced: 'At the desert observatory, the last warmth leaves the stone and a field of stars arrives all at once. The great telescope turns towards a pale blue planet.',
    rich: 'At the desert observatory, the last warmth slips from the sandstone and the silence becomes immense. Then the stars arrive, not one by one, but as a luminous field. The great telescope turns with a low, patient hum towards a pale blue planet. Beside it, handwritten maps wait beneath a brass lamp, ready for one more discovery before dawn.',
  },
  'forest-whispers': {
    balanced: 'Rain has just passed through the old forest. Water beads on every fern, and the path ahead glows beneath a roof of leaves.',
    rich: 'Rain has just passed through the old forest. Water beads on every fern and gathers at the tips of moss-covered branches. Somewhere beyond the path, a stream resumes its quiet conversation with the stones. Sunlight returns in slender golden columns, revealing drifting mist, a bright feather, and the smallest possible trail leading deeper among the trees.',
  },
  'ocean-luminescence': {
    balanced: 'Beneath a moonless sky, the ocean begins to shine. Every paddle stroke wakes a constellation of blue light in the sheltered bay.',
    rich: 'Beneath a moonless sky, the ocean begins to shine. Every paddle stroke wakes a constellation of blue light, and every curling wave leaves a luminous signature across the sheltered bay. The boat slows until there is only the hush of water against wood. Below the surface, thousands of tiny living lights answer the stars that cannot be seen above.',
  },
};

export function buildLumenTextToSpeechRow(
  stories: LumenWowStory[] = loadLumenWowContent().stories
): LumenWowDataSourceRow {
  const items: LumenWowItem[] = [];
  for (let index = 0; index < LUMEN_TEXT_TO_SPEECH_STORY_IDS.length; index++) {
    const storyId = LUMEN_TEXT_TO_SPEECH_STORY_IDS[index];
    let story: LumenWowStory | undefined;
    for (const candidate of stories) {
      if (candidate.id === storyId) {
        story = candidate;
        break;
      }
    }
    if (!story) {
      continue;
    }
    items.push({
      ...story,
      imageUrl: story.landscapeUrl,
      cellSettingsKey: 'cells.wow.atmosphereGlass',
      indexLabel: `0${index + 1}`,
      rowLabel: 'Spoken worlds. Choose a story to open its narrated details.',
      playLabel: 'OPEN STORY',
    });
  }

  return {
    id: 'lumen-spoken-worlds',
    settingsKey: 'rows.wow.atmosphere.cyan',
    data: {
      label: 'Spoken worlds. Choose a story to open its narrated details.',
      accentColor: '#83F2F0',
    },
    items,
  };
}

export function findLumenTextToSpeechStory(
  storyId: LumenTextToSpeechStoryId,
  stories: LumenWowStory[] = loadLumenWowContent().stories
): LumenWowStory {
  const requested = stories.find(({ id }) => id === storyId);
  if (requested) {
    return requested;
  }
  const fallback = stories.find(({ id }) => id === LUMEN_TEXT_TO_SPEECH_STORY_IDS[0]);
  if (!fallback) {
    throw new Error(`Lumen spoken story '${storyId}' could not be loaded.`);
  }
  return fallback;
}

export function getLumenStoryNarration(
  story: LumenWowStory,
  detailLevel: LumenSpeechDetailLevel
): string {
  const storyId = normalizeLumenTextToSpeechStoryId(story.id);
  if (detailLevel === 'concise') {
    return `${story.title}. ${story.description}`;
  }
  return STORY_NARRATION[storyId][detailLevel];
}

export function formatLumenSpokenSettingsSummary(
  settings: LumenSpokenPlaybackSettings
): string {
  const detail = `${settings.detailLevel} descriptions`;
  const background = settings.quietBackground
    ? 'background audio lowered during speech'
    : 'background audio unchanged';
  const screens = settings.autoNarrate
    ? 'new screens narrated automatically'
    : 'new screens narrated on request';
  const milestones = settings.announceMilestones
    ? 'playback milestones announced'
    : 'playback milestones quiet';
  const queue = settings.queuesGuidance
    ? 'new guidance added to the speech queue'
    : 'new guidance interrupts ordinary speech';
  return `Playback settings saved. ${detail}; ${background}; ${screens}; ${milestones}; ${queue}.`;
}

export function normalizeLumenTextToSpeechStoryId(id: string): LumenTextToSpeechStoryId {
  for (const storyId of LUMEN_TEXT_TO_SPEECH_STORY_IDS) {
    if (storyId === id) {
      return storyId;
    }
  }
  return LUMEN_TEXT_TO_SPEECH_STORY_IDS[0];
}
