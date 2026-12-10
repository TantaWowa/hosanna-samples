// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { EPGScreenViewStruct, EPGScreen } from '@hs-generated/hosanna-ui-examples/sample-apps/epg/EPGScreen-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { EPGScreenState } from '@hs-generated/hosanna-ui-examples/sample-apps/epg/EPGScreen-generated-struct';
export { EPGScreenViewStruct, EPGScreen };


import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseExampleScreenView } from '../../rigs/BaseExampleScreen';
 
import { ViewStruct, ViewState } from '@hs-src/hosanna-ui/views/lib/view-api';


@view('EPGScreen')
export class EPGScreenView extends BaseExampleScreenView<EPGScreenState> {

  protected override getViews(): ViewStruct<ViewState>[] {
    return [];
  }
}