// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { PosterRigViewStruct, PosterRig } from '@hs-generated/hosanna-ui-examples/rigs/sceneGraph/PosterRig-generated-struct';

export { PosterRigViewStruct, PosterRig };


import { ISGNGroup, ISGNPoster } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { ViewState } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseExampleScreenView } from '../BaseExampleScreen';


// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface PosterRigState extends ViewState {}

@view('PosterRig')
export class PosterRigView extends BaseExampleScreenView<PosterRigState> {


  protected override createRenderer(): ISGNGroup {
    return this.createPosters();
  }

  createPosters() {
    const group = CreateObject<ISGNGroup>('roSGNode', 'Group');
    const poster1 = CreateObject<ISGNPoster>('roSGNode', 'Poster');
    poster1.width = 200;
    poster1.height = 200;
    poster1.blendColor = '#FF0000';
    poster1.uri = 'https://loremflickr.com/g/320/240/paris';
    poster1.translation = [50, 450];

    const poster2 = CreateObject<ISGNPoster>('roSGNode', 'Poster');
    poster2.width = 300;
    poster2.height = 400;
    poster2.blendColor = '#00FF00';
    poster2.uri = 'https://loremflickr.com/g/320/240/london';
    poster2.translation = [300, 450];
    poster2.loadDisplayMode = 'scaleToZoom';

    const poster3 = CreateObject<ISGNPoster>('roSGNode', 'Poster');
    poster3.width = 150;
    poster3.height = 150;
    poster3.blendColor = '#0000FF';
    poster3.uri = 'https://loremflickr.com/g/320/240/paris';
    poster3.translation = [650, 450];
    poster3.loadDisplayMode = 'scaleToFill';

    group.appendChild(poster1);
    group.appendChild(poster2);
    group.appendChild(poster3);

    return group;
  }
}
