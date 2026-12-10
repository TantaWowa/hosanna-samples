import { ListRow } from '@hs-src/hosanna-list/ListRow';
import { HosannaChannelListRowLayout } from './HosannaChannelListRowLayout';

/**
 * HosannaChannelListRow is a list row with a "X of Y" count label in the header.
 * Used by Hosanna Channel Free TV and Live TV list screens.
 */
export class HosannaChannelListRow extends ListRow {
  protected override createLayout() {
    this.layout = new HosannaChannelListRowLayout();
  }
}
