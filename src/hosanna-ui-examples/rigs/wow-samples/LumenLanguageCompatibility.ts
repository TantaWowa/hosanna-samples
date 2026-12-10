import type { IAppConfig } from '@hs-src/hosanna-ui/views/lib/AppConfig';
import type { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';

export const LumenLanguageReadingDirection = {
  LeftToRight: 'ltr',
  RightToLeft: 'rtl',
} as const;

export type LumenLanguageReadingDirection =
  typeof LumenLanguageReadingDirection[keyof typeof LumenLanguageReadingDirection];

export interface LumenLanguageLocaleChangeEvent {
  locale: string;
}

interface LocaleAwareAppConfig {
  getLocale?: () => string;
  getReadingDirection?: () => LumenLanguageReadingDirection;
  subscribeLocaleChanges?: (
    handler: (event: LumenLanguageLocaleChangeEvent) => void
  ) => number;
  unsubscribeLocaleChanges?: (subscriptionId: number) => void;
}

function getLocaleAwareAppConfig(appConfig: IAppConfig): LocaleAwareAppConfig {
  return appConfig as unknown as LocaleAwareAppConfig;
}

export function getLumenLanguageLocale(
  appConfig: IAppConfig,
  fallbackLocale: string
): string {
  const localeAwareConfig = getLocaleAwareAppConfig(appConfig);
  if (localeAwareConfig.getLocale) {
    return localeAwareConfig.getLocale();
  }
  return fallbackLocale;
}

export function getLumenLanguageReadingDirection(
  appConfig: IAppConfig,
  locale: string
): LumenLanguageReadingDirection {
  const localeAwareConfig = getLocaleAwareAppConfig(appConfig);
  if (localeAwareConfig.getReadingDirection) {
    return localeAwareConfig.getReadingDirection();
  }
  return locale.toLowerCase().split('-')[0] === 'ar'
    ? LumenLanguageReadingDirection.RightToLeft
    : LumenLanguageReadingDirection.LeftToRight;
}

export function subscribeToLumenLanguageLocaleChanges(
  appConfig: IAppConfig,
  handler: (event: LumenLanguageLocaleChangeEvent) => void
): number {
  const localeAwareConfig = getLocaleAwareAppConfig(appConfig);
  if (!localeAwareConfig.subscribeLocaleChanges) {
    return 0;
  }
  return localeAwareConfig.subscribeLocaleChanges(handler);
}

export function unsubscribeFromLumenLanguageLocaleChanges(
  appConfig: IAppConfig,
  subscriptionId: number
): void {
  const localeAwareConfig = getLocaleAwareAppConfig(appConfig);
  if (localeAwareConfig.unsubscribeLocaleChanges) {
    localeAwareConfig.unsubscribeLocaleChanges(subscriptionId);
  }
}

/**
 * Keeps the Japanese editorial title vertical when the installed framework
 * predates the reusable VerticalText primitive.
 */
export function buildLumenLanguageVerticalHeroTitle(options: {
  idPrefix: string;
  text: string;
  fontKey: string;
  color: string;
  translation: [number, number];
  cellSize: [number, number];
  glyphSpacing: number;
  columnSpacing: number;
  maxGlyphsPerColumn: number;
}): ViewStruct<ViewState>[] {
  const views: ViewStruct<ViewState>[] = [];
  const glyphCount = options.text.length;
  const columnCount = Math.max(
    1,
    Math.ceil(glyphCount / options.maxGlyphsPerColumn)
  );
  for (let glyphIndex = 0; glyphIndex < glyphCount; glyphIndex++) {
    const column = Math.floor(glyphIndex / options.maxGlyphsPerColumn);
    const row = glyphIndex % options.maxGlyphsPerColumn;
    const physicalColumn = columnCount - 1 - column;
    views.push(Label({
      id: `${options.idPrefix}_${glyphIndex}`,
      text: options.text.charAt(glyphIndex),
      fontKey: options.fontKey,
      color: options.color,
      width: options.cellSize[0],
      height: options.cellSize[1],
      maxLines: 1,
      wrap: false,
      horizontalAlignment: 'center',
      verticalAlignment: 'center',
      translation: [
        options.translation[0]
          + physicalColumn * (options.cellSize[0] + options.columnSpacing),
        options.translation[1]
          + row * (options.cellSize[1] + options.glyphSpacing),
      ],
    }));
  }
  return views;
}
