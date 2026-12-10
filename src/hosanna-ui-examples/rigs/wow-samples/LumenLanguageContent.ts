import {
  ICollectionViewDataSourceRow,
  ICollectionViewRowSettings,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import { IAppConfig } from '@hs-src/hosanna-ui/views/lib/AppConfig';
import { LumenLanguageReadingDirection } from './LumenLanguageCompatibility';

export const LUMEN_LANGUAGE_LOCALES = ['en', 'ja', 'ar', 'es'] as const;
export type LumenLanguageLocale = typeof LUMEN_LANGUAGE_LOCALES[number];

export type LumenLanguageStoryId =
  | 'bakery'
  | 'library'
  | 'garden'
  | 'market';

export interface LumenLanguageFonts {
  display: string;
  heading: string;
  body: string;
  small: string;
}

export interface LumenLanguageStory {
  id: LumenLanguageStoryId;
  title: string;
  eyebrow: string;
  description: string;
  detail: string;
  duration: string;
  imageUrl: string;
  accentColor: string;
}

export interface LumenLanguageHeroLayout {
  breakpoint: 'compact' | 'ltr' | 'rtl' | 'ja-vertical';
  copyX: number;
  copyWidth: number;
  imageX: number;
  imageWidth: number;
  titleY: number;
  usesVerticalText: boolean;
  textAlignment: 'left' | 'right';
}

const STORY_ASSETS: Array<{
  id: LumenLanguageStoryId;
  imageUrl: string;
  accentColor: string;
}> = [
  {
    id: 'bakery',
    imageUrl: 'cachefs:/hosanna-assets/lumen-wow/images/lumen-language/story-sunlit-bakery.png',
    accentColor: '#F07B56',
  },
  {
    id: 'library',
    imageUrl: 'cachefs:/hosanna-assets/lumen-wow/images/lumen-language/story-rainy-library.png',
    accentColor: '#2F9C95',
  },
  {
    id: 'garden',
    imageUrl: 'cachefs:/hosanna-assets/lumen-wow/images/lumen-language/story-rooftop-garden.png',
    accentColor: '#E7AA32',
  },
  {
    id: 'market',
    imageUrl: 'cachefs:/hosanna-assets/lumen-wow/images/lumen-language/story-lantern-market.png',
    accentColor: '#14727C',
  },
];

export function normalizeLumenLanguageLocale(locale: string): LumenLanguageLocale {
  const language = locale.toLowerCase().split('-')[0];
  for (const supportedLocale of LUMEN_LANGUAGE_LOCALES) {
    if (supportedLocale === language) {
      return supportedLocale;
    }
  }
  return 'en';
}

export function getLumenLanguageLocaleIndex(
  locale: LumenLanguageLocale
): number {
  // Keep this as fixed comparisons: array lookup helpers and array length both
  // compile to calls that are not available for this value on Roku.
  if (locale === 'ja') {
    return 1;
  }
  if (locale === 'ar') {
    return 2;
  }
  if (locale === 'es') {
    return 3;
  }
  return 0;
}

export function getLumenLanguageFonts(locale: LumenLanguageLocale): LumenLanguageFonts {
  if (locale === 'ar') {
    return {
      display: '~theme.fonts.lumen-arabic-display-64',
      heading: '~theme.fonts.lumen-arabic-heading-32',
      body: '~theme.fonts.lumen-arabic-body-24',
      small: '~theme.fonts.lumen-arabic-small-18',
    };
  }
  if (locale === 'ja') {
    return {
      display: '~theme.fonts.lumen-japanese-display-64',
      heading: '~theme.fonts.lumen-japanese-heading-32',
      body: '~theme.fonts.lumen-japanese-body-24',
      small: '~theme.fonts.lumen-japanese-small-18',
    };
  }
  return {
    display: '~theme.fonts.lumen-latin-display-64',
    heading: '~theme.fonts.lumen-latin-heading-32',
    body: '~theme.fonts.lumen-latin-body-24',
    small: '~theme.fonts.lumen-latin-small-18',
  };
}

export function resolveLumenLanguageHeroLayout(
  locale: LumenLanguageLocale,
  designWidth: number
): LumenLanguageHeroLayout {
  if (designWidth < 1600) {
    return {
      breakpoint: 'compact',
      copyX: 64,
      copyWidth: 660,
      imageX: 760,
      imageWidth: 760,
      titleY: 196,
      usesVerticalText: false,
      textAlignment: locale === 'ar' ? 'right' : 'left',
    };
  }
  if (locale === 'ar') {
    return {
      breakpoint: 'rtl',
      copyX: 1040,
      copyWidth: 760,
      imageX: 70,
      imageWidth: 900,
      titleY: 184,
      usesVerticalText: false,
      textAlignment: 'right',
    };
  }
  if (locale === 'ja') {
    return {
      breakpoint: 'ja-vertical',
      copyX: 100,
      copyWidth: 570,
      imageX: 690,
      imageWidth: 970,
      titleY: 158,
      usesVerticalText: true,
      textAlignment: 'left',
    };
  }
  return {
    breakpoint: 'ltr',
    copyX: 100,
    copyWidth: 760,
    imageX: 930,
    imageWidth: 900,
    titleY: 184,
    usesVerticalText: false,
    textAlignment: 'left',
  };
}

export function getLumenLanguageStoryCellStyleKey(
  locale: LumenLanguageLocale
): string {
  if (locale === 'ar') {
    return 'cells.lumenLanguageCardRtl';
  }
  if (locale === 'ja') {
    return 'cells.lumenLanguageCardJapanese';
  }
  return 'cells.lumenLanguageCardLtr';
}

export function getLumenLanguageStories(
  appConfig: IAppConfig,
  locale: LumenLanguageLocale
): LumenLanguageStory[] {
  const stories: LumenLanguageStory[] = [];
  for (const asset of STORY_ASSETS) {
    const basePath = `locale.lumenLanguage.stories.${asset.id}`;
    stories.push({
      ...asset,
      title: appConfig.translate(`${basePath}.title`),
      eyebrow: appConfig.translate(`${basePath}.eyebrow`),
      description: appConfig.translate(`${basePath}.description`),
      detail: appConfig.translate(`${basePath}.detail`),
      duration: appConfig.translate(`${basePath}.duration`),
    });
  }
  return stories;
}

export function buildLumenLanguageRows(
  appConfig: IAppConfig,
  locale: LumenLanguageLocale,
  readingDirection: LumenLanguageReadingDirection
): ICollectionViewDataSourceRow[] {
  const cellSettingsKey = getLumenLanguageStoryCellStyleKey(locale);
  const items = getLumenLanguageStories(appConfig, locale).map((story) => ({
    ...story,
    cellSettingsKey,
  }));
  return [{
    id: `lumen-language-stories-${locale}`,
    // Registered by registerLumenLanguageStyles at runtime.
    // eslint-disable-next-line @hosanna-eslint/app-config-style-key-valid
    settingsKey: 'rows.lumenLanguageStories',
    settingsOverrides: { readingDirection } as Partial<ICollectionViewRowSettings> & {
        readingDirection: LumenLanguageReadingDirection;
      },
    data: {},
    items,
  }];
}

export function findLumenLanguageStory(
  appConfig: IAppConfig,
  locale: LumenLanguageLocale,
  storyId: LumenLanguageStoryId
): LumenLanguageStory {
  const stories = getLumenLanguageStories(appConfig, locale);
  for (const story of stories) {
    if (story.id === storyId) {
      return story;
    }
  }
  return stories[0];
}
