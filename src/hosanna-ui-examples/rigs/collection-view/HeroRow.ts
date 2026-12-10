// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { HeroRowViewStruct, HeroRow } from '@hs-generated/hosanna-ui-examples/rigs/collection-view/HeroRow-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { HeroRowState } from '@hs-generated/hosanna-ui-examples/rigs/collection-view/HeroRow-generated-struct';
export { HeroRowViewStruct, HeroRow };

import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';

import { ViewStruct, ViewState } from '@hs-src/hosanna-ui/views/lib/view-api';

import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { VGroup } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { pushDetailsScreenForHibernateTest } from './CollectionViewMixedRowsRig';

@view('HeroRow')
export class HeroRowView extends BaseView<HeroRowState> {

  protected override getViews(): ViewStruct<ViewState>[] {
    return [
      Rectangle({
        id: 'bg',
        width: 1920,
        height: 1080,
        color: '#0fff0080'
      }),
      VGroup([
        Label({ text: 'top 1' }),
        Label({ text: 'top 2' }),
        Label({ text: 'top 3' }),
      ]).translation([0, 0]),
      HGroup([
        Button({
          id: 'btn1',
          text: 'Button 1',
          width: 400,
          height: 100,
        })
          .onClick(() => pushDetailsScreenForHibernateTest(this))
          .isInitialFocus(),

        Button({
          id: 'btn2',
          text: 'Button 2',
          width: 400,
          height: 100,
        })
      ])
        .translation([760, 200]),

      VGroup([
        Label({ text: 'bottom 1' }),
        Label({ text: 'bottom 2' }),
        Label({ text: 'bottom 3' }),
      ]).translation([0, 400]),
    ];
  }
}