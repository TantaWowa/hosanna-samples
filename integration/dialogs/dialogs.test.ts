import { test, expect } from '../fixture';
import { semanticValue, waitForText } from '../support/assertions';
import { openRig } from '../support/rig';

async function focusById(hs: Parameters<typeof openRig>[0], id: string): Promise<void> {
  await hs.wait.forData(
    () => hs.focus.current(),
    focus => focus?.id === id,
    { description: `${id} to receive focus` },
  );
}

async function waitForToastTransitions(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
}

test('opens and dismisses a simple dialog while restoring focus', async ({ hs }) => {
  await openRig(hs, 'DialogRigView', 'simpleButton');
  const initialFocus = await hs.focus.current();
  if (initialFocus?.id !== 'simpleButton') {
    await hs.remote.press('Right');
  }
  await focusById(hs, 'simpleButton');
  await hs.remote.press('Select');

  await focusById(hs, 'okButton');
  await waitForText(hs, hs.control.byId('okButton'), 'OK');
  await waitForText(hs, hs.control.byId('cancelButton'), 'Cancel');
  const backdrop = await hs.control.byId('simpleDialogBackdrop').state();
  expect(semanticValue(backdrop, 'color')).toMatch(/^#[0-9A-F]{6}$/);

  await hs.remote.press('Select');
  await focusById(hs, 'simpleButton');
});

test('stacks a second dialog and returns to the first dialog', async ({ hs }) => {
  await openRig(hs, 'DialogRigView', 'simpleButton');
  const initialFocus = await hs.focus.current();
  if (initialFocus?.id !== 'simpleButton') await hs.remote.press('Right');
  await focusById(hs, 'simpleButton');
  await hs.remote.press('Select');
  await focusById(hs, 'okButton');
  const firstBackdrop = await hs.control.byId('simpleDialogBackdrop').state();
  const firstBackdropColor = semanticValue(firstBackdrop, 'color');
  await hs.remote.press('Right');
  await focusById(hs, 'moreButton');
  await hs.remote.press('Select');
  await focusById(hs, 'okButton');
  const dialogBackdrops = await hs.control.allById('simpleDialogBackdrop');
  expect(dialogBackdrops).toHaveLength(2);
  const dialogColors = dialogBackdrops.map(backdrop => semanticValue(backdrop, 'color'));
  expect(dialogColors).toContain(firstBackdropColor);
  expect(dialogColors.some(color => color !== firstBackdropColor)).toBe(true);

  await hs.remote.press('Select');
  await focusById(hs, 'moreButton');
  await hs.remote.press('Left');
  await focusById(hs, 'okButton');
  await hs.remote.press('Select');
  await focusById(hs, 'simpleButton');
});

test('removes and hides the complete dialog stack', async ({ hs }) => {
  await openRig(hs, 'DialogManagerDismissModesRig', 'openDemoDialog');
  await focusById(hs, 'openDemoDialog');
  await hs.remote.press('Select');
  await focusById(hs, 'btnRemoveStackOnly');
  await hs.remote.press('Right');
  await focusById(hs, 'btnRemoveStackAndHide');
  await hs.remote.press('Select');
  await focusById(hs, 'openDemoDialog');
});

test('queues, stacks, repositions, and overlays passive toasts without moving focus', async ({ hs }) => {
  await openRig(hs, 'ToastManagerRig', 'toastSingleFifoButton');
  await focusById(hs, 'toastSingleFifoButton');

  await hs.remote.press('Select');
  await waitForText(hs, hs.control.byId('toastSingleFirst'), 'Single toast 1');
  await waitForText(hs, hs.control.byId('toastSingleSecond'), 'Single toast 2');
  await focusById(hs, 'toastSingleFifoButton');

  await hs.remote.press('Down');
  await focusById(hs, 'toastStackButton');
  await hs.remote.press('Select');
  const firstStackToast = await waitForText(hs, hs.control.byId('toastStack1'), 'Stack toast 1');
  const secondStackToast = await waitForText(hs, hs.control.byId('toastStack2'), 'Stack toast 2');
  const thirdStackToast = await waitForText(hs, hs.control.byId('toastStack3'), 'Stack toast 3');
  expect(firstStackToast.y).toBeLessThan(secondStackToast.y as number);
  expect(secondStackToast.y).toBeLessThan(thirdStackToast.y as number);
  await waitForToastTransitions();
  const settledSecondStackToast = await hs.control.byId('toastStack2').state();
  const settledThirdStackToast = await hs.control.byId('toastStack3').state();
  const middleStackY = settledSecondStackToast.y as number;
  const bottomStackY = settledThirdStackToast.y as number;
  await focusById(hs, 'toastStackButton');

  await hs.remote.press('Down');
  await focusById(hs, 'toastDismissMiddleButton');
  await hs.remote.press('Select');
  await waitForText(hs, hs.control.byId('toastStack4'), 'Stack toast 4');
  await focusById(hs, 'toastDismissMiddleButton');

  await hs.remote.press('Up');
  await focusById(hs, 'toastStackButton');
  await hs.remote.press('Select');
  await waitForText(hs, hs.control.byId('toastStack3'), 'Stack toast 3');
  await waitForToastTransitions();
  await hs.remote.press('Down');
  await focusById(hs, 'toastDismissMiddleButton');
  await hs.remote.press('Down');
  await focusById(hs, 'toastDismissMiddleNoQueueButton');
  await hs.remote.press('Select');
  await hs.wait.forData(
    () => hs.control.byId('toastStack1').state(),
    state => state.y === middleStackY,
    { description: 'remaining stack to re-anchor after middle dismissal' },
  );
  await hs.wait.forData(
    () => hs.control.byId('toastStack3').state(),
    state => state.y === bottomStackY,
    { description: 'bottom toast to stay anchored after middle dismissal' },
  );
  await focusById(hs, 'toastDismissMiddleNoQueueButton');

  await hs.remote.press('Up');
  await focusById(hs, 'toastDismissMiddleButton');
  await hs.remote.press('Up');
  await focusById(hs, 'toastStackButton');
  await hs.remote.press('Select');
  await waitForText(hs, hs.control.byId('toastStack3'), 'Stack toast 3');
  await waitForToastTransitions();
  await hs.remote.press('Down');
  await focusById(hs, 'toastDismissMiddleButton');
  await hs.remote.press('Down');
  await focusById(hs, 'toastDismissMiddleNoQueueButton');
  await hs.remote.press('Down');
  await focusById(hs, 'toastDismissBottomNoQueueButton');
  await hs.remote.press('Select');
  await hs.wait.forData(
    () => hs.control.byId('toastStack1').state(),
    state => state.y === middleStackY,
    { description: 'first toast to occupy the middle slot after bottom dismissal' },
  );
  await hs.wait.forData(
    () => hs.control.byId('toastStack2').state(),
    state => state.y === bottomStackY,
    { description: 'second toast to occupy the bottom slot after bottom dismissal' },
  );
  await focusById(hs, 'toastDismissBottomNoQueueButton');

  await hs.remote.press('Down');
  await focusById(hs, 'toastPositionButton');
  await hs.remote.press('Select');
  const topToast = await waitForText(hs, hs.control.byId('toastPositionTop'), 'Top toast');
  await hs.remote.press('Select');
  const bottomToast = await waitForText(hs, hs.control.byId('toastPositionBottom'), 'Bottom toast');
  await hs.remote.press('Select');
  const centerToast = await waitForText(hs, hs.control.byId('toastPositionCenter'), 'Center toast');
  expect(topToast.y).toBeLessThan(centerToast.y as number);
  expect(centerToast.y).toBeLessThan(bottomToast.y as number);
  await focusById(hs, 'toastPositionButton');

  await hs.remote.press('Down');
  await focusById(hs, 'toastDialogButton');
  await hs.remote.press('Select');
  await focusById(hs, 'okButton');
  await waitForText(hs, hs.control.byId('toastOverDialog1'), 'Toast over dialog');
  await hs.remote.press('Select');
  await focusById(hs, 'toastDialogButton');
  await hs.remote.press('Select');
  await focusById(hs, 'okButton');
  await waitForText(hs, hs.control.byId('toastOverDialog2'), 'Toast over dialog');
  await hs.remote.press('Select');
  await focusById(hs, 'toastDialogButton');

  await hs.remote.press('Down');
  await focusById(hs, 'toastClearButton');
  await hs.remote.press('Select');
  await focusById(hs, 'toastClearButton');

  await hs.remote.press('Down');
  await focusById(hs, 'toastComponentButton');
  await hs.remote.press('Select');
  await waitForText(hs, hs.control.byId('componentToastLabel'), 'Toast from separate component');
  await focusById(hs, 'toastComponentButton');
});
