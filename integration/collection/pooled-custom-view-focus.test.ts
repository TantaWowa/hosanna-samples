import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type {
  HosannaControlState,
  HosannaTestClient,
} from '@tantawowa/hosanna-tools/testing';
import { test, expect } from '../fixture';
import { flattenHierarchy, semanticValue } from '../support/assertions';
import { openRig } from '../support/rig';

const RIG = 'Pooled Custom View Focus';
const COLLECTION_ID = 'pooledCustomViewFocusCollection';
const ACTION_ONE_ID = 'pooledCustomViewFocusActionOne';
const ACTION_TWO_ID = 'pooledCustomViewFocusActionTwo';
const NORMAL_COLOR = '#FFFFFFFF';
const FOCUSED_COLOR = '#081426FF';

function assertSingleFocusedLoadedAction(
  hierarchy: HosannaControlState[],
  globalFocusId: string | undefined,
): void {
  const loadedActions = flattenHierarchy(hierarchy)
    .filter(node => node.id === ACTION_ONE_ID || node.id === ACTION_TWO_ID);
  expect(loadedActions).toHaveLength(2);

  const focusedActions = loadedActions
    .filter(node => semanticValue(node, 'isFocused') === true);
  expect(focusedActions).toHaveLength(1);
  expect(focusedActions[0].id).toBe(globalFocusId);
}

async function waitForActionPresentation(
  hs: HosannaTestClient,
  actionId: string,
  isFocused: boolean,
  color: string,
): Promise<HosannaControlState> {
  return hs.wait.forData(
    () => hs.control.byId(actionId).state(),
    state => (
      semanticValue(state, 'isFocused') === isFocused
      && semanticValue(state, 'color') === color
    ),
    { description: `${actionId} to be ${isFocused ? 'focused' : 'normal'} with color ${color}` },
  );
}

async function sha256(
  hs: HosannaTestClient,
  filePath: string,
): Promise<string> {
  const absolutePath = resolve(
    hs.config.cwd,
    hs.config.artifactDirectory ?? 'test-results',
    hs.descriptor.testRunId,
    filePath,
  );
  return createHash('sha256')
    .update(await readFile(absolutePath))
    .digest('hex');
}

test('restores focus into a same-type pooled custom view and moves Right', async ({ hs }) => {
  await openRig(hs, RIG, COLLECTION_ID);

  const first = hs.control.byId(ACTION_ONE_ID);
  const second = hs.control.byId(ACTION_TWO_ID);
  await first.waitFor({ visible: true, timeoutMs: 30_000 });
  await hs.wait.forFocus(first);
  await waitForActionPresentation(hs, ACTION_ONE_ID, true, FOCUSED_COLOR);
  await waitForActionPresentation(hs, ACTION_TWO_ID, false, NORMAL_COLOR);

  const firstFocus = await hs.focus.current();
  expect(firstFocus?.id).toBe(ACTION_ONE_ID);
  assertSingleFocusedLoadedAction(await hs.views.hierarchy(), firstFocus?.id);
  const firstProof = await hs.proof.capture('pooled-custom-view-focus-action-one', {
    description: 'Same-type pooled custom view restored with Action One focused',
    controls: {
      collection: hs.control.byId(COLLECTION_ID),
      first,
      second,
    },
    includeHierarchy: true,
  });

  await hs.remote.press('Right');
  await hs.wait.forFocus(second);
  await waitForActionPresentation(hs, ACTION_ONE_ID, false, NORMAL_COLOR);
  await waitForActionPresentation(hs, ACTION_TWO_ID, true, FOCUSED_COLOR);

  const secondFocus = await hs.focus.current();
  expect(secondFocus?.id).toBe(ACTION_TWO_ID);
  assertSingleFocusedLoadedAction(await hs.views.hierarchy(), secondFocus?.id);
  const secondProof = await hs.proof.capture('pooled-custom-view-focus-action-two', {
    description: 'Right moves focus and the visible focused shape to Action Two',
    controls: {
      collection: hs.control.byId(COLLECTION_ID),
      first,
      second,
    },
    includeHierarchy: true,
  });

  expect(await sha256(hs, firstProof.screenshotPath))
    .not.toBe(await sha256(hs, secondProof.screenshotPath));
});
