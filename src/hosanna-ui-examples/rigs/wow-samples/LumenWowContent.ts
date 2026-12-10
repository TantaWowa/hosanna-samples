import {
  ICollectionViewDataSourceRow,
  TriggerEntry,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { lumenWowAssetPath } from './LumenWowAssetBundle';

export type LumenWowImageVariant =
  | 'backdrop'
  | 'landscape'
  | 'wide'
  | 'portrait';

export interface LumenWowStory {
  id: string;
  eyebrow: string;
  title: string;
  metadata: string;
  description: string;
  accentColor: string;
  backdropUrl: string;
  landscapeUrl: string;
  wideUrl: string;
  portraitUrl: string;
  videoUrl?: string;
}

export interface LumenWowRowDefinition {
  id: string;
  label: string;
  settingsKey: string;
  imageVariant: LumenWowImageVariant;
  storyIds: string[];
  cellStyleKeys: string[];
  accentColor?: string;
}

export interface LumenWowContentConfig {
  stories: LumenWowStory[];
  journeyRows: LumenWowRowDefinition[];
  rowFocusJourneyRows: LumenWowRowDefinition[];
  atmosphereRows: LumenWowRowDefinition[];
  motionRows: LumenWowRowDefinition[];
  maskedWorldRows: LumenWowRowDefinition[];
}

export interface LumenWowItem extends LumenWowStory {
  imageUrl: string;
  cellSettingsKey: string;
  indexLabel: string;
  rowLabel: string;
  playLabel: string;
  focusTriggers?: TriggerEntry[];
  blurTriggers?: TriggerEntry[];
}

export interface LumenWowRowData {
  label: string;
  accentColor: string;
}

export type LumenWowDataSourceRow = ICollectionViewDataSourceRow<
  LumenWowRowData,
  LumenWowItem
>;

export const LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT = 10;

const LUMEN_NON_HORIZONTAL_SETTINGS_KEYS = [
  'rows.wow.journey.featureGrid',
  'rows.wow.journey.compactGrid',
  'rows.wow.focusJourney.editorialList',
  'rows.wow.focusJourney.prismImage',
  'rows.wow.maskedWorlds.single',
];

let cachedContent: LumenWowContentConfig | undefined;

export function loadLumenWowContent(): LumenWowContentConfig {
  if (!cachedContent) {
    cachedContent = JSON.parse(
      ReadAsciiFile(lumenWowAssetPath('content/lumen-wow-content.json'))
    ) as LumenWowContentConfig;
  }
  return cachedContent;
}

export function buildLumenWowRows(
  definitions: LumenWowRowDefinition[],
  config: LumenWowContentConfig = loadLumenWowContent()
): LumenWowDataSourceRow[] {
  const rows: LumenWowDataSourceRow[] = [];

  for (const definition of definitions) {
    const items: LumenWowItem[] = [];
    const extraItemCount = isLumenHorizontalSettingsKey(definition.settingsKey)
      ? LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT
      : 0;
    const itemCount = definition.storyIds.length > 0
      ? definition.storyIds.length + extraItemCount
      : 0;
    for (let itemIndex = 0; itemIndex < itemCount; itemIndex++) {
      const storyId = definition.storyIds[itemIndex % definition.storyIds.length];
      const story = findStory(config.stories, storyId);
      if (!story) {
        console.warn(`[LumenWow] Unknown story '${storyId}' in row '${definition.id}'`);
        continue;
      }
      const styleIndex = itemIndex % Math.max(1, definition.cellStyleKeys.length);
      items.push({
        ...story,
        id: `${definition.id}-${story.id}-${itemIndex}`,
        imageUrl: getImageForVariant(story, definition.imageVariant),
        cellSettingsKey: definition.cellStyleKeys[styleIndex] ?? 'cells.wow.landscape',
        indexLabel: itemIndex < 9 ? `0${itemIndex + 1}` : `${itemIndex + 1}`,
        rowLabel: definition.label,
        playLabel: story.videoUrl ? 'FOCUS TO PLAY' : 'EXPLORE',
      });
    }

    rows.push({
      id: definition.id,
      settingsKey: definition.settingsKey,
      data: {
        label: definition.label,
        accentColor: definition.accentColor ?? items[0]?.accentColor ?? '#4DE6E8',
      },
      items,
    });
  }

  return rows;
}

export function isLumenHorizontalSettingsKey(settingsKey: string): boolean {
  return !LUMEN_NON_HORIZONTAL_SETTINGS_KEYS.includes(settingsKey);
}

export function addLumenHorizontalItemCopies<T extends { id: string }>(
  items: T[]
): T[] {
  const expandedItems = items.slice();
  if (items.length === 0) {
    return expandedItems;
  }
  for (
    let extraIndex = 0;
    extraIndex < LUMEN_EXTRA_HORIZONTAL_ITEM_COUNT;
    extraIndex++
  ) {
    const sourceItem = items[extraIndex % items.length];
    expandedItems.push({
      ...sourceItem,
      id: `${sourceItem.id}-horizontal-extra-${extraIndex + 1}`,
    });
  }
  return expandedItems;
}

function findStory(
  stories: LumenWowStory[],
  storyId: string
): LumenWowStory | undefined {
  for (const story of stories) {
    if (story.id === storyId) {
      return story;
    }
  }
  return undefined;
}

function getImageForVariant(
  story: LumenWowStory,
  variant: LumenWowImageVariant
): string {
  switch (variant) {
    case 'backdrop':
      return story.backdropUrl;
    case 'wide':
      return story.wideUrl;
    case 'portrait':
      return story.portraitUrl;
    case 'landscape':
    default:
      return story.landscapeUrl;
  }
}
