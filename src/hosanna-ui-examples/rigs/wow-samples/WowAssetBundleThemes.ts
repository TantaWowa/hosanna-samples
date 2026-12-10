import { AssetBundleEnsureArgs } from '@hs-src/hosanna-bridge-core/assets/AssetBundleTypes';
import { getLocalContentServerUrl } from '../../lib/LocalContentServer';

export type WowAssetBundleLayout = 'rail' | 'editorial' | 'dock';

export interface WowAssetBundleStory {
  title: string;
  meta: string;
}

export interface WowAssetBundleSkin {
  id: string;
  layout: WowAssetBundleLayout;
  brand: string;
  edition: string;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  accent: string;
  foreground: string;
  muted: string;
  surface: string;
  overlay: string;
  menu: string[];
  stories: WowAssetBundleStory[];
}

export interface WowAssetBundleThemeDefinition {
  id: string;
  label: string;
  directory: string;
  version: string;
}

export const WOW_ASSET_BUNDLE_THEMES: WowAssetBundleThemeDefinition[] = [
  { id: 'theme-1', label: 'THEME 1', directory: 'theme-1', version: '1' },
  { id: 'theme-2', label: 'THEME 2', directory: 'theme-2', version: '1' },
  { id: 'theme-3', label: 'THEME 3', directory: 'theme-3', version: '1' },
];

export const WOW_ASSET_BUNDLE_SKINS: WowAssetBundleSkin[] = [
  {
    id: 'theme-1',
    layout: 'rail',
    brand: 'MIDNIGHT / SIGNAL',
    edition: 'ORBITAL ARCHIVE  /  01',
    eyebrow: 'A TRANSMISSION FROM THE OUTER REACHES',
    title: 'THE LAST\nHORIZON',
    description: 'Beyond the mapped sky, three impossible structures are waking. Enter a monumental collection of speculative worlds, deep-space signals, and stories written in shadow.',
    cta: 'BEGIN TRANSMISSION',
    accent: '#FF8A1F',
    foreground: '#F7F0E6',
    muted: '#A8A29A',
    surface: '#090909E8',
    overlay: '#000000B8',
    menu: ['HOME', 'TRANSMISSIONS', 'THE ARCHIVE'],
    stories: [
      { title: 'DARK ORBIT', meta: 'FILM  /  42 MIN' },
      { title: 'MONOLITH FIELD', meta: 'SERIES  /  6 PARTS' },
      { title: 'FIRST LIGHT', meta: 'LIVE  /  NOW' },
    ],
  },
  {
    id: 'theme-2',
    layout: 'editorial',
    brand: 'FIELDWORK',
    edition: 'THE LIVING ATLAS  /  ISSUE 07',
    eyebrow: 'JOURNEYS, ECOLOGY & THE ART OF LOOKING CLOSER',
    title: 'Wild places.\nQuiet stories.',
    description: 'Follow the river into landscapes shaped by wind, water, and memory. A hand-picked journal of intimate expeditions and the people protecting what still grows wild.',
    cta: "Open this week's field notes",
    accent: '#D94F2B',
    foreground: '#17382B',
    muted: '#536A5E',
    surface: '#F4E8C9EB',
    overlay: '#F8EFD7A8',
    menu: ['Journal', 'Expeditions', 'Species'],
    stories: [
      { title: 'Where rivers remember', meta: '8 minute read' },
      { title: 'The red escarpment', meta: 'Field film / 24 min' },
      { title: 'A language of leaves', meta: 'Botanical notes' },
    ],
  },
  {
    id: 'theme-3',
    layout: 'dock',
    brand: 'AFTERIMAGE_',
    edition: 'LIVE CULTURE  /  CITY 03',
    eyebrow: 'SOUND / MOTION / ARCHITECTURE AFTER DARK',
    title: 'MOVE THROUGH\nTHE FUTURE',
    description: 'A continuous signal of new music, lucid architecture, and nocturnal movement—broadcast from the city that refuses to stand still.',
    cta: 'ENTER LIVE CHANNEL  /  PLAY',
    accent: '#C9FF21',
    foreground: '#F2F5FF',
    muted: '#9EB4E8',
    surface: '#06103DEB',
    overlay: '#0207228F',
    menu: ['FEED', 'LIVE', 'FREQUENCIES'],
    stories: [
      { title: 'RED SUN / BLUE HOUR', meta: 'VISUAL MIX / 18:42' },
      { title: 'VELOCITY STUDIES', meta: 'ARCHITECTURE / 08' },
      { title: 'NIGHT LINE', meta: 'LIVE SET / 55 MIN' },
    ],
  },
];

export const WOW_ASSET_INITIAL_SKIN = WOW_ASSET_BUNDLE_SKINS[0];

const BUNDLE_ASSETS = [
  { key: 'skin', fileName: 'skin.json' },
  { key: 'font', fileName: 'display.ttf' },
  { key: 'hero', fileName: 'hero.jpg' },
  { key: 'story-1', fileName: 'story-1.jpg' },
  { key: 'story-2', fileName: 'story-2.jpg' },
  { key: 'story-3', fileName: 'story-3.jpg' },
];

export function getWowAssetBundleTheme(themeId: string): WowAssetBundleThemeDefinition {
  const definition = WOW_ASSET_BUNDLE_THEMES.find(({ id }) => id === themeId);
  if (!definition) {
    throw new Error(`Unknown WOW asset-bundle theme: ${themeId}`);
  }
  return definition;
}

export function getWowAssetBundleSkin(themeId: string): WowAssetBundleSkin {
  const skin = WOW_ASSET_BUNDLE_SKINS.find(({ id }) => id === themeId);
  if (!skin) {
    throw new Error(`Unknown WOW asset-bundle skin: ${themeId}`);
  }
  return skin;
}

export function buildWowAssetBundleArgs(
  themeId: string,
  serverIp: string | undefined,
  forceDownload: boolean
): AssetBundleEnsureArgs {
  const definition = getWowAssetBundleTheme(themeId);
  const root = `wow-asset-bundles/${definition.directory}`;
  return {
    bundleId: `wow-asset-home-${definition.id}`,
    version: definition.version,
    forceDownload,
    maxConcurrent: 3,
    assets: BUNDLE_ASSETS.map(({ key, fileName }) => ({
      key,
      fileName,
      url: getLocalContentServerUrl(serverIp, `${root}/${fileName}`),
    })),
  };
}

export function parseWowAssetBundleSkin(text: string, expectedId: string): WowAssetBundleSkin {
  return parseWowAssetBundleSkinValue(
    JSON.parse(text) as Partial<WowAssetBundleSkin>,
    expectedId
  );
}

export function parseWowAssetBundleSkinValue(
  value: Partial<WowAssetBundleSkin>,
  expectedId: string
): WowAssetBundleSkin {
  if (
    value.id !== expectedId
    || (value.layout !== 'rail' && value.layout !== 'editorial' && value.layout !== 'dock')
    || typeof value.brand !== 'string'
    || typeof value.title !== 'string'
    || typeof value.description !== 'string'
    || !Array.isArray(value.menu)
    || value.menu.length !== 3
    || !Array.isArray(value.stories)
    || value.stories.length !== 3
  ) {
    throw new Error(`Invalid skin.json for ${expectedId}`);
  }
  return value as WowAssetBundleSkin;
}
