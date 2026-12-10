export interface IProgramInfo {
  collectionId?: string;
  programId?: string;
  episodeId?: string;
  contentId?: string;
  title: string;
  episodeTitle?: string;
  description?: string;
  longDescription?: string;
  shortDescription?: string;
  duration: number;
  thumbnailUri: string;
  backgroundUri: string;
  hasCC: true;
  definition: 'SD' | 'HD';
  tags: IProgramTag[];
  programType: string;
  contentType?: string;
  items: IProgramItem[];
  titleTreament?: string;
  mediaUrl: string;
  imageSet?: IImageSet;
  heroEpisodeHeadingText?: string;
}

export interface IProgramItem {
  id: string;
  title: string;
  value: string;
}

interface IImageSet {
  uhd?: string;
  fhd?: string;
  hd?: string;
}

export enum SelectedViewType {
  None = 'none',
  Episodes = 'tab.episodes',
  MoreLikeThis = 'tab.related',
  Extras = 'tab.extras',
  Details = 'tab.details',
}

export enum ActionButtonActionType {
  None = 'none',
  Like = 'like',
  Love = 'love',
  Disliked = 'disliked',
}

export interface IProgramTag {
  text: string;
  styleKey: string;
}

export interface IListItem {
  id: string;
  title?: string;
  imageUrl?: string;
  imageSet?: {
    fhd?: string;
    hd?: string;
    uhd?: string;
  }
}


export interface IProductData {
  componentType: string;
  content: IProductContent[];
}

export interface IProductContent {
  id: string;
  settingsKey: string;
  data: IProductContentData;
  items: IProductContentItem[];
  viewType: SelectedViewType;
}

export interface IProductContentData {
  programType?: string;
  programId?: string;
  imageSet?: IImageSet;
  titleTreament?: string;
  genres?: string;
  trailerVideo?: string;
  previewVideo?: string;
  title?: string;
  shortDescription?: string;
  longDescription?: string;
  duration?: string;
  rating?: string;
  cc?: boolean;
  displayEpisodeId?: string;
  tags?: IProgramTag[];
}

export interface IProductContentItem {
  id: string;
  settingsKey: string;
  data: IProductContentData;
  items: IProductContentItem[];
  contentId?: string;
  episodeNumber?: number;
  title?: string;
  season?: number;
  shortDescription?: string;
  longDescription?: string;
  releaseDate?: string;
  imageSet?: IImageSet;
  duration?: string;
  mediaEnd?: number;
  rating?: string;
  cc?: boolean;
  mediaUrl?: string;
  tags?: IProgramTag[];
  heading?: {
    text: string | string[];
    styleKey: string;
  }
  heroHeading?: {
    text: string | string[];
    styleKey: string;
  }
  value?: string;
  viewType: SelectedViewType;
}
