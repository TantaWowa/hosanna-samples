// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { GridPanelViewStruct, GridPanel } from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/components/panels/GridPanel-generated-struct';

export { GridPanelViewStruct, GridPanel };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { GridGroup } from '@hs-src/hosanna-ui/views/groups/GridGroup';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { PanelPageView, PanelPageState } from '../PanelPage';
import { IRokuContentItem } from '../../data/roku-menu-data';

export interface GridPanelState extends PanelPageState {
  gridItems?: IRokuContentItem[];
  gridTitle?: string;
  columns?: number;
}

@view('GridPanel')
export class GridPanelView extends PanelPageView<GridPanelState> {
  @state gridItems: IRokuContentItem[] = [];
  @state gridTitle = '';
  @state columns = 3;

  private onGridItemSelectedCallback: ((item: IRokuContentItem, index: number) => void) | undefined;

  setOnGridItemSelected(callback: (item: IRokuContentItem, index: number) => void) {
    this.onGridItemSelectedCallback = callback;
  }

  protected override createRenderer(): ISGNGroup {
    return this.reserveRenderer('Group') as ISGNGroup;
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const tiles = this.gridItems.map((item, index) => {
      return Button({
        id: `gridItem_${item.id}`,
        text: item.title,
        styleKey: 'controls.rokuHome.Button.gridTile',
        width: 200,
        height: 130,
      })
        .customData({ item, index })
        .onClick(() => {
          if (this.onGridItemSelectedCallback) {
            this.onGridItemSelectedCallback(item, index);
          }
        });
    });

    return [
      Group([
        this.gridTitle
          ? Label({
            id: 'gridTitleLabel',
            text: this.gridTitle,
            color: '#FFFFFF',
            fontKey: '~theme.fonts.text-bold-20',
            width: this.panelWidth,
            height: 30,
          }).translation([0, 0]) as unknown as ViewStruct<ViewState>
          : undefined as unknown as ViewStruct<ViewState>,

        GridGroup(tiles)
          .id('gridContent')
          .columns(this.columns)
          .itemSpacing([15, 15])
          .translation([0, this.gridTitle ? 40 : 0]),
      ].filter(Boolean))
        .id('gridContainer')
        .width(this.panelWidth)
        .height(900),
    ];
  }
}
