// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenSeasonStoryRigViewStruct, LumenSeasonStoryRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenSeasonStoryRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenSeasonStoryRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenSeasonStoryRig-generated-struct';

export { LumenSeasonStoryRigViewStruct, LumenSeasonStoryRig };

import {
  CollectionEventType,
  CollectionViewDirection,
} from '@hs-src/hosanna-list/CollectionViewAPI';
import {
  CollectionView,
  CollectionViewEvent,
  CollectionViewView,
} from '@hs-src/hosanna-list/CollectionView';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import {
  buildLumenWowRows,
  LumenWowDataSourceRow,
  LumenWowRowDefinition,
  LumenWowItem,
} from './LumenWowContent';
import { BaseLumenScreenView } from './BaseLumenScreen';
import {
  LumenSeasonStoryBackdrop,
  LumenSeasonStoryBackdropView,
} from './LumenSeasonStoryBackdrop';

export const LUMEN_SEASON_STORY_ROWS: LumenWowRowDefinition[] = [
  {
    id: 'lumen-season-signal',
    label: 'SEASON 01  /  THE SIGNAL',
    settingsKey: 'rows.wow.atmosphere.cyan',
    imageVariant: 'landscape',
    storyIds: ['aurora-coast', 'glacial-cave', 'ocean-luminescence', 'forest-whispers', 'desert-observatory'],
    cellStyleKeys: ['cells.wow.atmosphereGlass', 'cells.wow.atmosphereLine'],
    accentColor: '#83F2F0',
  },
  {
    id: 'lumen-season-crossing',
    label: 'SEASON 02  /  THE CROSSING',
    settingsKey: 'rows.wow.atmosphere.violet',
    imageVariant: 'landscape',
    storyIds: ['desert-observatory', 'forest-whispers', 'ocean-luminescence', 'aurora-coast', 'glacial-cave'],
    cellStyleKeys: ['cells.wow.atmosphereLine', 'cells.wow.atmosphereGlass'],
    accentColor: '#FFC56D',
  },
  {
    id: 'lumen-season-city',
    label: 'SEASON 03  /  THE HIGH CITY',
    settingsKey: 'rows.wow.atmosphere.amber',
    imageVariant: 'landscape',
    storyIds: ['urban-reflections', 'desert-observatory', 'storm-canyon', 'glacial-cave', 'ocean-luminescence'],
    cellStyleKeys: ['cells.wow.atmosphereGlass', 'cells.wow.atmosphereMinimal'],
    accentColor: '#FFE3A5',
  },
  {
    id: 'lumen-season-weather',
    label: 'SEASON 04  /  THE WEATHER',
    settingsKey: 'rows.wow.atmosphere.violet',
    imageVariant: 'landscape',
    storyIds: ['storm-canyon', 'volcanic-night', 'urban-reflections', 'glacial-cave', 'forest-whispers'],
    cellStyleKeys: ['cells.wow.atmosphereLine', 'cells.wow.atmosphereGlass'],
    accentColor: '#B69CFF',
  },
  {
    id: 'lumen-season-light',
    label: 'SEASON 05  /  FIRST LIGHT',
    settingsKey: 'rows.wow.atmosphere.quiet',
    imageVariant: 'landscape',
    storyIds: ['aurora-coast', 'ocean-luminescence', 'forest-whispers', 'desert-observatory', 'urban-reflections'],
    cellStyleKeys: ['cells.wow.atmosphereMinimal', 'cells.wow.atmosphereGlass'],
    accentColor: '#FFD98A',
  },
  {
    id: 'lumen-season-recommendations',
    label: 'YOU MIGHT ALSO LIKE',
    settingsKey: 'rows.wow.seasonStory.recommendations',
    imageVariant: 'backdrop',
    storyIds: ['ocean-luminescence', 'forest-whispers', 'storm-canyon', 'urban-reflections'],
    cellStyleKeys: ['cells.wow.cinematicRounded'],
    accentColor: '#F2F5FF',
  },
];

const STORY_ROW_COUNT = 5;
const OUTRO_PROGRESS = 1.25;
const INITIAL_FOCUS_RETRY_DELAY_MS = 16;
const INITIAL_FOCUS_MAX_ATTEMPTS = 30;

@view('LumenSeasonStoryRig')
export class LumenSeasonStoryRigView extends BaseLumenScreenView<LumenSeasonStoryRigState> {
  @state private dataSource = new CollectionViewDataSource([]);

  protected readonly bundleName = 'lumen-season-story';

  private initialItem!: LumenWowItem;
  private sourceRows: LumenWowDataSourceRow[] = [];
  
  
  private initialFocusTimer: ReturnType<typeof setTimeout> | undefined;
  private initialFocusAttempt = 0;

  protected override onBundleLoaded(): void {
    const rows = buildLumenWowRows(LUMEN_SEASON_STORY_ROWS);
    const initialItem = rows[0]?.items[0];
    if (!initialItem) {
      throw new Error('LUMEN Season Story bundle has no story rows');
    }
    this.sourceRows = rows;
    this.initialItem = initialItem;
    
    
    this.dataSource.replaceAllRows(rows);
  }

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    const screenWidth = 1920;
    const screenHeight = 1080;
    return [
      Group([
        LumenSeasonStoryBackdrop({
          id: 'lumenSeasonStoryBackdrop',
          initialProgress: 0,
          initialEpisodeTitle: this.initialItem.title,
          initialEpisodeMetadata: this.initialItem.metadata,
          initialEpisodeDescription: this.initialItem.description,
          width: screenWidth,
          height: screenHeight,
        }),
        CollectionView({
          id: 'lumenSeasonStoryCollection',
          dataSource: this.dataSource,
          rowSpacing: 0,
          viewportHeight: screenHeight,
          baseAnimationDuration: 900,
          fastScrollDuration: 420,
          pointerScrollSnapToFocus: false,
          clippingRect: [0, 0, screenWidth, screenHeight],
        })
          .onRowFocus((event) => this.onRowFocus(event))
          .onItemFocus((event) => this.onItemFocus(event))
          .isInitialFocus(),
      ]),
    ];
  }


  override onDisappear(): void {
    this.cancelInitialFocusTimer();
    const collectionView = this.getCollectionView();
    if (collectionView) {
      this.restoreAllCellOpacity(collectionView);
    }
    super.onDisappear();
  }

  override onAppear(): void {
    super.onAppear();
    // Loaded views replace the async bundle-loading skeleton. Native focus can
    // otherwise remain on a passive backdrop group from that reconciliation,
    // so restore the authored initial CollectionView focus after the new tree
    // has mounted.
    this.cancelInitialFocusTimer();
    this.scheduleInitialCollectionFocus(0);
  }

  override onWillReuse(): void {
    this.cancelInitialFocusTimer();
    super.onWillReuse();
  }

  private scheduleInitialCollectionFocus(delayMs: number): void {
    this.initialFocusTimer = setTimeout(() => {
      this.initialFocusTimer = undefined;
      this.initialFocusAttempt++;
      if (this.getCollectionView()) {
        this.setFocusedSubview('lumenSeasonStoryCollection');
        this.initialFocusAttempt = 0;
        return;
      }
      if (this.initialFocusAttempt < INITIAL_FOCUS_MAX_ATTEMPTS) {
        this.scheduleInitialCollectionFocus(INITIAL_FOCUS_RETRY_DELAY_MS);
      }
    }, delayMs);
  }

  private cancelInitialFocusTimer(): void {
    if (this.initialFocusTimer !== undefined) {
      clearTimeout(this.initialFocusTimer);
      this.initialFocusTimer = undefined;
    }
    this.initialFocusAttempt = 0;
  }

  private onRowFocus(event: CollectionViewEvent): void {
    const backdrop = this.getBackdrop();
    if (!backdrop) {
      return;
    }
    if (event.type === CollectionEventType.RowFocusing) {
      const outgoingRowIndex = event.view.focusedIndices[0];
      const transitionPercent = Math.max(0, Math.min(1, event.percent ?? 0));
      const outgoingOpacity = 1 - Math.min(1, transitionPercent * 3.2);
      this.setRowCellOpacity(event.view, outgoingRowIndex, outgoingOpacity);
      this.setRowCellOpacity(event.view, event.rowIndex, 1);
      const progress = progressForLumenSeasonFocus(
        event.rowIndex,
        event.percent ?? 0,
        event.direction ?? CollectionViewDirection.None
      );
      backdrop.setJourneyProgress(progress);
      return;
    }
    if (event.type === CollectionEventType.RowFocused) {
      this.setRowCellOpacity(event.view, event.rowIndex, 1);
      const progress = progressForLumenSeasonRow(event.rowIndex);
      backdrop.setJourneyProgress(progress);
      this.showEpisodeAt(
        event.view,
        event.rowIndex,
        event.view.focusedIndices[1]
      );
    }
  }

  private onItemFocus(event: CollectionViewEvent): void {
    if (event.type === CollectionEventType.ItemBlurred) {
      const nextIndices = event.view.getNextItemIndices();
      this.showEpisodeAt(event.view, nextIndices[0], nextIndices[1]);
      return;
    }

    if (event.type === CollectionEventType.ItemFocused) {
      this.showEpisodeAt(event.view, event.rowIndex, event.itemIndex ?? 0);
    }
  }

  private showEpisodeAt(
    collectionView: CollectionViewView,
    rowIndex: number,
    itemIndex: number
  ): void {
    const item = collectionView.getDataSourceItemForIndex(
      rowIndex,
      itemIndex
    ) as LumenWowItem | undefined;
    if (item) {
      this.getBackdrop()?.showEpisodeSummary(item);
    }
  }

  private getBackdrop(): LumenSeasonStoryBackdropView | undefined {
    return this.getSubView<LumenSeasonStoryBackdropView>(
      'lumenSeasonStoryBackdrop'
    );
  }

  private getCollectionView(): CollectionViewView | undefined {
    return this.getSubView<CollectionViewView>('lumenSeasonStoryCollection');
  }

  private setRowCellOpacity(
    collectionView: CollectionViewView,
    rowIndex: number,
    opacity: number
  ): void {
    const row = collectionView.getDataSourceRowForIndex(rowIndex);
    if (!row) {
      return;
    }
    for (let itemIndex = 0; itemIndex < row.items.length; itemIndex++) {
      const focusHolder = collectionView
        .getCellForIndex(rowIndex, itemIndex)
        ?.getFocusHolder();
      if (focusHolder) {
        focusHolder.opacity = opacity;
      }
    }
  }

  private restoreAllCellOpacity(collectionView: CollectionViewView): void {
    const rows = collectionView.getRows();
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      this.setRowCellOpacity(collectionView, rowIndex, 1);
    }
  }
}

export function progressForLumenSeasonRow(
  rowIndex: number
): number {
  if (rowIndex >= STORY_ROW_COUNT) {
    return OUTRO_PROGRESS;
  }
  return Math.max(0, Math.min(rowIndex / (STORY_ROW_COUNT - 1), 1));
}

export function progressForLumenSeasonFocus(
  targetRowIndex: number,
  focusPercent: number,
  direction: CollectionViewDirection
): number {
  const percent = Math.max(0, Math.min(focusPercent, 1));
  let fractionalRowIndex = targetRowIndex;
  if (direction === CollectionViewDirection.Forward) {
    fractionalRowIndex = targetRowIndex - 1 + percent;
  } else if (direction === CollectionViewDirection.Backward) {
    fractionalRowIndex = targetRowIndex + 1 - percent;
  }
  if (fractionalRowIndex <= STORY_ROW_COUNT - 1) {
    return Math.max(0, fractionalRowIndex / (STORY_ROW_COUNT - 1));
  }
  return Math.min(
    OUTRO_PROGRESS,
    1 + (fractionalRowIndex - (STORY_ROW_COUNT - 1)) * (OUTRO_PROGRESS - 1)
  );
}
