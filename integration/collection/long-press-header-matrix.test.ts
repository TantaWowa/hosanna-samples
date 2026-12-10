import type {
  HosannaCollectionState,
  HosannaTestClient,
} from '@tantawowa/hosanna-tools/testing';
import { test, expect } from '../fixture';
import { waitForText } from '../support/assertions';
import { hideBrowserElementById } from '../support/browser';
import { openRig } from '../support/rig';

const RIG = 'CollectionViewSupplementaryViewsRig';
const COLLECTION_ID = 'supplementaryViewCollection';
const CYCLE_BUTTON_ID = 'supplementaryViewCycleMode';
const SLOT_ID = 'supplementaryViewFocusSlot';
const HEADER_MATRIX_ARG = 'headerMatrix';
const LAST_ROW_INDEX = 7;
const PRESS_SETTLE_MS = 200;

function cellSlot(rowIndex: number, rowId: string, itemIndex = 0): string {
  return `SLOT: CELL row ${rowIndex} item ${itemIndex} (${rowId})`;
}

function headerSlot(rowIndex: number, rowId: string): string {
  return `SLOT: HEADER row ${rowIndex} (${rowId})`;
}

async function waitForRow(
  hs: HosannaTestClient,
  rowIndex: number,
  stableMs = 100,
): Promise<HosannaCollectionState> {
  return hs.wait.forData(
    () => hs.collection.byId(COLLECTION_ID).state(),
    state => state.focusedRowIndex === rowIndex,
    {
      timeoutMs: 10_000,
      intervalMs: 20,
      stableMs,
      description: `long-press header matrix to reach row ${rowIndex}`,
    },
  );
}

async function pressAndExpectSlot(
  hs: HosannaTestClient,
  key: 'Down' | 'Up',
  slot: string,
): Promise<void> {
  await hs.remote.pressSequence([key], PRESS_SETTLE_MS);
  await waitForText(hs, hs.control.byId(SLOT_ID), slot);
}

async function holdToBoundary(
  hs: HosannaTestClient,
  key: 'Down' | 'Up',
  rowIndex: number,
  slot: string,
): Promise<HosannaCollectionState> {
  await hs.remote.keyDown(key);
  try {
    await waitForRow(hs, rowIndex, 0);
  } finally {
    await hs.remote.keyUp(key);
  }
  await hs.wait.forIdle({
    timeoutMs: 10_000,
    stableMs: 250,
    description: `${key} long press to settle on matrix row ${rowIndex}`,
  });
  await waitForText(hs, hs.control.byId(SLOT_ID), slot);
  return waitForRow(hs, rowIndex);
}

test('long-press header matrix preserves cell/header stops for short, held, and mixed-row navigation', async ({ hs }) => {
  await openRig(hs, RIG, CYCLE_BUTTON_ID, {
    [HEADER_MATRIX_ARG]: 'long-press',
  });
  if (hs.descriptor.browserCdpEndpoint) {
    await hideBrowserElementById(hs, 'cors-warning');
  }
  await hs.wait.forFocus(hs.control.byId(CYCLE_BUTTON_ID));
  await waitForText(hs, hs.control.byId(SLOT_ID), cellSlot(0, 'h0-focusable'));

  // Entering the collection takes H0. A second short Down restores H0's cell.
  await pressAndExpectSlot(hs, 'Down', headerSlot(0, 'h0-focusable'));
  await hs.wait.forFocus(hs.control.byId(COLLECTION_ID));
  await pressAndExpectSlot(hs, 'Down', cellSlot(0, 'h0-focusable'));

  // A completed hold from a cell skips every intermediate supplementary stop.
  let state = await holdToBoundary(
    hs,
    'Down',
    LAST_ROW_INDEX,
    cellSlot(LAST_ROW_INDEX, 'h7-focusable', 4),
  );
  expect(state.rows[LAST_ROW_INDEX].dataSourceRowId).toBe('h7-focusable');

  // Held Up skips H7/H6/H4/H2/H1/H0; short Up still takes H0.
  state = await holdToBoundary(hs, 'Up', 0, cellSlot(0, 'h0-focusable'));
  expect(state.rows[0].dataSourceRowId).toBe('h0-focusable');
  await pressAndExpectSlot(hs, 'Up', headerSlot(0, 'h0-focusable'));

  // A hold beginning on a header leaves it and reaches the opposite boundary.
  await holdToBoundary(
    hs,
    'Down',
    LAST_ROW_INDEX,
    cellSlot(LAST_ROW_INDEX, 'h7-focusable', 4),
  );

  // Re-enter the matrix and prove the mixed sequence: consecutive focusable
  // headers, passive P3, focusable H4, hidden X5, then focusable H6/H7.
  await holdToBoundary(hs, 'Up', 0, cellSlot(0, 'h0-focusable'));
  const mixedStops: readonly ['Down', string][] = [
    ['Down', headerSlot(1, 'h1-focusable')],
    ['Down', cellSlot(1, 'h1-focusable')],
    ['Down', cellSlot(1, 'h1-focusable', 4)],
    ['Down', headerSlot(2, 'h2-focusable')],
    ['Down', cellSlot(2, 'h2-focusable')],
    ['Down', cellSlot(2, 'h2-focusable', 1)],
    ['Down', cellSlot(2, 'h2-focusable', 2)],
    ['Down', cellSlot(2, 'h2-focusable', 3)],
    ['Down', cellSlot(3, 'p3-passive')],
    ['Down', headerSlot(4, 'h4-focusable')],
    ['Down', cellSlot(4, 'h4-focusable')],
    ['Down', cellSlot(4, 'h4-focusable', 4)],
    ['Down', cellSlot(5, 'x5-hidden')],
    ['Down', cellSlot(5, 'x5-hidden', 1)],
    ['Down', cellSlot(5, 'x5-hidden', 2)],
    ['Down', cellSlot(5, 'x5-hidden', 3)],
    ['Down', headerSlot(6, 'h6-focusable')],
    ['Down', cellSlot(6, 'h6-focusable')],
    ['Down', headerSlot(7, 'h7-focusable')],
    ['Down', cellSlot(7, 'h7-focusable')],
  ];
  for (const [key, slot] of mixedStops) {
    await pressAndExpectSlot(hs, key, slot);
  }

  // The reverse short-press rule remains intact after both long journeys.
  await pressAndExpectSlot(hs, 'Up', headerSlot(7, 'h7-focusable'));
  await holdToBoundary(hs, 'Up', 0, cellSlot(0, 'h0-focusable'));

  await hs.proof.capture('long-press-header-matrix', {
    description: 'Video-matched supplementary matrix proves short, held, reverse, passive, and hidden header focus semantics',
    controls: {
      collection: hs.control.byId(COLLECTION_ID),
      focusSlot: hs.control.byId(SLOT_ID),
    },
    includeHierarchy: true,
  });
});
