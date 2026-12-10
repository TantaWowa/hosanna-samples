import { AppConfig } from '@hs-src/hosanna-ui/views/lib/AppConfig';

let didRegisterLumenLanguageStyles = false;

export function registerLumenLanguageStyles(appConfig: AppConfig): void {
  if (didRegisterLumenLanguageStyles) {
    return;
  }
  didRegisterLumenLanguageStyles = true;

  appConfig.set('headerComponents', {
    lumenLanguageSection: {
      $supportsDataMap: true,
      views: {
        base: [
          // The page renders the localized section title and metadata above
          // the CollectionView. This supplementary view only supplies the
          // deliberate 76pt spacer and the rule above the card shelf.
          {
            id: 'divider',
            subType: 'Rectangle',
            color: '#E8DAC3',
            width: 1736,
            height: 2,
            translation: [92, 58],
          },
        ],
      },
    },
  }, true);

  appConfig.set('rows', {
    lumenLanguageStories: {
      rowType: 'HorizontalRow',
      useMixedCellStyleKeys: true,
      focusSettings: {
        hideFocusIndicator: true,
        indicatorImageUri: '',
        focusedScale: 1.035,
        horizAnimSettings: 'hybrid',
        vertAnimSettings: 'fixed',
      },
      headerSettings: {
        headerAppearance: 'onTop',
        headerComponent: 'headerComponents.lumenLanguageSection',
        height: 76,
        labelOffset: [0, 0],
      },
      // Leave enough vertical clearance for the 1.035 focused scale. Without
      // this inset the first row expands above the CollectionView clipping
      // rect and its top focus edge is cut off.
      contentOffset: [92, 8],
      cellSize: [400, 300],
      height: 386,
      spacing: 28,
      screenPosition: [0, 0],
      viewportWidth: 1920,
      floatingFocusAreaWidth: 1740,
      // Registered in the cells object below at runtime.
      // eslint-disable-next-line @hosanna-eslint/app-config-style-key-valid
      cellSettingsKey: 'cells.lumenLanguageCardLtr',
    },
    
    
  }, true);

  appConfig.set('cells', {
    lumenLanguageCardLtr: createCardStyle(
      'left',
      'pkg:/assets/fonts/lumen-language/Nunito-LumenLanguage.ttf,18',
      'pkg:/assets/fonts/lumen-language/Nunito-LumenLanguage.ttf,24'
    ),
    lumenLanguageCardRtl: createCardStyle(
      'right',
      'pkg:/assets/fonts/lumen-language/NotoSansArabic-LumenLanguage.ttf,18',
      'pkg:/assets/fonts/lumen-language/NotoSansArabic-LumenLanguage.ttf,24'
    ),
    lumenLanguageCardJapanese: createCardStyle(
      'left',
      'pkg:/assets/fonts/lumen-language/NotoSansCJKjp-LumenLanguage.otf,18',
      'pkg:/assets/fonts/lumen-language/NotoSansCJKjp-LumenLanguage.otf,24',
      true
    ),
    
    
    
    
    
    
  }, true);
  appConfig.resetCache();
}

function createCardStyle(
  horizontalAlignment: 'left' | 'right',
  smallFontKey: string,
  titleFontKey: string,
  isJapanese = false
): Record<string, unknown> {
  return {
    $supportsDataMap: true,
    views: {
      base: [
        {
          id: 'shadow',
          subType: 'Rectangle',
          width: 388,
          height: 274,
          color: '#24423B',
          opacity: 0.08,
          cornerRadius: 22,
          translation: [10, 10],
        },
        {
          id: 'focusBorder',
          subType: 'Rectangle',
          width: 400,
          height: 286,
          color: '${data.accentColor}',
          opacity: 0.18,
          cornerRadius: 24,
        },
        {
          id: 'cardBase',
          subType: 'Rectangle',
          width: 388,
          height: 274,
          color: '#FFFDF8',
          cornerRadius: 18,
          translation: [6, 6],
        },
        {
          id: 'poster',
          subType: 'Poster',
          loadSync: true,
          loadDisplayMode: 'ScaleToFill',
          loadWidth: 388,
          loadHeight: 208,
          width: 388,
          height: 208,
          uri: '${data.imageUrl}',
          cornerRadius: 18,
          translation: [6, 6],
        },
        {
          id: 'eyebrow',
          subType: 'Label',
          text: '${data.eyebrow}',
          // eslint-disable-next-line @hosanna-eslint/app-config-style-key-valid
          fontKey: smallFontKey,
          color: '${data.accentColor}',
          width: 348,
          height: 28,
          horizAlign: horizontalAlignment,
          translation: [26, 214],
        },
        {
          id: 'title',
          subType: 'Label',
          text: '${data.title}',
          // eslint-disable-next-line @hosanna-eslint/app-config-style-key-valid
          fontKey: titleFontKey,
          color: '#24332D',
          width: 348,
          height: isJapanese ? 36 : 34,
          horizAlign: horizontalAlignment,
          translation: [26, 244],
        },
        {
          id: 'focusAccent',
          subType: 'Rectangle',
          width: 388,
          height: 6,
          color: '${data.accentColor}',
          opacity: 0,
          translation: [6, 280],
        },
      ],
      normal: {
        shadow: { opacity: 0.08 },
        focusBorder: { opacity: 0.18 },
        poster: { opacity: 0.9 },
        focusAccent: { opacity: 0 },
      },
      focused: {
        shadow: { opacity: 0.18 },
        focusBorder: { opacity: 1 },
        poster: { opacity: 1 },
        focusAccent: { opacity: 1 },
      },
    },
  };
}
