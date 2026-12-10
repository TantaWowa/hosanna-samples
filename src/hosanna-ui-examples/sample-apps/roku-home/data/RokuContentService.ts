import { IRokuAppItem, IRokuContentItem } from './roku-menu-data';

const APP_COLORS = [
  '#CC0000', '#E50914', '#1CE783', '#0057e7', '#FC4C02',
  '#6441A4', '#00A8E1', '#FF6600', '#1DB954', '#A020F0',
  '#FFD700', '#00CED1', '#FF1493', '#4B0082', '#FF4500',
];

export class RokuContentService {
  getHomeApps(): IRokuAppItem[] {
    return [
      { id: 'youtube', title: 'YouTube', imageUri: '', color: '#CC0000' },
      { id: 'happyKids', title: 'HappyKids', imageUri: '', color: '#FF6600' },
      { id: 'daylight', title: 'Daylight', imageUri: '', color: '#0057e7' },
      { id: 'disney', title: 'Disney+', imageUri: '', color: '#1A1D29' },
      { id: 'espn', title: 'ESPN', imageUri: '', color: '#CC0000' },
      { id: 'hulu', title: 'Hulu', imageUri: '', color: '#1CE783' },
      { id: 'netflix', title: 'Netflix', imageUri: '', color: '#E50914' },
      { id: 'prime', title: 'Prime Video', imageUri: '', color: '#00A8E1' },
      { id: 'pandora', title: 'Pandora', imageUri: '', color: '#3668FF' },
      { id: 'appleTV', title: 'Apple TV+', imageUri: '', color: '#333333' },
      { id: 'plex', title: 'Plex', imageUri: '', color: '#E5A00D' },
      { id: 'cnet', title: 'CNET', imageUri: '', color: '#CC0000' },
      { id: 'sciFi', title: 'Fawesome Sci-Fi', imageUri: '', color: '#0C2340' },
      { id: 'filmFestival', title: 'Film Festival', imageUri: '', color: '#2C3E50' },
      { id: 'tennisTV', title: 'Tennis TV', imageUri: '', color: '#00695C' },
      { id: 'roku', title: 'The Hosanna Channel', imageUri: '', color: '#6C3BAA' },
    ];
  }

  getTopPicks(): IRokuContentItem[] {
    return [
      { id: 'pick1', title: 'Escape Room', imageUri: '', description: 'Six strangers find themselves in circumstances beyond their control.' },
      { id: 'pick2', title: 'Now You See Me', imageUri: '', description: 'An FBI agent tracks a team of illusionists.' },
      { id: 'pick3', title: 'Now You See Me 2', imageUri: '', description: 'The Four Horsemen resurface and perform a comeback show.' },
      { id: 'pick4', title: 'Into the Badlands', imageUri: '', description: 'A warrior and a boy journey through a dangerous land.' },
    ];
  }

  getWallpapers(): IRokuContentItem[] {
    return [
      { id: 'wp_default', title: 'Hosanna', imageUri: '', description: 'The default Hosanna experience.', subtitle: 'Default' },
      { id: 'wp_graphene', title: 'Graphene', imageUri: '', description: 'This sleek, sophisticated theme is perfect for those that just want to keep things simple.', subtitle: 'Developer: Hosanna' },
      { id: 'wp_decaf', title: 'Decaf', imageUri: '', description: 'Curl up with a blanket and this cappuccino theme for cozy streaming.', subtitle: 'Developer: Hosanna' },
      { id: 'wp_nebula', title: 'Nebula', imageUri: '', description: 'Explore the cosmos with this deep space wallpaper.', subtitle: 'Developer: Hosanna' },
      { id: 'wp_sakura', title: 'Sakura', imageUri: '', description: 'Cherry blossoms for a peaceful streaming experience.', subtitle: 'Developer: Hosanna' },
      { id: 'wp_lantern', title: 'Lantern Festival', imageUri: '', description: 'Celebrate with this festive lantern-lit theme.', subtitle: 'Developer: Hosanna' },
    ];
  }

  getStreamingChannels(): IRokuAppItem[] {
    const channels: IRokuAppItem[] = [];
    const names = [
      'Pluto TV', 'Tubi', 'Peacock', 'Crackle', 'Vudu',
      'Kanopy', 'Shudder', 'BritBox', 'Acorn TV', 'CuriosityStream',
      'Mubi', 'North Star Films',
    ];
    for (let i = 0; i < names.length; i++) {
      channels.push({
        id: `channel_${i}`,
        title: names[i],
        imageUri: '',
        color: APP_COLORS[i % APP_COLORS.length],
      });
    }
    return channels;
  }

  getGridItemsForNode(nodeId: string): IRokuContentItem[] {
    switch (nodeId) {
      case 'wallpapers':
        return this.getWallpapers();
      case 'screensavers':
        return [
          { id: 'ss_aquatic', title: 'Aquatic Life', imageUri: '', description: 'Relaxing underwater scenes.' },
          { id: 'ss_fireplace', title: 'Fireplace', imageUri: '', description: 'A cozy crackling fireplace.' },
          { id: 'ss_nature', title: 'Nature Scenes', imageUri: '', description: 'Beautiful landscapes from around the world.' },
        ];
      default:
        return this.getGenericGridItems(nodeId);
    }
  }

  private getGenericGridItems(category: string): IRokuContentItem[] {
    const items: IRokuContentItem[] = [];
    for (let i = 0; i < 9; i++) {
      items.push({
        id: `${category}_item_${i}`,
        title: `${category} Item ${i + 1}`,
        imageUri: '',
        description: `Description for ${category} item ${i + 1}`,
      });
    }
    return items;
  }
}
