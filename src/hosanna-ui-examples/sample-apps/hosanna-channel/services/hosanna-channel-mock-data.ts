/**
 * Mock data for the Hosanna Channel clone.
 * Uses direct unsigned placeholder image URLs so Roku Poster nodes can load them without redirects.
 */

import type { ICollectionViewDataSourceRow, ILoadingItem } from '@hs-src/hosanna-list/CollectionViewAPI';
import type { IHosannaChannelItem, IHosannaChannelItemDetails } from '../hosanna-channel-api';
import { HosannaChannelPageType } from '../hosanna-channel-api';


let rowIndex = 0;

/**
 * Direct placeholder image URLs keyed by "movie{id}".
 * Roku Poster nodes cannot follow HTTP 302 redirects, so these URLs return images directly.
 * Landscape (540x300) for standard tiles, portrait (220x330) for portrait tiles.
 */
const POSTER_URLS_540x300: string[] = [
  '', // index 0 unused
  'https://placehold.co/540x300/png?text=Sample+75',
  'https://placehold.co/540x300/png?text=Sample+419',
  'https://placehold.co/540x300/png?text=Sample+1057',
  'https://placehold.co/540x300/png?text=Sample+491',
  'https://placehold.co/540x300/png?text=Sample+973',
  'https://placehold.co/540x300/png?text=Sample+842',
  'https://placehold.co/540x300/png?text=Sample+551',
  'https://placehold.co/540x300/png?text=Sample+1075',
  'https://placehold.co/540x300/png?text=Sample+1025',
  'https://placehold.co/540x300/png?text=Sample+194',
  'https://placehold.co/540x300/png?text=Sample+835',
  'https://placehold.co/540x300/png?text=Sample+108',
  'https://placehold.co/540x300/png?text=Sample+241',
  'https://placehold.co/540x300/png?text=Sample+222',
  'https://placehold.co/540x300/png?text=Sample+85',
  'https://placehold.co/540x300/png?text=Sample+992',
  'https://placehold.co/540x300/png?text=Sample+63',
  'https://placehold.co/540x300/png?text=Sample+176',
  'https://placehold.co/540x300/png?text=Sample+110',
  'https://placehold.co/540x300/png?text=Sample+341',
  'https://placehold.co/540x300/png?text=Sample+521',
  'https://placehold.co/540x300/png?text=Sample+272',
  'https://placehold.co/540x300/png?text=Sample+288',
  'https://placehold.co/540x300/png?text=Sample+738',
  'https://placehold.co/540x300/png?text=Sample+960',
  'https://placehold.co/540x300/png?text=Sample+77',
  'https://placehold.co/540x300/png?text=Sample+208',
  'https://placehold.co/540x300/png?text=Sample+782',
  'https://placehold.co/540x300/png?text=Sample+211',
  'https://placehold.co/540x300/png?text=Sample+637',
];

const POSTER_URLS_220x330: string[] = [
  '', // index 0 unused
  'https://placehold.co/220x330/png?text=Sample+75',
  'https://placehold.co/220x330/png?text=Sample+419',
  'https://placehold.co/220x330/png?text=Sample+1057',
  'https://placehold.co/220x330/png?text=Sample+491',
  'https://placehold.co/220x330/png?text=Sample+973',
  'https://placehold.co/220x330/png?text=Sample+842',
  'https://placehold.co/220x330/png?text=Sample+551',
  'https://placehold.co/220x330/png?text=Sample+1075',
  'https://placehold.co/220x330/png?text=Sample+210',
  'https://placehold.co/220x330/png?text=Sample+194',
  'https://placehold.co/220x330/png?text=Sample+835',
  'https://placehold.co/220x330/png?text=Sample+108',
  'https://placehold.co/220x330/png?text=Sample+241',
  'https://placehold.co/220x330/png?text=Sample+222',
  'https://placehold.co/220x330/png?text=Sample+85',
  'https://placehold.co/220x330/png?text=Sample+1025',
  'https://placehold.co/220x330/png?text=Sample+63',
  'https://placehold.co/220x330/png?text=Sample+176',
  'https://placehold.co/220x330/png?text=Sample+110',
  'https://placehold.co/220x330/png?text=Sample+341',
  'https://placehold.co/220x330/png?text=Sample+521',
  'https://placehold.co/220x330/png?text=Sample+272',
  'https://placehold.co/220x330/png?text=Sample+288',
  'https://placehold.co/220x330/png?text=Sample+738',
  'https://placehold.co/220x330/png?text=Sample+960',
  'https://placehold.co/220x330/png?text=Sample+77',
  'https://placehold.co/220x330/png?text=Sample+208',
  'https://placehold.co/220x330/png?text=Sample+782',
  'https://placehold.co/220x330/png?text=Sample+211',
  'https://placehold.co/220x330/png?text=Sample+637',
];

const CATEGORY_BG_URLS: Record<string, string> = {
  'oscars': 'https://placehold.co/600x400/png?text=Sample+1051',
  'hosanna-originals': 'https://placehold.co/600x400/png?text=Sample+922',
  'snl': 'https://placehold.co/600x400/png?text=Sample+63',
  'sports': 'https://placehold.co/600x400/png?text=Sample+625',
  'kids': 'https://placehold.co/600x400/png?text=Sample+909',
  'latino': 'https://placehold.co/600x400/png?text=Sample+350',
  'now-playing': 'https://placehold.co/600x400/png?text=Sample+69',
  'tonight-show': 'https://placehold.co/600x400/png?text=Sample+337',
  'late-night': 'https://placehold.co/600x400/png?text=Sample+735',
  'music': 'https://placehold.co/600x400/png?text=Sample+122',
  'reality': 'https://placehold.co/600x400/png?text=Sample+703',
  'action': 'https://placehold.co/600x400/png?text=Sample+271',
};

const poster = (id: number) => {
  if (id >= 1 && id < POSTER_URLS_540x300.length) return POSTER_URLS_540x300[id];
  return POSTER_URLS_540x300[1];
};
const heroBg = (_seed: string) =>
  'https://placehold.co/1920x1080/png?text=Sample+416';
const categoryBg = (seed: string) => {
  const url = CATEGORY_BG_URLS[seed];
  if (url != null && url !== '') return url;
  return CATEGORY_BG_URLS['oscars'];
};
const portraitPoster = (posterId: number) => {
  if (posterId >= 1 && posterId < POSTER_URLS_220x330.length) return POSTER_URLS_220x330[posterId];
  return POSTER_URLS_220x330[1];
};

/** Get poster ID (1-based) for an item from ALL_ITEMS. Uses for-loop for Roku/BrightScript compatibility. */
function getPosterId(item: IHosannaChannelItem): number {
  for (let i = 0; i < ALL_ITEMS.length; i++) {
    if (ALL_ITEMS[i].contentId === item.contentId) return i + 1;
  }
  return 1;
}

/** Clone item with portrait-sized poster for 220x330 tiles */
function withPortraitPoster(item: IHosannaChannelItem): IHosannaChannelItem {
  const o: IHosannaChannelItem = {
    id: item.id,
    contentId: item.contentId,
    title: item.title ?? '',
    shortDescription: item.shortDescription ?? '',
  };
  o.imageUrl = portraitPoster(getPosterId(item));
  if (item.badge) o.badge = item.badge;
  if (item.year != null) o.year = item.year;
  if (item.rating) o.rating = item.rating;
  if (item.runtime) o.runtime = item.runtime;
  if (item.cast) o.cast = item.cast;
  if (item.genres) o.genres = item.genres;
  if (item.contentType) o.contentType = item.contentType;
  return o;
}

/** Master pool of content items - real movie/TV titles with metadata */
const ALL_ITEMS: IHosannaChannelItem[] = [
  {
    id: 'item-1',
    contentId: 'no-country-for-old-men',
    title: 'No Country for Old Men',
    imageUrl: poster(1),
    badge: '$',
    year: 2007,
    rating: 'R',
    runtime: '2h 2m',
    cast: ['Tommy Lee Jones', 'Javier Bardem', 'Josh Brolin'],
    shortDescription: "From visionary directors, a hunter's discovery of a fortune sets off a violent chain reaction. He is pursued by a terrifyingly methodical assassin in this gripping, suspenseful thriller.",
    genres: ['Crime drama', 'Tense', 'Gripping', 'Unforgiving'],
    awards: '4 OSCAR Wins',
    contentType: 'movie',
  },
  {
    id: 'item-2',
    contentId: 'the-departed',
    title: 'The Departed',
    imageUrl: poster(2),
    badge: '$',
    year: 2006,
    rating: 'R',
    runtime: '2h 31m',
    cast: ['Leonardo DiCaprio', 'Matt Damon', 'Jack Nicholson'],
    shortDescription: 'An undercover cop and a mole in the police attempt to identify each other while infiltrating an Irish gang in Boston.',
    genres: ['Crime', 'Thriller', 'Drama'],
    contentType: 'movie',
  },
  {
    id: 'item-3',
    contentId: 'breaking-bad',
    title: 'Breaking Bad',
    imageUrl: poster(3),
    badge: 'On Now',
    year: 2008,
    rating: 'TV-MA',
    runtime: '5 seasons',
    cast: ['Bryan Cranston', 'Aaron Paul', 'Anna Gunn'],
    shortDescription: 'A high school chemistry teacher turned methamphetamine producer partners with a former student.',
    genres: ['Crime drama', 'Thriller', 'Dark'],
    contentType: 'series',
  },
  {
    id: 'item-4',
    contentId: 'stranger-things',
    title: 'Stranger Things',
    imageUrl: poster(4),
    badge: 'New',
    year: 2016,
    rating: 'TV-14',
    runtime: '4 seasons',
    cast: ['Millie Bobby Brown', 'Finn Wolfhard', 'Winona Ryder'],
    shortDescription: 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments and supernatural forces.',
    genres: ['Sci-Fi', 'Horror', 'Drama'],
    contentType: 'series',
  },
  {
    id: 'item-5',
    contentId: 'scary-movie',
    title: 'Scary Movie',
    imageUrl: poster(5),
    badge: 'On Now',
    year: 2000,
    rating: 'R',
    runtime: '1h 28m',
    cast: ['Anna Faris', 'Marlon Wayans', 'Shawn Wayans'],
    shortDescription: 'A parody of horror films where a group of teenagers find themselves being stalked by a masked killer.',
    genres: ['Comedy', 'Parody', 'Horror'],
    contentType: 'movie',
  },
  {
    id: 'item-6',
    contentId: 'grown-ups',
    title: 'Grown Ups',
    imageUrl: poster(6),
    badge: 'On Now',
    year: 2010,
    rating: 'PG-13',
    runtime: '1h 42m',
    cast: ['Adam Sandler', 'Kevin James', 'Chris Rock'],
    shortDescription: 'Five friends reunite for their basketball coach\'s funeral and spend the Fourth of July weekend together.',
    genres: ['Comedy', 'Family'],
    contentType: 'movie',
  },
  {
    id: 'item-7',
    contentId: 'nbc-news-now',
    title: 'NBC News Now',
    imageUrl: poster(7),
    badge: 'On Now',
    year: 2019,
    rating: 'TV-G',
    runtime: '24/7',
    cast: ['Lester Holt', 'Savannah Guthrie', 'Chuck Todd'],
    shortDescription: 'Streaming news channel with live coverage, breaking news, and in-depth reporting from NBC News.',
    genres: ['News', 'Live', 'Current Events'],
    contentType: 'live',
  },
  {
    id: 'item-8',
    contentId: 'fox-news-live',
    title: 'LIVE NOW FOX!',
    imageUrl: poster(8),
    badge: 'On Now',
    year: 1996,
    rating: 'TV-14',
    runtime: '24/7',
    cast: ['Tucker Carlson', 'Sean Hannity', 'Laura Ingraham'],
    shortDescription: 'Live news and opinion programming from Fox News Channel.',
    genres: ['News', 'Live', 'Opinion'],
    contentType: 'live',
  },
  {
    id: 'item-9',
    contentId: 'abc-news-live',
    title: 'ABC News Live',
    imageUrl: poster(9),
    badge: 'On Now',
    year: 2018,
    rating: 'TV-G',
    runtime: '24/7',
    cast: ['Linsey Davis', 'Whit Johnson', 'Eva Pilgrim'],
    shortDescription: 'ABC News streaming channel with live coverage and special reports.',
    genres: ['News', 'Live', 'Breaking News'],
    contentType: 'live',
  },
  {
    id: 'item-10',
    contentId: 'coraline',
    title: 'Coraline',
    imageUrl: poster(10),
    badge: 'New',
    year: 2009,
    rating: 'PG',
    runtime: '1h 40m',
    cast: ['Dakota Fanning', 'Teri Hatcher'],
    shortDescription: 'A young girl discovers an idealized parallel world behind a secret door, but it harbors dark secrets.',
    genres: ['Animation', 'Fantasy', 'Horror'],
    contentType: 'movie',
  },
  {
    id: 'item-11',
    contentId: 'ice-age',
    title: 'Ice Age',
    imageUrl: poster(11),
    badge: 'New',
    year: 2002,
    rating: 'PG',
    runtime: '1h 21m',
    cast: ['Ray Romano', 'John Leguizamo', 'Denis Leary'],
    shortDescription: 'A mammoth, a sloth, and a saber-toothed tiger must reunite a human baby with its tribe.',
    genres: ['Animation', 'Comedy', 'Family'],
    contentType: 'movie',
  },
  {
    id: 'item-12',
    contentId: 'soul-surfer',
    title: 'Soul Surfer',
    imageUrl: poster(12),
    badge: 'On Now',
    year: 2011,
    rating: 'PG',
    runtime: '1h 46m',
    cast: ['AnnaSophia Robb', 'Helen Hunt', 'Dennis Quaid'],
    shortDescription: 'A teenage surfer girl loses her arm in a shark attack and courageously returns to the sport.',
    genres: ['Biography', 'Drama', 'Sport'],
    contentType: 'movie',
  },
  {
    id: 'item-13',
    contentId: 'space-jam',
    title: 'Space Jam',
    imageUrl: poster(13),
    year: 1996,
    rating: 'PG',
    runtime: '1h 28m',
    cast: ['Michael Jordan', 'Bugs Bunny', 'Bill Murray'],
    shortDescription: 'Michael Jordan teams up with the Looney Tunes to win a basketball game against alien invaders.',
    genres: ['Animation', 'Comedy', 'Family', 'Sport'],
    contentType: 'movie',
  },
  {
    id: 'item-14',
    contentId: 'constantine',
    title: 'Constantine',
    imageUrl: poster(14),
    badge: '$',
    year: 2005,
    rating: 'R',
    runtime: '2h 1m',
    cast: ['Keanu Reeves', 'Rachel Weisz', 'Shia LaBeouf'],
    shortDescription: 'A supernatural exorcist and demon hunter battles to save humanity from hellish forces.',
    genres: ['Action', 'Fantasy', 'Horror'],
    contentType: 'movie',
  },
  {
    id: 'item-15',
    contentId: 'they-live',
    title: "They Live",
    imageUrl: poster(15),
    year: 1988,
    rating: 'R',
    runtime: '1h 34m',
    cast: ['Roddy Piper', 'Keith David', 'Meg Foster'],
    shortDescription: 'A drifter discovers that the ruling class are aliens concealing their appearance and controlling society.',
    genres: ['Sci-Fi', 'Action', 'Horror'],
    contentType: 'movie',
  },
  {
    id: 'item-16',
    contentId: 'grand-budapest-hotel',
    title: 'The Grand Budapest Hotel',
    imageUrl: poster(16),
    badge: '$',
    year: 2014,
    rating: 'R',
    runtime: '1h 39m',
    cast: ['Ralph Fiennes', 'Tony Revolori', 'Willem Dafoe'],
    shortDescription: 'The adventures of a legendary concierge at a famous European hotel between the wars.',
    genres: ['Comedy', 'Drama', 'Adventure'],
    contentType: 'movie',
  },
  {
    id: 'item-17',
    contentId: 'charlie-chocolate-factory',
    title: 'Charlie and the Chocolate Factory',
    imageUrl: poster(17),
    badge: '$',
    year: 2005,
    rating: 'PG',
    runtime: '1h 55m',
    cast: ['Johnny Depp', 'Freddie Highmore', 'Helena Bonham Carter'],
    shortDescription: 'A young boy wins a tour through the most magnificent chocolate factory in the world.',
    genres: ['Fantasy', 'Comedy', 'Family'],
    contentType: 'movie',
  },
  {
    id: 'item-18',
    contentId: 'like-nastya',
    title: 'Like Nastya',
    imageUrl: poster(18),
    year: 2018,
    rating: 'TV-G',
    runtime: '8 seasons',
    cast: ['Anastasia Radzinskaya', 'Family'],
    shortDescription: 'A young girl and her family share fun adventures, songs, and educational content for kids.',
    genres: ['Kids', 'Family', 'Educational'],
    contentType: 'series',
  },
  {
    id: 'item-19',
    contentId: 'gunsmoke',
    title: 'Gunsmoke',
    imageUrl: poster(19),
    badge: 'On Now',
    year: 1955,
    rating: 'TV-PG',
    runtime: '20 seasons',
    cast: ['James Arness', 'Milburn Stone', 'Amanda Blake', 'Dennis Weaver'],
    shortDescription: 'Marshal Matt Dillon keeps the peace in the rough-and-tumble town of Dodge City, Kansas.',
    genres: ['Western', 'Drama', 'Classic TV'],
    contentType: 'series',
  },
  {
    id: 'item-20',
    contentId: 'paddington',
    title: 'Paddington',
    imageUrl: poster(20),
    badge: 'New',
    year: 2014,
    rating: 'PG',
    runtime: '1h 35m',
    cast: ['Ben Whishaw', 'Hugh Bonneville', 'Sally Hawkins'],
    shortDescription: 'A young Peruvian bear travels to London in search of a home.',
    genres: ['Comedy', 'Family', 'Adventure'],
    contentType: 'movie',
  },
  {
    id: 'item-21',
    contentId: 'red-bull-nashville',
    title: 'Red Bull Jukebox Nashville',
    imageUrl: poster(21),
    year: 2024,
    rating: 'TV-14',
    runtime: 'Live',
    cast: ['Various Artists'],
    shortDescription: 'Live music performances and concerts from Nashville, featuring country and rock artists.',
    genres: ['Music', 'Live', 'Concert'],
    contentType: 'live',
  },
  {
    id: 'item-22',
    contentId: 'wicked-for-good',
    title: 'LIVE FROM ROKU CITY Wicked FOR GOOD AT HOME',
    imageUrl: poster(22),
    badge: 'New',
    year: 2024,
    rating: 'TV-PG',
    runtime: 'Live',
    cast: ['Broadway Cast'],
    shortDescription: 'Live broadcast of the hit musical Wicked, streaming from Roku City for a good cause.',
    genres: ['Musical', 'Live', 'Broadway'],
    contentType: 'live',
  },
  {
    id: 'item-23',
    contentId: 'prince-final-secret',
    title: 'PRINCE THE FINAL SECRET',
    imageUrl: poster(23),
    year: 2024,
    rating: 'TV-14',
    runtime: 'Live',
    cast: ['Prince Archive'],
    shortDescription: 'Exclusive documentary and rare footage exploring the final years and unreleased work of Prince.',
    genres: ['Music', 'Documentary', 'Live'],
    contentType: 'live',
  },
  {
    id: 'item-24',
    contentId: 'bill-engvall',
    title: 'Bill Engvall IT\'S FINALLY TIME',
    imageUrl: poster(24),
    year: 2024,
    rating: 'TV-14',
    runtime: 'Live',
    cast: ['Bill Engvall'],
    shortDescription: 'Stand-up comedy special live from the stage with Bill Engvall.',
    genres: ['Comedy', 'Live', 'Stand-Up'],
    contentType: 'live',
  },
  {
    id: 'item-25',
    contentId: 'hap-and-leonard',
    title: 'Hap and Leonard',
    imageUrl: poster(25),
    year: 2016,
    rating: 'TV-MA',
    runtime: '3 seasons',
    cast: ['James Purefoy', 'Michael Kenneth Williams', 'Christina Hendricks'],
    shortDescription: 'Two best friends, a white laborer and a black Vietnam vet, get mixed up in dangerous schemes in East Texas.',
    genres: ['Crime', 'Drama', 'Dark Comedy'],
    contentType: 'series',
  },
  {
    id: 'item-26',
    contentId: 'two-broke-girls',
    title: '2 BROKE GIRLS',
    imageUrl: poster(26),
    year: 2011,
    rating: 'TV-14',
    runtime: '6 seasons',
    cast: ['Kat Dennings', 'Beth Behrs', 'Jennifer Coolidge'],
    shortDescription: 'Two waitresses from different backgrounds become friends and dream of opening their own cupcake business.',
    genres: ['Comedy', 'Sitcom', 'Friendship'],
    contentType: 'series',
  },
  {
    id: 'item-27',
    contentId: 'walker-texas-ranger',
    title: 'WALKER TEXAS RANGER',
    imageUrl: poster(27),
    year: 1993,
    rating: 'TV-PG',
    runtime: '9 seasons',
    cast: ['Chuck Norris', 'Clarence Gilyard Jr.', 'Sheree J. Wilson'],
    shortDescription: 'A Texas Ranger uses martial arts and justice to fight crime and protect the innocent.',
    genres: ['Action', 'Crime', 'Western'],
    contentType: 'series',
  },
  {
    id: 'item-28',
    contentId: 'grow-house',
    title: 'GROW HOUSE',
    imageUrl: poster(28),
    year: 2015,
    rating: 'R',
    runtime: '1h 37m',
    cast: ['DeRay Davis', 'Lil Duval', 'Snoop Dogg'],
    shortDescription: 'Two friends start an illegal marijuana grow operation in a suburban house, leading to chaos and comedy.',
    genres: ['Comedy', 'Stoner', 'Buddy'],
    contentType: 'movie',
  },
];

/** Pad items array with extra items (cycles through ALL_ITEMS) to reach target count. usePortraitPad: apply withPortraitPoster to padded items. */
function padItems(
  items: IHosannaChannelItem[],
  extraCount: number,
  usePortraitPad: boolean
): IHosannaChannelItem[] {
  const result: IHosannaChannelItem[] = [];
  for (let j = 0; j < items.length; j++) result.push(items[j]);
  let i = 0;
  while (result.length < items.length + extraCount) {
    const src = ALL_ITEMS[i % ALL_ITEMS.length];
    const item: IHosannaChannelItem = {
      id: `${src.id}-pad-${i}`,
      contentId: src.contentId,
      title: src.title ?? '',
      shortDescription: src.shortDescription ?? '',
      imageUrl: src.imageUrl,
    };
    if (src.badge) item.badge = src.badge;
    if (src.year != null) item.year = src.year;
    if (src.rating) item.rating = src.rating;
    if (src.runtime) item.runtime = src.runtime;
    if (src.cast) item.cast = src.cast;
    if (src.genres) item.genres = src.genres;
    if (src.contentType) item.contentType = src.contentType;
    result.push(usePortraitPad ? withPortraitPoster(item) : item);
    i++;
  }
  return result;
}

/** Build a CollectionView row from label and items. Optionally pad with extraItems (default 15). usePortraitPad: use portrait posters for padded items. */
function makeRow(
  rowId: string,
  label: string,
  items: IHosannaChannelItem[],
  settingsKey?: string,
  extraItems?: number,
  usePortraitPad?: boolean
): ICollectionViewDataSourceRow {
  const sk = settingsKey != null ? settingsKey : 'rows.regular';
  const extra = extraItems != null ? extraItems : 15;
  const usePortrait = usePortraitPad === true;
  const padded = padItems(items, extra, usePortrait);
  const itemsWithIds: IHosannaChannelItem[] = [];
  for (let i = 0; i < padded.length; i++) {
    const it = padded[i];
    const out: IHosannaChannelItem = {
      id: it.id || `item-${rowId}-${i}`,
      contentId: it.contentId,
      title: it.title ?? '',
      shortDescription: it.shortDescription ?? '',
      imageUrl: it.imageUrl,
    };
    if (it.badge) out.badge = it.badge;
    if (it.year != null) out.year = it.year;
    if (it.rating) out.rating = it.rating;
    if (it.runtime) out.runtime = it.runtime;
    if (it.cast) out.cast = it.cast;
    if (it.genres) out.genres = it.genres;
    if (it.contentType) out.contentType = it.contentType;
    (out as IHosannaChannelItem & { showOnNowBadge?: boolean }).showOnNowBadge = it.badge === 'On Now';
    (out as IHosannaChannelItem & { showPriceBadge?: boolean }).showPriceBadge = it.badge === '$';
    (out as IHosannaChannelItem & { showNewBadge?: boolean }).showNewBadge = it.badge === 'New';
    itemsWithIds.push(out);
  }
  return {
    id: rowId,
    index: 0,
    data: { label, items: itemsWithIds },
    items: itemsWithIds,
    settingsKey: sk,
  };
}

/** Build a skeleton/loading row with ILoadingItem placeholders. Used for lazy-load placeholder rows. */
function makeSkeletonRow(
  rowId: string,
  label: string,
  settingsKey: string,
  itemCount: number
): ICollectionViewDataSourceRow {
  const loadingItems: ILoadingItem[] = [];
  for (let i = 0; i < itemCount; i++) {
    loadingItems.push({
      id: `loading-${rowId}-${i}`,
      isLoadingItem: true,
    });
  }
  return {
    id: rowId,
    index: 0,
    data: { label, items: loadingItems },
    items: loadingItems,
    settingsKey,
  };
}

/** Movies row labels for load-more (cycle through for offset rows). */
const MOVIES_ROW_LABELS = [
  'Popular Movies', 'Action & Adventure', 'Comedy', 'Drama', 'Sci-Fi & Fantasy',
  'Thrillers', 'Horror', 'Romance', 'Animation', 'Family Favorites',
  'Crime & Mystery', 'Documentaries', 'Classic Films', 'Indie Picks', 'Oscar Winners',
  'New Releases', 'Trending Now', 'Blockbusters', 'Cult Favorites', 'Foreign Films',
  'Musicals', 'Westerns', 'War & Military', 'Sports', 'Biographies',
  'Superhero', 'Fantasy', 'Mystery', 'Adventure', 'Drama & Emotion',
  'More Movies', 'More Action', 'More Comedy', 'More Drama', 'More Sci-Fi',
  'More Thrillers', 'More Horror', 'More Romance', 'More Animation', 'More Family',
];

/** Seed items for building rows (cycle through for variety). */
const MOVIES_SEED_ITEMS = [
  [ALL_ITEMS[0], ALL_ITEMS[1], ALL_ITEMS[2], ALL_ITEMS[14], ALL_ITEMS[15]],
  [ALL_ITEMS[5], ALL_ITEMS[6], ALL_ITEMS[16], ALL_ITEMS[17], ALL_ITEMS[3]],
  [ALL_ITEMS[9], ALL_ITEMS[11], ALL_ITEMS[13], ALL_ITEMS[17], ALL_ITEMS[20]],
];

/** Get Movies load-more rows (20 rows, 20 items each, 3 row types). Used for lazy loading. */
export function getMoviesLoadMoreMockData(offset: number, count: number): ICollectionViewDataSourceRow[] {
  const rows: ICollectionViewDataSourceRow[] = [];
  for (let r = 0; r < count; r++) {
    const globalIndex = offset + r;
    const label = MOVIES_ROW_LABELS[globalIndex % MOVIES_ROW_LABELS.length] ?? `Movies Row ${globalIndex + 1}`;
    const seed = MOVIES_SEED_ITEMS[r % MOVIES_SEED_ITEMS.length];
    const rowType = globalIndex % 3;
    const rowId = `row-movies-loadmore-${globalIndex}`;
    if (rowType === 0) {
      rows.push(makeRow(rowId, label, seed, 'rows.hosannaChannel.movies', 15));
    } else if (rowType === 1) {
      rows.push(makeRow(rowId, label, seed, 'rows.hosannaChannel.featured', 15));
    } else {
      rows.push(makeRow(rowId, label, seed.map((it) => withPortraitPoster(it)), 'rows.hosannaChannel.portrait', 15, true));
    }
  }
  return rows;
}

/** Build skeleton rows for Movies lazy-load placeholder (20 rows, 20 loading items each). */
export function getMoviesSkeletonRows(offset: number, count: number): ICollectionViewDataSourceRow[] {
  const rows: ICollectionViewDataSourceRow[] = [];
  const rowConfigs = [
    { key: 'rows.hosannaChannel.movies' },
    { key: 'rows.hosannaChannel.featured' },
    { key: 'rows.hosannaChannel.portrait' },
  ];
  for (let r = 0; r < count; r++) {
    const globalIndex = offset + r;
    const label = MOVIES_ROW_LABELS[globalIndex % MOVIES_ROW_LABELS.length] ?? `Loading...`;
    const config = rowConfigs[globalIndex % 3];
    rows.push(makeSkeletonRow(`row-movies-skeleton-${globalIndex}`, label, config.key, 20));
  }
  return rows;
}

/** Get page content as CollectionView rows */
export function getPageMockData(pageType: string): ICollectionViewDataSourceRow[] {
  rowIndex = 0;
  const rows: ICollectionViewDataSourceRow[] = [];

  switch (pageType) {
    case HosannaChannelPageType.Home:
      rows.push(makeRow(`row-${rowIndex}`, 'Live TV', [ALL_ITEMS[6], ALL_ITEMS[7], ALL_ITEMS[8], ALL_ITEMS[4], ALL_ITEMS[5]], 'rows.hosannaChannel.liveTv')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Featured', [ALL_ITEMS[6], ALL_ITEMS[7], ALL_ITEMS[8], ALL_ITEMS[2], ALL_ITEMS[3]], 'rows.hosannaChannel.featured')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'New This Month', [withPortraitPoster(ALL_ITEMS[9]), withPortraitPoster(ALL_ITEMS[19]), withPortraitPoster(ALL_ITEMS[3]), withPortraitPoster(ALL_ITEMS[21]), withPortraitPoster(ALL_ITEMS[22])], 'rows.hosannaChannel.portrait', 15, true)); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Trending', [ALL_ITEMS[0], ALL_ITEMS[1], ALL_ITEMS[2], ALL_ITEMS[3], ALL_ITEMS[15]], 'rows.hosannaChannel.freeTVList')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Action & Adventure', [ALL_ITEMS[0], ALL_ITEMS[1], ALL_ITEMS[14], ALL_ITEMS[15]], 'rows.hosannaChannel.general')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Comedy', [ALL_ITEMS[5], ALL_ITEMS[6], ALL_ITEMS[16], ALL_ITEMS[17]], 'rows.hosannaChannel.general')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Drama', [ALL_ITEMS[0], ALL_ITEMS[1], ALL_ITEMS[11], ALL_ITEMS[16]], 'rows.hosannaChannel.freeTVList')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Sci-Fi & Fantasy', [ALL_ITEMS[3], ALL_ITEMS[14], ALL_ITEMS[15], ALL_ITEMS[9]], 'rows.hosannaChannel.general')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Family Favorites', [ALL_ITEMS[9], ALL_ITEMS[11], ALL_ITEMS[13], ALL_ITEMS[17], ALL_ITEMS[20]], 'rows.hosannaChannel.general')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Crime & Thriller', [ALL_ITEMS[0], ALL_ITEMS[1], ALL_ITEMS[2]], 'rows.hosannaChannel.general')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Animation', [ALL_ITEMS[9], ALL_ITEMS[11], ALL_ITEMS[13]], 'rows.hosannaChannel.general')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'TV Series', [ALL_ITEMS[2], ALL_ITEMS[3], ALL_ITEMS[26], ALL_ITEMS[27]], 'rows.hosannaChannel.general')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Classic Films', [ALL_ITEMS[15], ALL_ITEMS[13], ALL_ITEMS[19]], 'rows.hosannaChannel.general')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Music & Concerts', [ALL_ITEMS[21], ALL_ITEMS[22], ALL_ITEMS[23]], 'rows.hosannaChannel.general')); rowIndex++;
      break;

    case HosannaChannelPageType.Movies: {
      // 30 rows initially, 20 items each, 3 row types. Lazy load more via getMoviesLoadMoreMockData.
      const initialRows = getMoviesLoadMoreMockData(0, 30);
      for (let i = 0; i < initialRows.length; i++) {
        const r = initialRows[i];
        r.id = `row-${rowIndex}`;
        r.index = rowIndex;
        rows.push(r);
        rowIndex++;
      }
      break;
    }

    case HosannaChannelPageType.TVSeries: {
      rows.push(makeRow(`row-${rowIndex}`, 'Trending Shows', [ALL_ITEMS[2], ALL_ITEMS[3], ALL_ITEMS[24], ALL_ITEMS[25]], 'rows.hosannaChannel.searchLandscape')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Watch Tonight', [ALL_ITEMS[18], ALL_ITEMS[25], ALL_ITEMS[26], ALL_ITEMS[27]], 'rows.hosannaChannel.liveTVList')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'New Episodes', [withPortraitPoster(ALL_ITEMS[3]), withPortraitPoster(ALL_ITEMS[2]), withPortraitPoster(ALL_ITEMS[26]), withPortraitPoster(ALL_ITEMS[27])], 'rows.hosannaChannel.searchPortrait', 15, true)); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Popular Series', [ALL_ITEMS[2], ALL_ITEMS[3], ALL_ITEMS[26], ALL_ITEMS[27]], 'rows.hosannaChannel.searchLandscape')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Classic TV', [withPortraitPoster(ALL_ITEMS[18]), withPortraitPoster(ALL_ITEMS[26]), withPortraitPoster(ALL_ITEMS[27])], 'rows.hosannaChannel.searchPortrait', 15, true)); rowIndex++;
      break;
    }

    case HosannaChannelPageType.LiveTV: {
      const liveTVHeroItem: IHosannaChannelItem = {
        id: 'liveTV-hero',
        contentId: 'live-tv-hero',
        title: 'Live TV',
        shortDescription: 'Watch live news, sports, and entertainment channels streaming 24/7.',
        imageUrl: 'https://placehold.co/320x270/png?text=Sample+416',
        contentType: 'live',
        showLiveTVLabel: true,
      };
      const liveTVRow0Items = [liveTVHeroItem, ALL_ITEMS[6], ALL_ITEMS[7], ALL_ITEMS[8], ALL_ITEMS[4], ALL_ITEMS[5]];
      const heroRow = makeRow('liveTV-hero', 'Live TV', liveTVRow0Items, 'rows.hosannaChannel.liveTvWithHero');
      heroRow.callbacks = { onVariableWidthContentReady: 'liveTVHeroVariableWidth' };
      rows.push(heroRow);
      rows.push(makeRow(`row-${rowIndex}`, 'Music Movies & More', [ALL_ITEMS[21], ALL_ITEMS[22], ALL_ITEMS[23], ALL_ITEMS[24]], 'rows.hosannaChannel.liveTv')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Late Night Laughs', [ALL_ITEMS[5], ALL_ITEMS[6], ALL_ITEMS[24]], 'rows.hosannaChannel.liveTVList')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Featured', [ALL_ITEMS[6], ALL_ITEMS[7], ALL_ITEMS[8], ALL_ITEMS[3], ALL_ITEMS[9]], 'rows.hosannaChannel.featured')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Trending Now', [ALL_ITEMS[2], ALL_ITEMS[3], ALL_ITEMS[24], ALL_ITEMS[25]], 'rows.hosannaChannel.liveTv')); rowIndex++;
      break;
    }

    case HosannaChannelPageType.Premium: {
      const premiumBase = [
        ALL_ITEMS[0], ALL_ITEMS[1], ALL_ITEMS[2], ALL_ITEMS[14], ALL_ITEMS[16],
        ALL_ITEMS[9], ALL_ITEMS[15], ALL_ITEMS[17], ALL_ITEMS[20], ALL_ITEMS[5],
      ];
      const premiumItems: IHosannaChannelItem[] = [];
      const repeatCount = 5;
      for (let r = 0; r < repeatCount; r++) {
        for (let i = 0; i < premiumBase.length; i++) {
          const it = premiumBase[i];
          premiumItems.push({
            id: `${it.id}-rep-${r}`,
            contentId: it.contentId,
            title: it.title ?? '',
            shortDescription: it.shortDescription ?? '',
            imageUrl: it.imageUrl,
            badge: it.badge,
            year: it.year,
            rating: it.rating,
            runtime: it.runtime,
            cast: it.cast,
            genres: it.genres,
            contentType: it.contentType,
          });
        }
      }
      rows.push(makeRow('row-premium-carousel', 'Premium Picks', premiumItems, 'rows.hosannaChannel.premiumCarousel'));
      break;
    }

    case HosannaChannelPageType.FreeTV:
      rows.push(makeRow(`row-${rowIndex}`, 'Music Movies & More', [ALL_ITEMS[21], ALL_ITEMS[22], ALL_ITEMS[23], ALL_ITEMS[24]], 'rows.hosannaChannel.liveTv')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Late Night Laughs', [ALL_ITEMS[5], ALL_ITEMS[6], ALL_ITEMS[24]], 'rows.hosannaChannel.liveTv')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Featured', [ALL_ITEMS[6], ALL_ITEMS[7], ALL_ITEMS[8], ALL_ITEMS[3], ALL_ITEMS[9]], 'rows.hosannaChannel.featured')); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Reality TV', [ALL_ITEMS[26], ALL_ITEMS[27], ALL_ITEMS[25]], 'rows.hosannaChannel.liveTv')); rowIndex++;
      break;

    case HosannaChannelPageType.Categories: {
      const catItem = (
        base: IHosannaChannelItem,
        title: string,
        imageUrl: string,
        shortDescription?: string
      ): IHosannaChannelItem => {
        const o: IHosannaChannelItem = {
          id: base.id,
          contentId: base.contentId,
          title,
          shortDescription: shortDescription ?? base.shortDescription ?? '',
        };
        o.imageUrl = imageUrl;
        if (base.badge) o.badge = base.badge;
        if (base.year != null) o.year = base.year;
        if (base.rating) o.rating = base.rating;
        if (base.runtime) o.runtime = base.runtime;
        if (base.cast) o.cast = base.cast;
        if (base.genres) o.genres = base.genres;
        if (base.contentType) o.contentType = base.contentType;
        return o;
      };
      rows.push(makeRow(`row-${rowIndex}`, 'OSCARS® Collection', [
        catItem(ALL_ITEMS[0], 'OSCARS COLLECTION', categoryBg('oscars'), 'Browse award-winning films from the Academy Awards.'),
        catItem(ALL_ITEMS[16], 'Roku ORIGINALS', categoryBg('hosanna-originals'), 'Exclusive original content only on Roku.'),
        catItem(ALL_ITEMS[26], 'SATURDAY NIGHT LIVE', categoryBg('snl'), 'Classic sketches and live comedy from SNL.'),
        catItem(ALL_ITEMS[21], 'NBC Sports', categoryBg('sports'), 'Live sports, highlights, and athletic events.'),
        catItem(ALL_ITEMS[11], 'KIDS AND family', categoryBg('kids'), 'Family-friendly movies and shows for all ages.'),
        catItem(ALL_ITEMS[23], 'ESPACIO LATINO', categoryBg('latino'), 'Spanish-language content and Latin entertainment.'),
        catItem(ALL_ITEMS[5], 'NOW PLAYING', categoryBg('now-playing'), 'Currently streaming and trending now.'),
        catItem(ALL_ITEMS[6], 'THE TONIGHT SHOW WITH JIMMY FALLON', categoryBg('tonight-show'), 'Late-night comedy and celebrity interviews.'),
        catItem(ALL_ITEMS[24], 'LATE NIGHT', categoryBg('late-night'), 'Stand-up comedy and late-night entertainment.'),
      ], 'rows.hosannaChannelCategories', 0)); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Sports & More', [
        catItem(ALL_ITEMS[21], 'NBC Sports', categoryBg('sports'), 'Live sports, highlights, and athletic events.'),
        catItem(ALL_ITEMS[11], 'KIDS AND family', categoryBg('kids'), 'Family-friendly movies and shows for all ages.'),
        catItem(ALL_ITEMS[23], 'ESPACIO LATINO', categoryBg('latino'), 'Spanish-language content and Latin entertainment.'),
        catItem(ALL_ITEMS[22], 'MUSIC & CONCERTS', categoryBg('music'), 'Live music performances and concert specials.'),
        catItem(ALL_ITEMS[18], 'REALITY TV', categoryBg('reality'), 'Unscripted reality and entertainment shows.'),
        catItem(ALL_ITEMS[2], 'ACTION & ADVENTURE', categoryBg('action'), 'Thrilling action and adventure movies and series.'),
      ], 'rows.hosannaChannelCategories', 0)); rowIndex++;
      break;
    }

    case HosannaChannelPageType.Search:
      rows.push(makeRow(`row-${rowIndex}`, 'Featured Searches for You', [ALL_ITEMS[9], ALL_ITEMS[16], ALL_ITEMS[17], ALL_ITEMS[18]])); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Popular Movies', [ALL_ITEMS[11], ALL_ITEMS[12], ALL_ITEMS[13]])); rowIndex++;
      rows.push(makeRow(`row-${rowIndex}`, 'Live and Sports', [ALL_ITEMS[18], ALL_ITEMS[21], ALL_ITEMS[22]])); rowIndex++;
      break;

    default:
      rows.push(makeRow(`row-${rowIndex}`, 'Content', [ALL_ITEMS[0], ALL_ITEMS[1], ALL_ITEMS[2], ALL_ITEMS[3]])); rowIndex++;
  }

  rows.forEach((r, i) => { r.index = i; });
  return rows;
}

/** Suggested search terms for pill buttons - query-based or default */
export function getSearchSuggestions(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return ['+thin man movies', '+three stooges movies', '+doors', 'silence of the lambs', '+hunts'];
  }
  const matches = ALL_ITEMS.filter((it) => it.title.toLowerCase().includes(q)).slice(0, 5);
  return matches.map((it) => it.title);
}

/** Search: filter items by title substring */
export function getSearchMockData(query: string): ICollectionViewDataSourceRow[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    // Return default search suggestions when no query - Featured Searches for You uses bigger tiles
    const rows: ICollectionViewDataSourceRow[] = [];
    rows.push(makeRow('row-search-featured', 'Featured Searches for You', [ALL_ITEMS[9], ALL_ITEMS[16], ALL_ITEMS[17], ALL_ITEMS[18]], 'rows.hosannaChannel.featured'));
    rows.push(makeRow('row-search-popular', 'Popular Movies', [ALL_ITEMS[11], ALL_ITEMS[12], ALL_ITEMS[13]], 'rows.hosannaChannel.searchLandscape'));
    rows.push(makeRow('row-search-live', 'Live and Sports', [ALL_ITEMS[18], ALL_ITEMS[21], ALL_ITEMS[22]], 'rows.hosannaChannel.searchLandscape'));
    return rows;
  }

  // Filter items by query
  const matches = ALL_ITEMS.filter((it) => it.title.toLowerCase().includes(q));

  if (matches.length === 0) {
    return [makeRow('row-search-empty', 'No results', [], 'rows.hosannaChannel.search')];
  }

  // Group results by content type and alternate landscape/portrait
  const movies = matches.filter((it) => it.contentType === 'movie');
  const series = matches.filter((it) => it.contentType === 'series');
  const live = matches.filter((it) => it.contentType === 'live');

  const rows: ICollectionViewDataSourceRow[] = [];

  if (movies.length > 0) {
    rows.push(makeRow('row-search-movies', 'Movies', movies, 'rows.hosannaChannel.searchLandscape'));
  }
  if (series.length > 0) {
    const seriesWithPortrait = series.map(withPortraitPoster);
    rows.push(makeRow('row-search-series', 'TV Shows', seriesWithPortrait, 'rows.hosannaChannel.searchPortrait'));
  }
  if (live.length > 0) {
    rows.push(makeRow('row-search-live', 'Live Channels', live, 'rows.hosannaChannel.searchLandscape'));
  }

  return rows;
}

/**
 * Mock CollectionView rows for Hosanna episode details: first tab has 3 rows, second tab has 1 row.
 * Uses `extraItems: 0` so carousels are short (no padding).
 */
export function getEpisodeDetailsTabMockRows(): {
  tab0Rows: ICollectionViewDataSourceRow[];
  tab1Rows: ICollectionViewDataSourceRow[];
} {
  const sk = 'rows.hosannaChannel.general';
  const tab0Rows = [
    makeRow('ep-tab0-a', 'Season 1', [ALL_ITEMS[0], ALL_ITEMS[1], ALL_ITEMS[2]], sk, 0),
    makeRow('ep-tab0-b', 'Season 2', [ALL_ITEMS[3], ALL_ITEMS[4], ALL_ITEMS[5]], sk, 0),
    makeRow('ep-tab0-c', 'Specials', [ALL_ITEMS[6], ALL_ITEMS[7]], sk, 0),
  ];
  const tab1Rows = [
    makeRow('ep-tab1-a', 'Behind the scenes', [ALL_ITEMS[8], ALL_ITEMS[9], ALL_ITEMS[10]], sk, 0),
  ];
  return { tab0Rows, tab1Rows };
}

/** Get full item details by contentId (for details screen) */
export function getItemDetails(contentId: string): IHosannaChannelItemDetails | undefined {
  if (contentId === 'live-tv-hero') {
    const relatedIds: string[] = [];
    for (let i = 0; i < 6 && i < ALL_ITEMS.length; i++) {
      relatedIds.push(ALL_ITEMS[i].contentId);
    }
    return {
      id: 'liveTV-hero',
      contentId: 'live-tv-hero',
      title: 'Live TV',
      shortDescription: 'Watch live news, sports, and entertainment channels streaming 24/7.',
      imageUrl: 'https://placehold.co/320x270/png?text=Sample+416',
      heroImageUrl: heroBg('live-tv-hero'),
      contentType: 'live',
      subscriptionProvider: 'Example+',
      subscriptionPrice: 'From $8.99/month, cancel anytime',
      relatedContentIds: relatedIds,
    };
  }
  let item: IHosannaChannelItem | undefined;
  for (let i = 0; i < ALL_ITEMS.length; i++) {
    if (ALL_ITEMS[i].contentId === contentId) {
      item = ALL_ITEMS[i];
      break;
    }
  }
  if (!item) return undefined;
  const relatedIds: string[] = [];
  for (let i = 0; i < ALL_ITEMS.length && relatedIds.length < 6; i++) {
    if (ALL_ITEMS[i].contentId !== contentId) relatedIds.push(ALL_ITEMS[i].contentId);
  }
  const details: IHosannaChannelItemDetails = {
    id: item.id,
    contentId: item.contentId,
    title: item.title ?? '',
    shortDescription: item.shortDescription ?? '',
    imageUrl: item.imageUrl,
    heroImageUrl: heroBg(contentId),
    subscriptionProvider: 'Example+',
    subscriptionPrice: 'From $8.99/month, cancel anytime',
    relatedContentIds: relatedIds,
  };
  if (item.badge) details.badge = item.badge;
  if (item.year != null) details.year = item.year;
  if (item.rating) details.rating = item.rating;
  if (item.runtime) details.runtime = item.runtime;
  if (item.cast) details.cast = item.cast;
  if (item.genres) details.genres = item.genres;
  if (item.contentType) details.contentType = item.contentType;
  return details;
}
