import {
  RemoteDebugCommand,
  type HosannaCollectionState,
  type HosannaTestClient,
} from '@tantawowa/hosanna-tools/testing';
import { test, expect } from '../fixture';
import { waitForText } from '../support/assertions';
import { hideBrowserElementById } from '../support/browser';
import { openRig } from '../support/rig';

const RIG = 'CollectionViewRepeatFocusHandoverRig';
const COLLECTION_ID = 'repeatFocusHandoverCollection';
const TOP_FIRST_BUTTON_ID = 'repeatFocusHandoverTopButton1';
const BRIDGE_FIRST_BUTTON_ID = 'repeatFocusHandoverBridgeButton1';
const SUPPLEMENTARY_STATUS_ID = 'repeatFocusLifecycleSupplementaryStatus';
const LIFECYCLE_MODE_ARG = 'repeatFocusLifecycleMode';
const ROW_COUNT = 16;
const LAST_ROW_INDEX = ROW_COUNT - 1;
const MAX_PROGRESS_INDEX = LAST_ROW_INDEX - 3;
const MAX_RESTART_START_INDEX = MAX_PROGRESS_INDEX - 2;
// The debugger schedules key-up 50 ms after pressSequence sends key-down. Leave
// enough time for the app tick to consume that release before the next gesture.
const PHYSICAL_PRESS_SETTLE_MS = 200;

type LifecycleMode = 'plain' | 'headers' | 'mixed';
type SupplementaryKind = 'none' | 'header' | 'footer' | 'both';
type LifecycleRowType = 'HorizontalRow' | 'GridRow' | 'ListRow';
type SGTreeNode = {
  id?: string;
  children?: SGTreeNode[];
};
type SGTreeResponse = SGTreeNode & { data?: SGTreeNode };

const lifecycleModes: LifecycleMode[] = ['plain', 'headers', 'mixed'];

function expectedSupplementaryKind(mode: LifecycleMode, rowIndex: number): SupplementaryKind {
  if (mode === 'plain') {
    return 'none';
  }
  if (mode === 'headers') {
    return 'header';
  }
  const kinds: SupplementaryKind[] = ['none', 'header', 'footer', 'both'];
  return kinds[rowIndex % kinds.length];
}

function expectedRowType(mode: LifecycleMode, rowIndex: number): LifecycleRowType {
  if (mode !== 'mixed') {
    return 'HorizontalRow';
  }
  const rowTypes: LifecycleRowType[] = ['HorizontalRow', 'GridRow', 'ListRow'];
  return rowTypes[rowIndex % rowTypes.length];
}

async function expectCollectionFocus(hs: HosannaTestClient): Promise<void> {
  const focus = await hs.focus.current();
  expect(focus?.id).toBe(COLLECTION_ID);
}

async function waitForCollectionPosition(
  hs: HosannaTestClient,
  rowIndex: number,
): Promise<HosannaCollectionState> {
  return hs.wait.forData(
    () => hs.collection.byId(COLLECTION_ID).state(),
    state => state.focusedRowIndex === rowIndex,
    {
      timeoutMs: 10_000,
      stableMs: 100,
      description: `long-press lifecycle collection to reach row ${rowIndex}`,
    },
  );
}

async function waitForInteriorProgress(
  hs: HosannaTestClient,
  minimumRowIndex: number,
  description: string,
): Promise<HosannaCollectionState> {
  return hs.wait.forData(
    () => hs.collection.byId(COLLECTION_ID).state(),
    state =>
      state.focusedRowIndex >= minimumRowIndex &&
      state.focusedRowIndex <= MAX_PROGRESS_INDEX,
    {
      timeoutMs: 10_000,
      intervalMs: 50,
      stableMs: 0,
      description,
    },
  );
}

function expectScenarioRow(
  state: HosannaCollectionState,
  mode: LifecycleMode,
): void {
  const rowIndex = state.focusedRowIndex;
  const kind = expectedSupplementaryKind(mode, rowIndex);
  expect(state.totalRowCount).toBe(ROW_COUNT);
  expect(state.rows[rowIndex]?.dataSourceRowId)
    .toBe(`repeat-focus-lifecycle-${mode}-row-${rowIndex}-${kind}`);
  expect(state.rows[rowIndex]?.dataSourceRowType).toBe(expectedRowType(mode, rowIndex));
}

async function confirmCellSlot(
  hs: HosannaTestClient,
  rowIndex: number,
): Promise<void> {
  await hs.remote.pressSequence(['Select'], PHYSICAL_PRESS_SETTLE_MS);
  await waitForText(
    hs,
    hs.control.byId(SUPPLEMENTARY_STATUS_ID),
    `Cell start confirmed · row ${rowIndex + 1}`,
  );
}

async function waitForStableInteriorStop(
  hs: HosannaTestClient,
  mode: LifecycleMode,
  minimumRowIndex: number,
  description: string,
  requireRestartHeadroom = false,
): Promise<HosannaCollectionState> {
  await hs.wait.forIdle({
    timeoutMs: 10_000,
    stableMs: 250,
    description: `${description} release to become idle`,
  });
  const stopped = await hs.collection.byId(COLLECTION_ID).state();
  expect(stopped.focusedRowIndex).toBeGreaterThanOrEqual(minimumRowIndex);
  expect(stopped.focusedRowIndex).toBeLessThan(LAST_ROW_INDEX);
  if (requireRestartHeadroom) {
    expect(stopped.focusedRowIndex).toBeLessThanOrEqual(MAX_RESTART_START_INDEX);
  }
  expectScenarioRow(stopped, mode);
  await expectCollectionFocus(hs);

  return hs.wait.forData(
    () => hs.collection.byId(COLLECTION_ID).state(),
    state => state.focusedRowIndex === stopped.focusedRowIndex,
    {
      timeoutMs: 10_000,
      intervalMs: 50,
      stableMs: 400,
      description: `${description} to remain stopped without ghost repeats after release`,
    },
  );
}

async function holdDownAndReleaseInside(
  hs: HosannaTestClient,
  mode: LifecycleMode,
  startingRowIndex: number,
  description: string,
  requireRestartHeadroom = false,
): Promise<HosannaCollectionState> {
  const minimumRowIndex = startingRowIndex + 2;
  await hs.remote.keyDown('Down');
  try {
    await waitForInteriorProgress(hs, minimumRowIndex, `${description} held Down interior progress`);
  } finally {
    await hs.remote.keyUp('Down');
  }
  return waitForStableInteriorStop(
    hs,
    mode,
    minimumRowIndex,
    description,
    requireRestartHeadroom,
  );
}

async function holdUpAndReleaseInside(
  hs: HosannaTestClient,
  mode: LifecycleMode,
  startingRowIndex: number,
  description: string,
): Promise<HosannaCollectionState> {
  const maximumRowIndex = startingRowIndex - 2;
  await hs.remote.keyDown('Up');
  try {
    await hs.wait.forData(
      () => hs.collection.byId(COLLECTION_ID).state(),
      state => state.focusedRowIndex >= 1 && state.focusedRowIndex <= maximumRowIndex,
      {
        timeoutMs: 10_000,
        intervalMs: 50,
        stableMs: 0,
        description: `${description} held Up interior progress`,
      },
    );
  } finally {
    await hs.remote.keyUp('Up');
  }
  await hs.wait.forIdle({
    timeoutMs: 10_000,
    stableMs: 250,
    description: `${description} release to become idle`,
  });
  const stopped = await hs.collection.byId(COLLECTION_ID).state();
  expect(stopped.focusedRowIndex).toBeGreaterThan(0);
  expect(stopped.focusedRowIndex).toBeLessThan(startingRowIndex);
  expectScenarioRow(stopped, mode);
  await expectCollectionFocus(hs);
  return stopped;
}

async function expectPassiveFooterFragments(hs: HosannaTestClient): Promise<void> {
  const response = await hs.debug.command<SGTreeResponse>(RemoteDebugCommand.GetSGViews);
  const roots = response.data ? [response.data] : [response];
  const statusLabelNodes: SGTreeNode[] = [];
  const visit = (node: SGTreeNode): void => {
    if (node.id === 'statusLabel') {
      statusLabelNodes.push(node);
    }
    for (const child of node.children ?? []) {
      visit(child);
    }
  };
  for (const root of roots) {
    visit(root);
  }
  expect(statusLabelNodes.length).toBeGreaterThanOrEqual(2);
}

async function openLifecycleMode(
  hs: HosannaTestClient,
  mode: LifecycleMode,
): Promise<void> {
  await openRig(hs, RIG, TOP_FIRST_BUTTON_ID, { [LIFECYCLE_MODE_ARG]: mode });
  if (hs.descriptor.browserCdpEndpoint) {
    await hideBrowserElementById(hs, 'cors-warning');
  }
  await hs.wait.forFocus(hs.control.byId(TOP_FIRST_BUTTON_ID));
  const initial = await waitForCollectionPosition(hs, 0);
  expectScenarioRow(initial, mode);
}

async function stageInsideCollectionStart(
  hs: HosannaTestClient,
  mode: LifecycleMode,
): Promise<number> {
  await hs.remote.press('Down');
  await hs.wait.forFocus(hs.control.byId(BRIDGE_FIRST_BUTTON_ID));
  await hs.remote.press('Down');
  await hs.wait.forFocus(hs.control.byId(COLLECTION_ID));
  await waitForCollectionPosition(hs, 0);

  if (mode === 'plain') {
    return 0;
  }

  // Row 1 is a real focusable supplementary header in both header-bearing modes.
  // Select proves the supplementary, rather than its row cell, owns focus before
  // the following held Down gesture starts.
  await hs.remote.press('Down');
  await waitForCollectionPosition(hs, 1);
  await hs.wait.forIdle({
    timeoutMs: 10_000,
    stableMs: 250,
    description: `${mode} header entry animation to settle before starting the next gesture`,
  });
  await hs.remote.pressSequence(['Select'], PHYSICAL_PRESS_SETTLE_MS);
  await waitForText(
    hs,
    hs.control.byId(SUPPLEMENTARY_STATUS_ID),
    'Header start confirmed · row 2',
  );
  return 1;
}

async function holdFromOutsideAndReleaseInside(
  hs: HosannaTestClient,
  mode: LifecycleMode,
): Promise<HosannaCollectionState> {
  await hs.remote.keyDown('Down');
  try {
    await hs.wait.forData(
      () => hs.focus.current(),
      focus => focus?.id === COLLECTION_ID,
      {
        timeoutMs: 10_000,
        stableMs: 0,
        description: `${mode} held Down to enter CollectionView from ordinary controls`,
      },
    );
    await waitForInteriorProgress(
      hs,
      2,
      `${mode} externally started held Down to continue inside CollectionView`,
    );
  } finally {
    await hs.remote.keyUp('Down');
  }
  return waitForStableInteriorStop(hs, mode, 2, `${mode} outside-to-inside hold`);
}

for (const mode of lifecycleModes) {
  test(`${mode} rows stop and restart held Down inside CollectionView without reaching a boundary`, async ({ hs }) => {
    await openLifecycleMode(hs, mode);
    const startingRowIndex = await stageInsideCollectionStart(hs, mode);

    const firstStop = await holdDownAndReleaseInside(
      hs,
      mode,
      startingRowIndex,
      `${mode} first inside hold`,
      true,
    );
    if (mode !== 'plain') {
      await confirmCellSlot(hs, firstStop.focusedRowIndex);
    }
    const secondStop = await holdDownAndReleaseInside(
      hs,
      mode,
      firstStop.focusedRowIndex,
      `${mode} fresh second inside hold`,
    );
    expect(secondStop.focusedRowIndex).toBeGreaterThan(firstStop.focusedRowIndex);
    if (mode !== 'plain') {
      await confirmCellSlot(hs, secondStop.focusedRowIndex);
    }
    if (mode === 'mixed') {
      await expectPassiveFooterFragments(hs);
    }

    await hs.proof.capture(`${mode}-inside-release-and-restart`, {
      description: `${mode} rows remain responsive after a held Down starts and stops wholly inside CollectionView, including a fresh second hold and no ghost repeats after release`,
      controls: {
        collection: hs.control.byId(COLLECTION_ID),
        ...(mode === 'plain'
          ? {}
          : { supplementaryStatus: hs.control.byId(SUPPLEMENTARY_STATUS_ID) }),
      },
      includeHierarchy: true,
    });

    await openLifecycleMode(hs, mode);
    const outsideStop = await holdFromOutsideAndReleaseInside(hs, mode);
    expect(outsideStop.focusedRowIndex).toBeLessThanOrEqual(MAX_RESTART_START_INDEX);
    if (mode !== 'plain') {
      await confirmCellSlot(hs, outsideStop.focusedRowIndex);
    }
    const outsideSecondStop = await holdDownAndReleaseInside(
      hs,
      mode,
      outsideStop.focusedRowIndex,
      `${mode} fresh second hold after outside entry`,
    );
    expect(outsideSecondStop.focusedRowIndex).toBeGreaterThan(outsideStop.focusedRowIndex);
    if (mode !== 'plain') {
      await confirmCellSlot(hs, outsideSecondStop.focusedRowIndex);
    }

    await hs.proof.capture(`${mode}-outside-entry-release-and-restart`, {
      description: `${mode} rows remain responsive after a held Down enters from ordinary controls, releases inside, and starts again`,
      controls: {
        top: hs.control.byId(TOP_FIRST_BUTTON_ID),
        bridge: hs.control.byId(BRIDGE_FIRST_BUTTON_ID),
        collection: hs.control.byId(COLLECTION_ID),
      },
      includeHierarchy: true,
    });
  });
}

test('headers preserve every single-press header/cell stop', async ({ hs }) => {
  await openLifecycleMode(hs, 'headers');
  const headerRowIndex = await stageInsideCollectionStart(hs, 'headers');

  await hs.remote.pressSequence(['Down'], PHYSICAL_PRESS_SETTLE_MS);
  await confirmCellSlot(hs, headerRowIndex);

  await hs.remote.pressSequence(['Up'], PHYSICAL_PRESS_SETTLE_MS);
  await hs.remote.pressSequence(['Select'], PHYSICAL_PRESS_SETTLE_MS);
  await waitForText(
    hs,
    hs.control.byId(SUPPLEMENTARY_STATUS_ID),
    `Header start confirmed · row ${headerRowIndex + 1}`,
  );

  await hs.remote.pressSequence(['Down'], PHYSICAL_PRESS_SETTLE_MS);
  await confirmCellSlot(hs, headerRowIndex);
  await hs.remote.pressSequence(['Down'], PHYSICAL_PRESS_SETTLE_MS);
  const nextRow = await waitForCollectionPosition(hs, headerRowIndex + 1);
  expectScenarioRow(nextRow, 'headers');
  await hs.remote.pressSequence(['Select'], PHYSICAL_PRESS_SETTLE_MS);
  await waitForText(
    hs,
    hs.control.byId(SUPPLEMENTARY_STATUS_ID),
    `Header start confirmed · row ${headerRowIndex + 2}`,
  );
});

for (const mode of ['headers', 'mixed'] as const) {
  test(`${mode} held Up skips headers and releases on an interior cell`, async ({ hs }) => {
    await openLifecycleMode(hs, mode);
    const headerRowIndex = await stageInsideCollectionStart(hs, mode);
    const downStop = await holdDownAndReleaseInside(
      hs,
      mode,
      headerRowIndex,
      `${mode} held Down before reverse journey`,
    );
    await confirmCellSlot(hs, downStop.focusedRowIndex);

    const upStop = await holdUpAndReleaseInside(
      hs,
      mode,
      downStop.focusedRowIndex,
      `${mode} reverse held Up`,
    );
    await confirmCellSlot(hs, upStop.focusedRowIndex);
  });
}
