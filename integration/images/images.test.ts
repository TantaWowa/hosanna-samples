import { test, expect } from '../fixture';
import { semanticValue } from '../support/assertions';
import { openRig } from '../support/rig';

test('distinguishes deterministic local image success and failure', async ({ hs }) => {
  await openRig(hs, 'ImageRig', 'localSuccess');
  const success = await hs.image.byId('localSuccess').waitForLoaded({
    uri: 'pkg:/assets/images/icons/eye@res.png',
    width: 300,
    height: 300,
  });
  expect(success.loadStatus).toBe('ready');

  const failed = await hs.wait.forData(
    () => hs.image.byId('localFail').state(),
    state => state.loadStatus === 'failed',
    { description: 'missing local image to fail explicitly' },
  );
  expect(failed.uri).toBe('pkg:/assets/images/icons/does-not-exist@res.png');
  expect(failed.width).toBe(300);
  expect(failed.height).toBe(300);
});

test('loads every image display mode at its exact requested geometry', async ({ hs }) => {
  await openRig(hs, 'ImageDisplayModeRig', 'imageDisplayMode0');
  const expected = [
    { width: 280, height: 180 },
    { width: 260, height: 160 },
    { width: 340, height: 200 },
    { width: 300, height: 220 },
    { width: 300, height: 160 },
    { width: 180, height: 240 },
  ];
  for (let index = 0; index < expected.length; index++) {
    const image = await hs.image.byId(`imageDisplayMode${index}`).waitForLoaded({
      uri: 'pkg:/assets/images/hosanna-logo-fhd.jpg',
      ...expected[index],
    });
    expect(image).toMatchObject(expected[index]);
  }
});

test('applies exact blend colors while retaining a loaded local bitmap', async ({ hs }) => {
  await openRig(hs, 'ImageBlendColorRig', 'imageBlend0');
  const expectedColors = ['#ffffff00', '#ffffffff', '#ff0000ff', '#00ff00ff'];
  for (let index = 0; index < expectedColors.length; index++) {
    await hs.image.byId(`imageBlend${index}`).waitForLoaded({
      uri: 'pkg:/assets/images/icons/eye@res.png',
      width: 240,
      height: 240,
    });
    const state = await hs.control.byId(`imageBlend${index}`).state();
    expect(semanticValue(state, 'color')).toBe(expectedColors[index]);
  }
});
