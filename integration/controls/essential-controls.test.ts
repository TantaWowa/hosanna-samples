import { test, expect } from '../fixture';
import { semanticValue, waitForText } from '../support/assertions';
import { openRig } from '../support/rig';

test('activates a button and exposes exact state', async ({ hs }) => {
  const button = await openRig(hs, 'Button', 'playButton');
  await hs.wait.forFocus(button);
  await waitForText(hs, hs.control.byId('buttonActivationStatus'), 'Activated: 0');
  await hs.remote.press('Select');
  await waitForText(hs, hs.control.byId('buttonActivationStatus'), 'Activated: 1');
  await expect(button).toBeFocused();
});

test('toggles both checkboxes and preserves their independent values', async ({ hs }) => {
  const first = await openRig(hs, 'CheckBox', 'checkBox1');
  await hs.wait.forFocus(first);
  expect(semanticValue(await first.state(), 'isChecked')).toBe(false);
  await hs.remote.press('Select');
  await hs.wait.forData(() => first.state(), state => semanticValue(state, 'isChecked') === true);

  await hs.remote.press('Down');
  const second = hs.control.byId('checkBox2');
  await hs.wait.forFocus(second);
  await hs.remote.press('Select');
  await hs.wait.forData(() => second.state(), state => semanticValue(state, 'isChecked') === true);
  await waitForText(hs, hs.control.byId('checkBoxStatus'), 'Checked: true, true');
});

test('opens a combo box and commits an exact option', async ({ hs }) => {
  const combo = await openRig(hs, 'ComboBox', 'comboBox1');
  await hs.wait.forFocus(hs.control.byId('button'));
  expect(semanticValue(await combo.state(), 'selectedIndex')).toBe(0);
  await hs.remote.press('Select');
  await hs.wait.forData(
    () => combo.state(),
    state => semanticValue(state, 'isDropdownOpen') === true,
    { description: 'combo box dropdown to open' },
  );
  await hs.remote.press('Down');
  await hs.wait.forFocus(hs.control.byId('comboBoxCard_0'));
  await hs.remote.press('Down');
  await hs.wait.forFocus(hs.control.byId('comboBoxCard_1'));
  await hs.remote.press('Select');
  await waitForText(hs, hs.control.byId('comboSelectionStatus'), 'Selected: bar');
  expect(semanticValue(await combo.state(), 'selectedIndex')).toBe(1);
});

test('changes tab selection with remote navigation', async ({ hs }) => {
  const tabs = await openRig(hs, 'TabSelector', 'tabBar');
  await hs.wait.forFocus(hs.control.byId('buttonGroup-0'));
  await waitForText(hs, hs.control.byId('tabSelectionStatus'), 'Selected tab index: 0');
  await hs.remote.press('Right');
  await hs.wait.forFocus(hs.control.byId('buttonGroup-1'));
  await hs.remote.press('Select');
  await waitForText(hs, hs.control.byId('tabSelectionStatus'), 'Selected tab index: 1');
  expect(semanticValue(await tabs.state(), 'selectedItemIndex')).toBe(1);
});
