import { CollectionView } from '@hs-src/hosanna-list/CollectionView';
import { HosannaChannelCollectionView, type HosannaChannelCollectionViewViewStruct } from './HosannaChannelCollectionView';

/** Creates the Roku channel's collection view with animated menu transitions. */
export function createHosannaCollectionView(
  config: Parameters<typeof CollectionView>[0]
): HosannaChannelCollectionViewViewStruct {
  return HosannaChannelCollectionView(config);
}
