import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { INodePool } from '@hs-src/hosanna-ui/lib/NodePool';
import { IIdentifiable } from '@hs-src/hosanna-bridge-core/brs-api';
import { ISGNLabel } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { FontManager } from '@hs-src/hosanna-bridge-lib/FontManager';
import { HorizontalRowLayout } from '@hs-src/hosanna-list/HorizontalRowLayout';
import { BaseCell } from '@hs-src/hosanna-list/BaseCell';

/**
 * HosannaChannelRowLayout extends HorizontalRowLayout to add a "X of Y" count label
 * on the right side of the row header. Used by Hosanna Channel screens (except Search).
 * For variable-width liveTv rows, the first cell uses the liveTvLiveCell fragment (320×267)
 * instead of the regular 480×350 fragment.
 */
export class HosannaChannelRowLayout extends HorizontalRowLayout {
  @inject() nodePool!: INodePool;
  @inject() fontManager!: FontManager;

  private countLabel: ISGNLabel | undefined;

  private static readonly HERO_CELL_KEY = 'cells.hosannaChannelLiveTvLiveCell';
  private static readonly LIVE_TV_CELL_KEY = 'cells.hosannaChannelLiveTv';

  /**
   * For variable-width liveTv rows, temporarily swap cellSettingsKey so
   * DynamicCell.changeRowHidden() picks the 320px view fragment for the first cell.
   */
  protected override configureCell(index: number, content: IIdentifiable): BaseCell {
    const row = this.row;
    const needsSwap =
      row.isVariableWidth &&
      index === 0 &&
      row.cellSettingsKey === HosannaChannelRowLayout.LIVE_TV_CELL_KEY;

    if (needsSwap) {
      (row as { cellSettingsKey: string }).cellSettingsKey = HosannaChannelRowLayout.HERO_CELL_KEY;
    }
    const cell = super.configureCell(index, content);
    if (needsSwap) {
      (row as { cellSettingsKey: string }).cellSettingsKey = HosannaChannelRowLayout.LIVE_TV_CELL_KEY;
    }
    return cell;
  }

  override renderHeader(y: number): void {
    super.renderHeader(y);

    if (!this.headerLabel || !this.hasHeader) {
      this.releaseCountLabel();
      return;
    }

    const headerSettings = this.row.headerSettings;
    const offset = headerSettings?.labelOffset ?? [0, 0];
    const height = headerSettings?.height ?? 51;
    const font = this.fontManager.getFontWithKey(headerSettings?.fontKey ?? '');

    if (!this.countLabel) {
      this.countLabel = this.nodePool.get<ISGNLabel>('Label');
      this.row.container.appendChild(this.countLabel);
    }
    this.countLabel.update({
      translation: [-1000, -1000],
      size: [200, height],
      color: headerSettings?.textColor,
      font,
      horizAlign: 'right',
      visible: this.row.isOnScreen,
    });

    const countX = this.row.viewportWidth - 80;
    this.countLabel.translation = [countX, Math.round(offset[1] + y)];
    const idx = this.row.focusedIndex;
    const total = this.numberOfItems;
    this.countLabel.text = total > 0 ? `${idx + 1} of ${total}` : '';
    const collectionView = this.row.parent as { focusedIndices?: [number, number] };
    const isRowFocused = collectionView.focusedIndices?.[0] === this.row.index;
    this.countLabel.visible =
      isRowFocused &&
      this.row.isOnScreen &&
      this.hasHeader &&
      this.renderedCells.length > 0;
  }

  override renderAsHiddenRow(): void {
    super.renderAsHiddenRow();
    if (this.countLabel) {
      this.countLabel.visible = false;
    }
  }

  override onWillRelease(): void {
    this.releaseCountLabel();
    super.onWillRelease();
  }

  override onExitScreen(): void {
    if (this.countLabel) {
      this.countLabel.visible = false;
    }
    super.onExitScreen();
  }

  private releaseCountLabel(): void {
    if (this.countLabel) {
      this.countLabel.visible = false;
      const parent = this.countLabel.getParent?.();
      if (parent) {
        parent.removeChild?.(this.countLabel);
      }
      this.nodePool.release(this.countLabel);
      this.countLabel = undefined;
    }
  }

}
