// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenTextToSpeechBrowsePageViewStruct, LumenTextToSpeechBrowsePage } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenTextToSpeechBrowsePage-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenTextToSpeechBrowsePageState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenTextToSpeechBrowsePage-generated-struct';

export { LumenTextToSpeechBrowsePageViewStruct, LumenTextToSpeechBrowsePage };

import {
  CollectionEventType,
  VerticalFocusAnimationType,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import {
  CollectionView,
  CollectionViewEvent,
  CollectionViewView,
} from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import { inject } from '@hs-src/hosanna-bridge-core/decorators';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { ITextToSpeechManager } from '@hs-src/hosanna-ui/hosanna-api';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { BaseExampleScreenView } from '../BaseExampleScreen';
import {
  LumenAtmosphericBackdrop,
  LumenAtmosphericBackdropView,
} from './LumenAtmosphericBackdrop';

import { LumenWowItem } from './LumenWowContent';
import {
  buildLumenTextToSpeechRow,
  normalizeLumenTextToSpeechStoryId,
} from './LumenTextToSpeechContent';
import { LumenTextToSpeechDetailsPage } from './LumenTextToSpeechDetailsPage';

@view('LumenTextToSpeechBrowsePage')
export class LumenTextToSpeechBrowsePageView extends BaseExampleScreenView<LumenTextToSpeechBrowsePageState> {
  @state private dataSource = new CollectionViewDataSource([]);

  @inject() private textToSpeechManager!: ITextToSpeechManager;

  private readonly initialItem: LumenWowItem;
  private readonly sourceRows: ReturnType<typeof buildLumenTextToSpeechRow>[];

  constructor() {
    super();
    // Let the showcase rig dismiss back to its catalogue host. This page only
    // owns back navigation after it has pushed a details page.
    this.handleBackButton = false;
    const row = buildLumenTextToSpeechRow();
    this.initialItem = row.items[0];
    this.sourceRows = [row];
    this.dataSource.appendRows(this.sourceRows, undefined, true);
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    
    return [
      Group([
        LumenAtmosphericBackdrop({
          id: 'lumenSpeechBrowseBackdrop',
          initialBackdropUrl: this.initialItem.backdropUrl,
          initialRowLabel: 'SPOKEN WORLDS  /  AUDIO-GUIDED STORIES',
          initialEyebrow: this.initialItem.eyebrow,
          initialTitle: this.initialItem.title,
          initialMetadata: this.initialItem.metadata,
          initialDescription: this.initialItem.description,
          initialAccentColor: this.initialItem.accentColor,
          brandText: 'LUMEN  /  LISTEN BEAUTIFULLY',
          width: 1920,
          height: 1080,
        }),
        Label({
          text: 'SELECT A WORLD  /  EACH FOCUS, SCREEN, AND CONTROL IS SPOKEN',
          color: '#FFFFFFA8',
          width: 1040,
          height: 32,
          fontKey: '~theme.fonts.text-bold-16',
          translation: [90, 735],
        }),
        CollectionView({
          id: 'lumenSpeechBrowseCollection',
          dataSource: this.dataSource,
          rowSpacing: 0,
          viewportHeight: 1080,
          verticalFocusAnimationType: VerticalFocusAnimationType.Fixed,
          baseAnimationDuration: 440,
          fastScrollDuration: 220,
          clippingRect: [0, 0, 1920, 1080],
        })
          .onItemFocus((event) => this.onItemFocus(event))
          .onItemSelected((event) => this.openDetails(event))
          .isInitialFocus(),
      ]),
    ];
  }


  override onAppear(): void {
    super.onAppear();
    this.getBackdrop()?.showStory(this.initialItem, false);
    this.textToSpeechManager.sayAudioItem({
      text: 'Welcome to Lumen Spoken Worlds. Browse four cinematic stories with the left and right buttons. Each title and position is announced. Press OK to open a story and hear its beautifully spoken preview.',
      priority: 1,
      flushPrevious: true,
    });
  }

  private onItemFocus(event: CollectionViewEvent): void {
    if (event.type === CollectionEventType.ItemBlurred) {
      const nextIndices = event.view.getNextItemIndices();
      this.showItemAt(event.view, nextIndices[0], nextIndices[1]);
      return;
    }
    if (event.type === CollectionEventType.ItemFocused) {
      this.showItemAt(event.view, event.rowIndex, event.itemIndex ?? 0);
    }
  }

  private showItemAt(
    collectionView: CollectionViewView,
    rowIndex: number,
    itemIndex: number
  ): void {
    const item = collectionView.getDataSourceItemForIndex(
      rowIndex,
      itemIndex
    ) as LumenWowItem | undefined;
    if (item) {
      this.getBackdrop()?.showStory(item);
    }
  }

  private openDetails(event: CollectionViewEvent): void {
    if (event.itemIndex === undefined) {
      return;
    }
    const item = event.view.getDataSourceItemForIndex(
      event.rowIndex,
      event.itemIndex
    ) as LumenWowItem | undefined;
    if (!item) {
      return;
    }
    this.present(LumenTextToSpeechDetailsPage({
      id: `lumenSpeechDetails_${item.id}`,
      storyId: normalizeLumenTextToSpeechStoryId(item.id),
    }));
  }

  private getBackdrop(): LumenAtmosphericBackdropView | undefined {
    return this.getSubView<LumenAtmosphericBackdropView>('lumenSpeechBrowseBackdrop');
  }

}
