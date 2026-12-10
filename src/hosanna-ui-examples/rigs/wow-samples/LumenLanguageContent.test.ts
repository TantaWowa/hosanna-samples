import { describe, expect, it } from 'vitest';
import { IAppConfig } from '@hs-src/hosanna-ui/views/lib/AppConfig';
import { LumenLanguageReadingDirection } from './LumenLanguageCompatibility';
import {
  buildLumenLanguageRows,
  getLumenLanguageLocaleIndex,
  normalizeLumenLanguageLocale,
  resolveLumenLanguageHeroLayout,
} from './LumenLanguageContent';

describe('LumenLanguageContent', () => {
  it('uses locale-aware wide hero breakpoints', () => {
    expect(resolveLumenLanguageHeroLayout('en', 1920)).toMatchObject({
      breakpoint: 'ltr',
      usesVerticalText: false,
      textAlignment: 'left',
    });
    expect(resolveLumenLanguageHeroLayout('ar', 1920)).toMatchObject({
      breakpoint: 'rtl',
      usesVerticalText: false,
      textAlignment: 'right',
    });
    expect(resolveLumenLanguageHeroLayout('ja', 1920)).toMatchObject({
      breakpoint: 'ja-vertical',
      usesVerticalText: true,
    });
  });

  it('falls back to a horizontal title below the hero width breakpoint', () => {
    expect(resolveLumenLanguageHeroLayout('ja', 1280)).toMatchObject({
      breakpoint: 'compact',
      usesVerticalText: false,
    });
  });

  it('normalizes language-region tags and unsupported locales', () => {
    expect(normalizeLumenLanguageLocale('ar-SA')).toBe('ar');
    expect(normalizeLumenLanguageLocale('ja-JP')).toBe('ja');
    expect(normalizeLumenLanguageLocale('fr-FR')).toBe('en');
  });

  it('finds language selector indices without Roku-incompatible array operations', () => {
    expect([
      getLumenLanguageLocaleIndex('en'),
      getLumenLanguageLocaleIndex('ja'),
      getLumenLanguageLocaleIndex('ar'),
      getLumenLanguageLocaleIndex('es'),
    ]).toEqual([0, 1, 2, 3]);
  });

  it('builds an RTL row with RTL cell layout without placing vertical text in cells', () => {
    const appConfig = {
      get: (path: string) => path,
      translate: (path: string) => path,
    } as IAppConfig;
    const rows = buildLumenLanguageRows(
      appConfig,
      'ar',
      LumenLanguageReadingDirection.RightToLeft
    );

    expect(rows).toHaveLength(1);
    expect(rows[0].settingsOverrides?.readingDirection).toBe(
      LumenLanguageReadingDirection.RightToLeft
    );
    expect(rows[0].items).toHaveLength(4);
    expect(rows[0].items.every((item) => item.cellSettingsKey === 'cells.lumenLanguageCardRtl')).toBe(true);
    expect(JSON.stringify(rows[0])).not.toContain('VerticalText');
  });
});
