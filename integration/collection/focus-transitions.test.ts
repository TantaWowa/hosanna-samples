import type { HosannaTestClient } from '@tantawowa/hosanna-tools/testing';
import { test, expect } from '../fixture';
import { waitForText } from '../support/assertions';
import { openRig } from '../support/rig';

const RIG = 'CollectionViewFocusTransitionsRig';
const COLLECTION_ID = 'focusTransitionsCollection';
const CONFIG_LABEL_ID = 'focusTransitionsConfigLabel';
const BLUR_TARGET_ID = 'focusTransitionsBlurTarget';
const SELECTION_STATUS_ID = 'focusTransitionsSelectionStatus';
const MUTATION_ROW_ID = 'focus-transition-runtime-mutation';
const TOTAL_ROW_COUNT = 31;
const LAST_ROW_INDEX = TOTAL_ROW_COUNT - 1;
const SUPPLEMENTARY_HEADER_ROW_INDEX = 12;
const PHYSICAL_PRESS_SETTLE_MS = 200;

async function waitForPosition(
  hs: HosannaTestClient,
  rowIndex: number,
  itemIndex?: number,
  stableMs = 100,
) {
  const collection = hs.collection.byId(COLLECTION_ID);
  return hs.wait.forData(
    () => collection.state(),
    state =>
      state.focusedRowIndex === rowIndex &&
      (itemIndex === undefined || state.focusedItemIndex === itemIndex),
    {
      timeoutMs: 10_000,
      stableMs,
      description: `focus transition rig to reach row ${rowIndex}${itemIndex === undefined ? '' : ` item ${itemIndex}`}`,
    },
  );
}

async function moveVertically(
  hs: HosannaTestClient,
  fromRow: number,
  toRow: number,
): Promise<void> {
  const key = toRow > fromRow ? 'Down' : 'Up';
  const direction = toRow > fromRow ? 1 : -1;
  for (let rowIndex = fromRow + direction; rowIndex !== toRow + direction; rowIndex += direction) {
    const currentRowIndex = rowIndex - direction;
    if (currentRowIndex === SUPPLEMENTARY_HEADER_ROW_INDEX) {
      // Down exits the current header before moving to the next row. In the reverse direction,
      // Up first enters the current row's header before the next Up moves to the previous row.
      await hs.remote.press(key);
      await hs.wait.forIdle({
        timeoutMs: 10_000,
        stableMs: 100,
        description: `${key} supplementary focus stop in row ${currentRowIndex}`,
      });
    }
    await hs.remote.press(key);
    await waitForPosition(hs, rowIndex);
  }
}

async function expectCollectionFocus(hs: HosannaTestClient): Promise<void> {
  const focus = await hs.focus.current();
  expect(focus?.id).toBe(COLLECTION_ID);
}

async function confirmSelection(
  hs: HosannaTestClient,
  sequence: number,
  kind: 'Header' | 'Cell',
  rowIndex: number,
): Promise<void> {
  await hs.remote.pressSequence(['Select'], PHYSICAL_PRESS_SETTLE_MS);
  await waitForText(
    hs,
    hs.control.byId(SELECTION_STATUS_ID),
    `Selection ${sequence} · ${kind} focus confirmed · row ${rowIndex + 1}`,
  );
}

async function holdToBoundary(
  hs: HosannaTestClient,
  key: 'Down' | 'Up',
  rowIndex: number,
): Promise<void> {
  await hs.remote.keyDown(key);
  try {
    await waitForPosition(hs, rowIndex, undefined, 0);
  } finally {
    await hs.remote.keyUp(key);
  }
  await hs.wait.forIdle({
    timeoutMs: 10_000,
    stableMs: 250,
    description: `${key} hold release to settle on focus-transition row ${rowIndex}`,
  });
  await waitForPosition(hs, rowIndex);
  await expectCollectionFocus(hs);
}

test('supports every CollectionView default plus appearance and reduced-motion launch modes', async ({ hs }) => {
  const defaults = [
    ['continuous', 'CONTINUOUS'],
    ['instant', 'INSTANT'],
    ['startEnd', 'START/END'],
  ] as const;

  for (const [launchValue, label] of defaults) {
    await openRig(hs, RIG, COLLECTION_ID, { focusTransitionDefault: launchValue });
    const state = await waitForPosition(hs, 0, 0);
    expect(state.totalRowCount).toBe(TOTAL_ROW_COUNT);
    expect(state.rows[0].dataSourceRowId).toBe('focus-transition-normal-default');
    expect(state.rows[0].rowLabel).toContain(`default ${label}`);
    expect(state.rows[5].dataSourceRowId).toBe('focus-transition-custom-default');
    expect(state.rows[5].rowLabel).toContain(`default ${label}`);
    await expectCollectionFocus(hs);
  }

  await openRig(hs, RIG, COLLECTION_ID, {
    focusTransitionDefault: 'startEnd',
    focusIndicatorAppearance: 'onTop',
    focusReducedMotion: 'true',
  });
  const reducedState = await waitForPosition(hs, 0, 0);
  await waitForText(hs, hs.control.byId(CONFIG_LABEL_ID), /Default: INSTANT · ON TOP · REDUCED MOTION/);
  expect(reducedState.rows[1].rowLabel).toContain('reduced→instant');
  expect(reducedState.rows[3].rowLabel).toContain('reduced→instant');

  await openRig(hs, RIG, COLLECTION_ID, { focusIndicatorAppearance: 'behind' });
  await waitForPosition(hs, 0, 0);
  await waitForText(hs, hs.control.byId(CONFIG_LABEL_ID), /Default: CONTINUOUS · BEHIND · NORMAL MOTION/);
});

test('settles start/end at the final item before a held key is released', async ({ hs }) => {
  await openRig(hs, RIG, COLLECTION_ID);
  await waitForPosition(hs, 0, 0);
  await moveVertically(hs, 0, 3);

  await hs.remote.keyDown('Right');
  try {
    const heldAtBoundary = await waitForPosition(hs, 3, 7);
    expect(heldAtBoundary.rows[3].dataSourceRowId).toBe('focus-transition-normal-start-end');
    await expectCollectionFocus(hs);
    await hs.proof.capture('focus-transition-held-boundary', {
      description: 'Start/end focus is settled on the last tile while Right is still held',
      controls: { collection: hs.control.byId(COLLECTION_ID) },
      includeHierarchy: true,
    });
  } finally {
    await hs.remote.keyUp('Right');
  }

  await hs.wait.forIdle({ timeoutMs: 10_000, stableMs: 250, description: 'held boundary release to settle' });
  await hs.remote.press('Right');
  await waitForPosition(hs, 3, 7);
  await expectCollectionFocus(hs);
});

test('reanchors custom-row instant focus after held horizontal scrolling settles', async ({ hs }) => {
  await openRig(hs, RIG, COLLECTION_ID);
  await waitForPosition(hs, 0, 0);
  await moveVertically(hs, 0, 6);

  await hs.remote.keyDown('Right');
  try {
    const heldAtBoundary = await waitForPosition(hs, 6, 7);
    expect(heldAtBoundary.rows[6].dataSourceRowId).toBe('focus-transition-custom-instant');
    await expectCollectionFocus(hs);
    await hs.proof.capture('focus-transition-custom-instant-held-boundary', {
      description: 'Custom-row Instant focus is reanchored on the final tile while Right remains held',
      controls: { collection: hs.control.byId(COLLECTION_ID) },
      includeHierarchy: true,
    });
  } finally {
    await hs.remote.keyUp('Right');
  }

  await hs.wait.forIdle({
    timeoutMs: 10_000,
    stableMs: 250,
    description: 'custom-row instant boundary release to settle',
  });
  await hs.remote.press('Left');
  await waitForPosition(hs, 6, 6);
  await hs.remote.press('Right');
  await waitForPosition(hs, 6, 7);
  await expectCollectionFocus(hs);
});

test('clears hidden and styled state, then exercises mixed per-item overrides', async ({ hs }) => {
  await openRig(hs, RIG, COLLECTION_ID);
  await waitForPosition(hs, 0, 0);
  await moveVertically(hs, 0, 3);

  await hs.remote.pressSequence(['Right', 'Right', 'Right', 'Right', 'Right', 'Right', 'Right'], 120);
  await waitForPosition(hs, 3, 7);
  await moveVertically(hs, 3, 5);
  const visibleAfterHidden = await waitForPosition(hs, 5);
  expect(visibleAfterHidden.rows[4].dataSourceRowId).toBe('focus-transition-hidden-start-end-cleanup');
  expect(visibleAfterHidden.rows[5].dataSourceRowId).toBe('focus-transition-custom-default');

  await moveVertically(hs, 5, 8);
  await hs.remote.press('Right');
  await waitForPosition(hs, 8, 1);
  await moveVertically(hs, 8, 9);
  expect((await waitForPosition(hs, 9)).rows[9].dataSourceRowId)
    .toBe('focus-transition-style-cleanup');

  await moveVertically(hs, 9, 10);
  await hs.remote.pressSequence(['Right', 'Right', 'Right'], 160);
  const mixed = await waitForPosition(hs, 10, 3);
  expect(mixed.rows[10].dataSourceRowId).toBe('focus-transition-mixed-items');
  await hs.proof.capture('focus-transition-mixed-item-style', {
    description: 'One pooled indicator uses the fourth item transition and visual-style override',
    controls: { collection: hs.control.byId(COLLECTION_ID) },
    includeHierarchy: true,
  });
  await expectCollectionFocus(hs);
});

test('exercises every per-item transition on the button-shaped row', async ({ hs }) => {
  await openRig(hs, RIG, COLLECTION_ID);
  await waitForPosition(hs, 0, 0);
  await moveVertically(hs, 0, 11);

  const buttonRow = await waitForPosition(hs, 11, 0);
  expect(buttonRow.rows[11].dataSourceRowId).toBe('focus-transition-button-items');
  await hs.remote.pressSequence(['Right', 'Right'], 160);
  await waitForPosition(hs, 11, 2);
  await expectCollectionFocus(hs);
  await hs.proof.capture('focus-transition-button-items', {
    description: 'Button-shaped cells turn blue on focus and exercise Continuous, Instant, and Start/End without a shared ring',
    controls: { collection: hs.control.byId(COLLECTION_ID) },
    includeHierarchy: true,
  });
});

for (const transition of ['continuous', 'instant', 'startEnd'] as const) {
  test(`${transition} rows preserve supplementary focus rules through holds and rapid presses`, async ({ hs }) => {
    await openRig(hs, RIG, COLLECTION_ID, { focusTransitionDefault: transition });
    await waitForPosition(hs, 0, 0);
    await moveVertically(hs, 0, SUPPLEMENTARY_HEADER_ROW_INDEX - 1);

    // A short Down into the row stops on its header; short Down/Up within the
    // row continues to alternate between the remembered cell and that header.
    await hs.remote.pressSequence(['Down'], PHYSICAL_PRESS_SETTLE_MS);
    const entered = await waitForPosition(hs, SUPPLEMENTARY_HEADER_ROW_INDEX, 0);
    expect(entered.rows[SUPPLEMENTARY_HEADER_ROW_INDEX].dataSourceRowId)
      .toBe('focus-transition-supplementary-header');
    expect(entered.rows[SUPPLEMENTARY_HEADER_ROW_INDEX].rowLabel)
      .toContain('no focus-transition animation');
    await confirmSelection(hs, 1, 'Header', SUPPLEMENTARY_HEADER_ROW_INDEX);

    await hs.remote.pressSequence(['Down'], PHYSICAL_PRESS_SETTLE_MS);
    await waitForPosition(hs, SUPPLEMENTARY_HEADER_ROW_INDEX, 0);
    await confirmSelection(hs, 2, 'Cell', SUPPLEMENTARY_HEADER_ROW_INDEX);
    await hs.remote.pressSequence(['Up'], PHYSICAL_PRESS_SETTLE_MS);
    await waitForPosition(hs, SUPPLEMENTARY_HEADER_ROW_INDEX, 0);
    await confirmSelection(hs, 3, 'Header', SUPPLEMENTARY_HEADER_ROW_INDEX);

    // Held Down starts on the header and crosses every remaining transition
    // row. Held Up then skips that header on the reverse journey.
    await holdToBoundary(hs, 'Down', LAST_ROW_INDEX);
    await confirmSelection(hs, 4, 'Cell', LAST_ROW_INDEX);
    await holdToBoundary(hs, 'Up', 0);
    await confirmSelection(hs, 5, 'Cell', 0);

    // After both holds, ordinary navigation must still stop on the header.
    await moveVertically(hs, 0, SUPPLEMENTARY_HEADER_ROW_INDEX - 1);
    await hs.remote.pressSequence(['Down'], PHYSICAL_PRESS_SETTLE_MS);
    await waitForPosition(hs, SUPPLEMENTARY_HEADER_ROW_INDEX, 0);
    await confirmSelection(hs, 6, 'Header', SUPPLEMENTARY_HEADER_ROW_INDEX);

    // Queue a rapid Down/Up pair while the row transition is still active.
    // Down restores the cell and Up takes the same header again.
    await hs.remote.pressSequence(['Down', 'Up'], 120);
    await hs.wait.forIdle({
      timeoutMs: 10_000,
      stableMs: 250,
      description: `${transition} rapid header-cell-header reversal`,
    });
    await waitForPosition(hs, SUPPLEMENTARY_HEADER_ROW_INDEX, 0);
    await confirmSelection(hs, 7, 'Header', SUPPLEMENTARY_HEADER_ROW_INDEX);

    await hs.proof.capture(`focus-transition-${transition}-supplementary-lifecycle`, {
      description: `${transition} CollectionView focus transitions preserve README header behavior for short, rapid, and held vertical input`,
      controls: {
        collection: hs.control.byId(COLLECTION_ID),
        selectionStatus: hs.control.byId(SELECTION_STATUS_ID),
      },
      includeHierarchy: true,
    });
  });
}

test('keeps fixed, hybrid, and sticky transition rows focused through both edges', async ({ hs }) => {
  await openRig(hs, RIG, COLLECTION_ID);
  await waitForPosition(hs, 0, 0);

  await moveVertically(hs, 0, 15);
  expect((await waitForPosition(hs, 15)).rows[15].dataSourceRowId)
    .toBe('focus-transition-strategy-fixed-start-end');
  await hs.remote.press('Right');
  await waitForPosition(hs, 15, 1);

  await moveVertically(hs, 15, 18);
  expect((await waitForPosition(hs, 18)).rows[18].dataSourceRowId)
    .toBe('focus-transition-strategy-hybrid-start-end');
  await hs.remote.pressSequence(['Right', 'Right', 'Right'], 120);
  await waitForPosition(hs, 18, 3);

  await moveVertically(hs, 18, LAST_ROW_INDEX);
  await hs.remote.press('Down');
  await waitForPosition(hs, LAST_ROW_INDEX);
  await expectCollectionFocus(hs);
  const bottom = await hs.collection.byId(COLLECTION_ID).state();
  expect(bottom.rows.slice(19).map(row => row.dataSourceRowId)).toEqual([
    'focus-transition-sticky-continuous',
    'focus-transition-sticky-continuous-child',
    'focus-transition-sticky-continuous-content-portrait',
    'focus-transition-sticky-continuous-content-square',
    'focus-transition-sticky-instant',
    'focus-transition-sticky-instant-child',
    'focus-transition-sticky-instant-content-wide',
    'focus-transition-sticky-instant-content-square',
    'focus-transition-sticky-start-end',
    'focus-transition-sticky-start-end-child',
    'focus-transition-sticky-start-end-content-portrait',
    'focus-transition-sticky-start-end-content-wide',
  ]);

  await moveVertically(hs, LAST_ROW_INDEX, 0);
  await hs.remote.press('Up');
  await waitForPosition(hs, 0);
  await expectCollectionFocus(hs);
});

test('inserts and removes a row while a transition is active without losing focus', async ({ hs }) => {
  await openRig(hs, RIG, COLLECTION_ID);
  await waitForPosition(hs, 0, 0);
  await moveVertically(hs, 0, 18);

  await hs.remote.press('Right');
  await waitForPosition(hs, 18, 1);
  await hs.remote.press('InstantReplay');
  const inserted = await hs.wait.forData(
    () => hs.collection.byId(COLLECTION_ID).state(),
    state => state.totalRowCount === TOTAL_ROW_COUNT + 1 &&
      state.rows[19]?.dataSourceRowId === MUTATION_ROW_ID,
    { timeoutMs: 10_000, stableMs: 100, description: 'runtime transition row insertion' },
  );
  expect(inserted.focusedRowIndex).toBe(18);
  expect(inserted.rows[18].dataSourceRowId).toBe('focus-transition-strategy-hybrid-start-end');
  await expectCollectionFocus(hs);

  await hs.remote.press('Right');
  await waitForPosition(hs, 18, 2);
  await hs.remote.press('InstantReplay');
  const removed = await hs.wait.forData(
    () => hs.collection.byId(COLLECTION_ID).state(),
    state => state.totalRowCount === TOTAL_ROW_COUNT &&
      !state.rows.some(row => row.dataSourceRowId === MUTATION_ROW_ID),
    { timeoutMs: 10_000, stableMs: 100, description: 'runtime transition row removal' },
  );
  expect(removed.focusedRowIndex).toBe(18);
  await expectCollectionFocus(hs);
});

test('clears a held start/end transition on blur and restores the same CollectionView position', async ({ hs }) => {
  await openRig(hs, RIG, COLLECTION_ID);
  await waitForPosition(hs, 0, 0);
  await moveVertically(hs, 0, 3);

  await hs.remote.keyDown('Right');
  let itemAtBlur = 0;
  try {
    await hs.wait.forData(
      () => hs.collection.byId(COLLECTION_ID).state(),
      state => state.focusedRowIndex === 3 && state.focusedItemIndex > 0,
      { timeoutMs: 10_000, description: 'start/end movement before blur' },
    );
    await hs.remote.press('Play');
    await hs.wait.forFocus(hs.control.byId(BLUR_TARGET_ID), { timeoutMs: 10_000 });
    itemAtBlur = (await hs.collection.byId(COLLECTION_ID).state()).focusedItemIndex;
  } finally {
    await hs.remote.keyUp('Right');
  }

  await hs.remote.press('Play');
  const restored = await waitForPosition(hs, 3, itemAtBlur);
  expect(restored.rows[3].dataSourceRowId).toBe('focus-transition-normal-start-end');
  await expectCollectionFocus(hs);
  await hs.proof.capture('focus-transition-blur-reentry', {
    description: 'Play blurs during a held start/end transition and restores the same focused tile',
    controls: {
      collection: hs.control.byId(COLLECTION_ID),
      blurTarget: hs.control.byId(BLUR_TARGET_ID),
    },
    includeHierarchy: true,
  });
});
