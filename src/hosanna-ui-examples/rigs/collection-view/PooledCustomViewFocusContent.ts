// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { PooledCustomViewFocusContentViewStruct, PooledCustomViewFocusContent } from '@hs-generated/hosanna-ui-examples/rigs/collection-view/PooledCustomViewFocusContent-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { PooledCustomViewFocusContentState } from '@hs-generated/hosanna-ui-examples/rigs/collection-view/PooledCustomViewFocusContent-generated-struct';

export {
  PooledCustomViewFocusContentViewStruct,
  PooledCustomViewFocusContent,
};

import type { ICollectionViewDataSourceRow } from '@hs-src/hosanna-list/CollectionViewAPI';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Shape } from '@hs-src/hosanna-ui/views/primitives/Shape';

export const POOLED_CUSTOM_VIEW_TYPE = 'PooledCustomViewFocusContent';
export const POOLED_CUSTOM_VIEW_LOADING_ID = 'pooledCustomViewFocusLoading';
export const POOLED_CUSTOM_VIEW_LOADED_ID = 'pooledCustomViewFocusLoaded';
export const POOLED_CUSTOM_VIEW_ACTION_ONE_ID = 'pooledCustomViewFocusActionOne';
export const POOLED_CUSTOM_VIEW_ACTION_TWO_ID = 'pooledCustomViewFocusActionTwo';

export type PooledCustomViewFocusRowData = {
  phase: 'loading' | 'loaded';
};

@view('PooledCustomViewFocusContent')
export class PooledCustomViewFocusContentView extends BaseView<PooledCustomViewFocusContentState> {
  @state row?: ICollectionViewDataSourceRow<PooledCustomViewFocusRowData>;

  protected override getViews(): ViewStruct<ViewState>[] {
    return this.row?.data.phase === 'loaded'
      ? [this.loadedContent()]
      : [this.loadingContent()];
  }

  private loadingContent(): ViewStruct<ViewState> {
    return Group([
      Shape({ shapeStyleKey: 'pooledCustomViewFocusLoadingTrack' }),
      Shape({ shapeStyleKey: 'pooledCustomViewFocusLoadingPulse' })
        .translation([0, 108]),
      Label({
        id: 'pooledCustomViewFocusLoadingLabel',
        text: 'Loading pooled content…',
        width: 680,
        height: 48,
        color: '#B9C9DAFF',
        fontKey: 'Medium,28',
      }).translation([48, 36]),
    ])
      .id(POOLED_CUSTOM_VIEW_LOADING_ID)
      .width(1640)
      .height(320)
      .translation([120, 0])
      .isInitialFocus();
  }

  private loadedContent(): ViewStruct<ViewState> {
    return Group([
      Shape({ shapeStyleKey: 'pooledCustomViewFocusPanel' }),
      Label({
        id: 'pooledCustomViewFocusLoadedLabel',
        text: 'The pooled view is loaded. Focus starts on Action One.',
        width: 1460,
        height: 48,
        color: '#FFFFFFFF',
        fontKey: 'MediumBold,30',
      }).translation([64, 52]),
      HGroup([
        Button({
          id: POOLED_CUSTOM_VIEW_ACTION_ONE_ID,
          text: 'ACTION ONE',
          width: 360,
          height: 88,
        })
          .styleKey('controls.Button.pooledCustomViewFocusAction')
          .isInitialFocus(),
        Button({
          id: POOLED_CUSTOM_VIEW_ACTION_TWO_ID,
          text: 'ACTION TWO',
          width: 360,
          height: 88,
        }).styleKey('controls.Button.pooledCustomViewFocusAction'),
      ])
        .id('pooledCustomViewFocusActions')
        .translation([64, 152])
        .itemSpacing(32)
        .isInitialFocus(),
    ])
      .id(POOLED_CUSTOM_VIEW_LOADED_ID)
      .width(1640)
      .height(320)
      .translation([120, 0])
      .isInitialFocus();
  }
}
