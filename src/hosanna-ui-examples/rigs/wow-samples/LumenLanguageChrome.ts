import { IComboBoxItem } from '@hs-src/hosanna-ui/hosanna-api';
import { ComboBox, ComboBoxEvent } from '@hs-src/hosanna-ui/views/controls/ComboBox/ComboBox';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { IAppConfig } from '@hs-src/hosanna-ui/views/lib/AppConfig';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import {
  getLumenLanguageFonts,
  getLumenLanguageLocaleIndex,
  LumenLanguageLocale,
} from './LumenLanguageContent';

const LANGUAGE_ITEMS: IComboBoxItem[] = [
  { label: 'English', value: 'en' },
  { label: 'Japanese', value: 'ja' },
  { label: 'Arabic', value: 'ar' },
  { label: 'Spanish', value: 'es' },
];

export function buildLumenLanguageTopBar(options: {
  appConfig: IAppConfig;
  locale: LumenLanguageLocale;
  selectorId: string;
  nextFocusDownId: string;
  onSelectionChange: (event: ComboBoxEvent) => void;
}): ViewStruct<ViewState> {
  const { appConfig, locale } = options;
  const fonts = getLumenLanguageFonts(locale);
  const menuKeys = locale === 'ar'
    ? ['journal', 'stories', 'home']
    : ['home', 'stories', 'journal'];
  const selectedIndex = getLumenLanguageLocaleIndex(locale);

  return Group([
    Rectangle({
      color: '#FFFDF8',
      width: 1920,
      height: 104,
    }),
    Rectangle({
      color: '#E9DDC8',
      width: 1760,
      height: 2,
      translation: [80, 102],
    }),
    Label({
      text: appConfig.get<string>('locale.lumenLanguage.brand'),
      fontKey: fonts.heading,
      color: '#24332D',
      width: 300,
      height: 54,
      translation: [80, 28],
    }),
    HGroup(menuKeys.map((key) => Label({
      id: `lumenLanguageMenu_${key}`,
      text: appConfig.get<string>(`locale.lumenLanguage.nav.${key}`),
      fontKey: fonts.small,
      color: key === 'stories' ? '#E26345' : '#5C6B64',
      width: 145,
      height: 42,
      horizontalAlignment: locale === 'ar' ? 'right' : 'left',
      verticalAlignment: 'center',
    })))
      .itemSpacing(24)
      .translation([locale === 'ar' ? 745 : 405, 32]),
    Label({
      text: appConfig.get<string>('locale.lumenLanguage.languageLabel'),
      fontKey: fonts.small,
      color: '#6C766F',
      width: 170,
      height: 30,
      horizontalAlignment: 'right',
      translation: [1340, 18],
    }),
    ComboBox({
      id: options.selectorId,
      width: 300,
      height: 58,
      selectedIndex,
      items: LANGUAGE_ITEMS,
      maxVisibleItems: LANGUAGE_ITEMS.length,
      styleKey: 'controls.ComboBox.lumenLanguage',
      isDropdownOpen: false,
      translation: [1530, 24],
    })
      .onSelectionChange(options.onSelectionChange)
      .nextFocusMap({ down: options.nextFocusDownId }),
  ]);
}
