import { test, expect } from '../fixture';
import { openRig } from '../support/rig';

test('serializes the essential mixed row contract exactly', async ({ hs }) => {
  await openRig(hs, 'Mixed Rows', 'collectionView-mixed-rows');
  const state = await hs.collection.byId('collectionView-mixed-rows').state();
  expect(state.totalRowCount).toBe(7);
  expect(state.rows.map(row => row.dataSourceRowId)).toEqual([
    '0-horz', '1-horz', '2-grid', '3-horz', '4-list', '5-horz', '6-grid',
  ]);
  expect(state.rows.map(row => row.dataSourceSettingsKey)).toEqual([
    'rows.hero',
    'rows.floatingWithDefaultHeight',
    'rows.grid',
    'rows.regular',
    'rows.list',
    'rows.regular',
    'rows.grid',
  ]);
  expect(state.rows.map(row => row.dataSourceItemCount)).toEqual([0, 12, 11, 12, 3, 12, 12]);
});

test('skips rows declared non-focusable', async ({ hs }) => {
  await openRig(hs, 'Row isFocusable', 'collectionView');
  const collection = hs.collection.byId('collectionView');
  await hs.wait.forData(
    () => collection.state(),
    state => state.totalRowCount === 10 && state.focusedRowIndex === 1,
    { description: 'first focusable row to receive focus' },
  );
  await hs.remote.press('Down');
  const moved = await hs.wait.forData(
    () => collection.state(),
    state => state.focusedRowIndex === 3,
    { description: 'navigation to skip the next non-focusable row' },
  );
  expect(moved.focusedRowIndex).toBe(3);
});

test('scrolls deterministically to distant mixed row types', async ({ hs }) => {
  await openRig(hs, 'Long Content ScrollTo', 'longContentScrollToCollectionView');
  const collection = hs.collection.byId('longContentScrollToCollectionView');
  expect((await collection.state()).totalRowCount).toBe(31);

  await hs.remote.press('Play');
  await hs.wait.forFocus(hs.control.byId('longContentScrollToJumpRow0Button'));
  for (const rowIndex of [1, 3, 5, 10]) {
    await hs.remote.press('Right');
    await hs.wait.forFocus(hs.control.byId(`longContentScrollToJumpRow${rowIndex}Button`));
  }
  await hs.wait.forFocus(hs.control.byId('longContentScrollToJumpRow10Button'));
  await hs.remote.press('Select');
  const row10 = await hs.wait.forData(
    () => collection.state(),
    state => state.focusedRowIndex === 10,
    { description: 'scrollToRow to settle on row 10' },
  );
  expect(row10.rows.find(row => row.index === 10)?.dataSourceSettingsKey).toBe('rows.regular');

  for (const rowIndex of [5, 3, 1, 0]) {
    await hs.remote.press('Left');
    await hs.wait.forFocus(hs.control.byId(`longContentScrollToJumpRow${rowIndex}Button`));
  }
  await hs.remote.press('Select');
  await hs.wait.forData(
    () => collection.state(),
    state => state.focusedRowIndex === 0,
    { description: 'Back to return a deep collection to row zero' },
  );
});

test('keeps sticky-row data stable while navigating through content', async ({ hs }) => {
  await openRig(hs, 'Sticky Rows', 'collectionViewStickyRows');
  const collection = hs.collection.byId('collectionViewStickyRows');
  const initial = await collection.state();
  expect(initial.totalRowCount).toBe(10);
  expect(initial.rows.slice(0, 6).map(row => row.dataSourceRowId)).toEqual([
    '0-horz', '1-header', 'supplements', 'collections', 'categories', 'related',
  ]);
  await hs.wait.forFocus(hs.control.byId('btn1'));
  await hs.remote.press('Right');
  await hs.wait.forFocus(hs.control.byId('btn2'));
  const moved = await collection.state();
  expect(moved.totalRowCount).toBe(10);
  await hs.proof.capture('sticky-rows-after-navigation', {
    description: 'Sticky header and tab rows after vertical focus navigation',
    controls: { collection: hs.control.byId('collectionViewStickyRows') },
    includeHierarchy: true,
  });
});
