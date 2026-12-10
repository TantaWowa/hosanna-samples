import { GridRow } from '@hs-src/hosanna-list/GridRow';
import { HosannaChannelGridRowLayout } from './HosannaChannelGridRowLayout';

/**
 * HosannaChannelGridRow is a grid row with a "X of Y" count label in the header.
 * Used by Hosanna Channel Categories screen.
 */
export class HosannaChannelGridRow extends GridRow {
  protected override createLayout() {
    this.layout = new HosannaChannelGridRowLayout();
  }
}
