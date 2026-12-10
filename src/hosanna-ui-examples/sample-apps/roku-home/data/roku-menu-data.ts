export enum PanelType {
  Menu = 'menu',
  Grid = 'grid',
  Detail = 'detail',
  Home = 'home',
}

export enum PanelDirection {
  Left = 'left',
  Right = 'right',
}

export interface IRokuMenuNode {
  id: string;
  label: string;
  move: boolean;
  panelType: PanelType;
  children?: IRokuMenuNode[];
  data?: Record<string, unknown>;
}

export interface IRokuAppItem {
  id: string;
  title: string;
  imageUri: string;
  color?: string;
}

export interface IRokuContentItem {
  id: string;
  title: string;
  imageUri: string;
  description?: string;
  subtitle?: string;
}

export const ROKU_MENU_TREE: IRokuMenuNode[] = [
  {
    id: 'home',
    label: 'Home',
    move: false,
    panelType: PanelType.Home,
  },
  {
    id: 'liveTV',
    label: 'Live TV',
    move: false,
    panelType: PanelType.Grid,
  },
  {
    id: 'featuredFree',
    label: 'Featured Free',
    move: false,
    panelType: PanelType.Grid,
  },
  {
    id: 'sports',
    label: 'Sports',
    move: false,
    panelType: PanelType.Grid,
  },
  {
    id: 'subscriptions',
    label: 'Subscriptions',
    move: false,
    panelType: PanelType.Grid,
  },
  {
    id: 'whatToWatch',
    label: 'What to Watch',
    move: false,
    panelType: PanelType.Grid,
  },
  {
    id: 'dailyTrivia',
    label: 'Daily Trivia',
    move: false,
    panelType: PanelType.Detail,
  },
  {
    id: 'streamingStore',
    label: 'Streaming Store',
    move: false,
    panelType: PanelType.Grid,
  },
  {
    id: 'settings',
    label: 'Settings',
    move: true,
    panelType: PanelType.Menu,
    children: [
      {
        id: 'theme',
        label: 'Theme',
        move: true,
        panelType: PanelType.Menu,
        children: [
          { id: 'wallpapers', label: 'Wallpapers', move: false, panelType: PanelType.Grid },
          { id: 'screensavers', label: 'Screensavers', move: false, panelType: PanelType.Grid },
          { id: 'seasonalWallpapers', label: 'Seasonal wallpapers', move: false, panelType: PanelType.Detail },
          { id: 'sponsoredWallpapers', label: 'Sponsored wallpapers', move: false, panelType: PanelType.Detail },
          { id: 'wallpaperAnimations', label: 'Wallpaper animations', move: false, panelType: PanelType.Detail },
          { id: 'screensaverStartTime', label: 'Screensaver start time', move: false, panelType: PanelType.Detail },
          { id: 'restoreDefaultTheme', label: 'Restore default theme', move: false, panelType: PanelType.Detail },
        ],
      },
      { id: 'displayType', label: 'Display type', move: false, panelType: PanelType.Detail },
      { id: 'accessibility', label: 'Accessibility', move: false, panelType: PanelType.Detail },
      { id: 'audio', label: 'Audio', move: false, panelType: PanelType.Detail },
      { id: 'homeScreen', label: 'Home screen', move: false, panelType: PanelType.Detail },
      { id: 'paymentMethod', label: 'Payment method', move: false, panelType: PanelType.Detail },
      { id: 'airplay', label: 'Apple AirPlay and HomeKit', move: false, panelType: PanelType.Detail },
      { id: 'legalNotices', label: 'Legal notices', move: false, panelType: PanelType.Detail },
      { id: 'privacy', label: 'Privacy', move: false, panelType: PanelType.Detail },
      {
        id: 'system',
        label: 'System',
        move: true,
        panelType: PanelType.Menu,
        children: [
          { id: 'systemInfo', label: 'System info', move: false, panelType: PanelType.Detail },
          { id: 'power', label: 'Power', move: false, panelType: PanelType.Detail },
          { id: 'time', label: 'Time', move: false, panelType: PanelType.Detail },
          { id: 'language', label: 'Language', move: false, panelType: PanelType.Detail },
          { id: 'advancedSettings', label: 'Advanced system settings', move: false, panelType: PanelType.Detail },
        ],
      },
      {
        id: 'network',
        label: 'Network',
        move: true,
        panelType: PanelType.Menu,
        children: [
          { id: 'networkStatus', label: 'Network status', move: false, panelType: PanelType.Detail },
          { id: 'setupConnection', label: 'Set up connection', move: false, panelType: PanelType.Detail },
          { id: 'bandwidthSaver', label: 'Bandwidth saver', move: false, panelType: PanelType.Detail },
        ],
      },
    ],
  },
];
