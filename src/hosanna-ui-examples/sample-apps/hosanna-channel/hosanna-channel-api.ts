/**
 * Types and interfaces for the Hosanna Channel clone sample app.
 */

import type { ICollectionViewDataSourceRow } from '@hs-src/hosanna-list/CollectionViewAPI';

/** Skeleton rectangle color for loading placeholders (legacy, used when Image unavailable). */
export const HOSANNA_CHANNEL_SKELETON_COLOR = '#652f9f';

/** 9-patch skeleton gradient image: light purple bottom-left → dark purple top-right. */
export const HOSANNA_CHANNEL_SKELETON_IMAGE_URI = 'pkg:/assets/images/hosanna-channel/skeleton-gradient.9.png';

/** CollectionView animation durations (ms) - faster for snappier feel */
export const HOSANNA_CHANNEL_BASE_ANIM_DURATION = 120;
export const HOSANNA_CHANNEL_FAST_SCROLL_DURATION = 60;

export enum ViewDataState {
  None = 'none',
  Loading = 'loading',
  Loaded = 'loaded',
  Error = 'error',
  LoadingMore = 'loadingMore',
  Empty = 'empty',
  Initialized = 'initialized',
}

/** Async command IDs - must match HosannaChannelContentService @command names */
export const HosannaChannelCommands = {
  LoadPageContent: 'HosannaChannel.LoadPageContent',
  LoadMoviesMore: 'HosannaChannel.LoadMoviesMore',
  Search: 'HosannaChannel.Search',
} as const;

export enum HosannaChannelPageType {
  Search = 'search',
  Home = 'home',
  Movies = 'movies',
  TVSeries = 'tvSeries',
  LiveTV = 'liveTV',
  Premium = 'premium',
  FreeTV = 'freeTV',
  Categories = 'categories',
}

export type HosannaChannelTabId = HosannaChannelPageType | string;

/** Badge overlay types for content items */
export type HosannaChannelBadge = 'On Now' | 'New' | '$';

/** Content item for rows (movie, TV show, live channel, etc.) */
export interface IHosannaChannelItem {
  id: string;
  contentId: string;
  title: string;
  imageUrl?: string;
  badge?: HosannaChannelBadge;
  /** For details screen: year, rating, runtime */
  year?: number;
  rating?: string;
  runtime?: string;
  /** Cast names */
  cast?: string[];
  /** Short description/synopsis */
  shortDescription?: string;
  /** Genre tags */
  genres?: string[];
  /** Awards text (e.g. "4 OSCAR Wins") */
  awards?: string;
  /** Content type: movie, series, live, etc. */
  contentType?: 'movie' | 'series' | 'live' | 'category';
  /** Show "Live TV" label overlay (for hero cell) */
  showLiveTVLabel?: boolean;
}

/** Row data structure for CollectionView */
export interface IHosannaChannelRowData {
  label: string;
  items: IHosannaChannelItem[];
}

/** Response from LoadPageContent async command */
export interface IHosannaChannelPageData {
  rows: ICollectionViewDataSourceRow[];
}

/** Response from LoadMoviesMore async command - rows to append, keyed by skeleton row id for replacement */
export interface IHosannaChannelPageDataLoadMore {
  /** Rows with real data; each row.id matches a skeleton row that was appended. */
  rows: ICollectionViewDataSourceRow[];
  /** Offset used (for debugging). */
  offset: number;
}

/** Response from Search async command */
export interface IHosannaChannelSearchData {
  rows: ICollectionViewDataSourceRow[];
  query: string;
  /** Suggested search terms for pill buttons (e.g. "+thin man movies") */
  suggestions?: string[];
}

/** Full item details for the details screen */
export interface IHosannaChannelItemDetails extends IHosannaChannelItem {
  /** Hero/background image URL */
  heroImageUrl?: string;
  /** Subscription provider (for example, Example+) */
  subscriptionProvider?: string;
  /** Provider logo image URL */
  providerLogoUrl?: string;
  /** Price text (e.g. "From $8.99/month") */
  subscriptionPrice?: string;
  /** Related content IDs for "You May Also Like" */
  relatedContentIds?: string[];
}
