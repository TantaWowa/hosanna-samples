import { HorizontalRow } from '@hs-src/hosanna-list/HorizontalRow';
import { HosannaChannelRowLayout } from './HosannaChannelRowLayout';
import type { ICollectionView, ICollectionViewDataSourceRow } from '@hs-src/hosanna-list/CollectionViewAPI';
import { CollectionViewDataSourceType } from '@hs-src/hosanna-list/CollectionViewAPI';
import { RowCallbackType } from '@hs-src/hosanna-list/CollectionViewAPI';

/**
 * HosannaChannelRow is a horizontal row with a "X of Y" count label in the header.
 * Uses fixed focus (no floating) and shows focused item position on the right.
 * Used by Hosanna Channel screens except Search.
 * Invokes OnVariableWidthContentReady for variable-width rows (e.g. liveTvWithHero)
 * since CollectionView only invokes it for constructor.name === 'HorizontalRow'.
 */
export class HosannaChannelRow extends HorizontalRow {
  protected override createLayout() {
    this.layout = new HosannaChannelRowLayout();
  }

  override mount(view: ICollectionView, content: ICollectionViewDataSourceRow): void {
    super.mount(view, content);
    const hasDynamicDataSource = content.dataSourceConfig?.type === CollectionViewDataSourceType.Dynamic;
    const hasLegacyUrl = !!content.remoteItemsUrl;
    const needsRemoteLoading = hasDynamicDataSource || hasLegacyUrl;
    if (!needsRemoteLoading && this.isVariableWidth) {
      this.invokeRowCallbacks(RowCallbackType.OnVariableWidthContentReady, content);
    }
  }
}
