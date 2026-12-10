// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { DetailPanelViewStruct, DetailPanel } from '@hs-generated/hosanna-ui-examples/sample-apps/roku-home/components/panels/DetailPanel-generated-struct';

export { DetailPanelViewStruct, DetailPanel };

import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { ISGNGroup } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { PanelPageView, PanelPageState } from '../PanelPage';

export interface DetailPanelState extends PanelPageState {
  detailTitle?: string;
  detailSubtitle?: string;
  detailDescription?: string;
  actionLabel?: string;
}

@view('DetailPanel')
export class DetailPanelView extends PanelPageView<DetailPanelState> {
  @state detailTitle = '';
  @state detailSubtitle = '';
  @state detailDescription = '';
  @state actionLabel = '';

  protected override createRenderer(): ISGNGroup {
    return this.reserveRenderer('Group') as ISGNGroup;
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    const views: ViewStruct<ViewState>[] = [];

    views.push(
      VGroup([
        Rectangle({
          id: 'detailImage',
          color: '#6C3BAA',
          width: 300,
          height: 200,
        }),

        Label({
          id: 'detailTitleLabel',
          text: this.detailTitle,
          color: '#FFFFFF',
          fontKey: '~theme.fonts.text-bold-24',
          width: this.panelWidth - 40,
          height: 40,
          wrap: true,
        }),

        this.detailSubtitle
          ? Label({
            id: 'detailSubtitleLabel',
            text: this.detailSubtitle,
            color: '#AAAAAA',
            fontKey: '~theme.fonts.text-regular-20',
            width: this.panelWidth - 40,
            height: 25,
          }) as unknown as ViewStruct<ViewState>
          : undefined as unknown as ViewStruct<ViewState>,

        Label({
          id: 'detailDescLabel',
          text: this.detailDescription,
          color: '#CCCCCC',
          fontKey: '~theme.fonts.text-regular-20',
          width: this.panelWidth - 40,
          height: 100,
          wrap: true,
          maxLines: 4,
        }),

        this.actionLabel
          ? Button({
            id: 'detailActionBtn',
            text: this.actionLabel,
            styleKey: 'controls.rokuHome.Button.menuItem',
            width: this.panelWidth - 40,
            height: 50,
          }) as unknown as ViewStruct<ViewState>
          : undefined as unknown as ViewStruct<ViewState>,
      ].filter(Boolean))
        .id('detailContent')
        .itemSpacing(15)
        .translation([20, 20])
        .width(this.panelWidth - 40),
    );

    return views;
  }
}
