import type { Page } from 'playwright';
import { test } from '../fixture';
import { semanticText, waitForText } from '../support/assertions';
import { withBrowserPage } from '../support/browser';
import { openRig } from '../support/rig';
import { isDesktopWebTarget } from '../support/target';

const capabilityControl = (page: Page, settingId: string) =>
  page.locator(`[data-capability-setting="${settingId}"]`).locator('button, input, select');

test.runIf(isDesktopWebTarget)(
  'routes device simulator host controls through the public callback surfaces',
  async ({ hs }) => {
    const summary = await openRig(
      hs,
      'DeviceSimulationCallbacksRig',
      'deviceSimulationCallbacksSummary',
      { device: 'rokufhd', orientation: 'landscape', devicePreview: 'on' },
    );
    const log = hs.control.byId('deviceSimulationCallbacksLog');
    const clear = hs.control.byId('deviceSimulationCallbacksClear');
    await waitForText(
      hs,
      summary,
      /device=rokufhd model=Roku FHD\nsurface=1920x1080 dpi=1920 expression=tv orientation=landscape/,
    );
    const initialConnectionType = /network=connected\/(\w+)/
      .exec(semanticText(await summary.state()) ?? '')?.[1];
    if (!initialConnectionType) {
      throw new Error('Expected the simulator to start with a connected network.');
    }
    await clear.waitFor({ visible: true, enabled: true });
    await clear.activate();
    await waitForText(hs, log, /^No callbacks received yet\.$/);

    await withBrowserPage(hs, async (page) => {
      await page.locator('#hosanna-device-capability-settings').click();
      const dialog = page.locator('#hosanna-device-capability-dialog');
      await dialog.waitFor({ state: 'visible' });
      const resetWifi = capabilityControl(page, 'capability.wifi');
      if (!await resetWifi.isChecked()) {
        await resetWifi.check();
      }
      await capabilityControl(page, 'network.connectionType').selectOption('wifi');
      await resetWifi.uncheck();
      await waitForText(hs, log, /network: connected=false connectionType=none/);
      await page.locator('#hosanna-device-capability-reset').click();
      await waitForText(hs, log, new RegExp(`network: connected=true connectionType=${initialConnectionType}`));
      await page.locator('#hosanna-device-capability-close').click();
      await dialog.waitFor({ state: 'hidden' });
      await clear.activate();
      await waitForText(hs, log, /^No callbacks received yet\.$/);
      await page.locator('#hosanna-device-capability-settings').click();
      await dialog.waitFor({ state: 'visible' });

      const wifi = capabilityControl(page, 'capability.wifi');
      if (!await wifi.isChecked()) {
        throw new Error('Roku profile reset did not restore Wi-Fi availability');
      }
      await capabilityControl(page, 'network.connectionType').selectOption('wifi');
      await wifi.uncheck();
      await waitForText(hs, log, /network: connected=false connectionType=none/);

      await wifi.check();
      await waitForText(hs, log, /network: connected=true connectionType=wifi/);

      await hs.proof.capture('device-simulation-connectivity-controls', {
        description: 'Wi-Fi and offline controls routed through the shared network callback',
        controls: { summary, log },
        includeLogs: true,
      });

      await capabilityControl(page, 'memory.level').selectOption('Low');
      await capabilityControl(page, 'trigger.memoryPressure').click();
      await waitForText(hs, log, /memory: level=low .*revision=\d+ .*simulated=true/);

      await hs.proof.capture('device-simulation-memory-pressure', {
        description: 'Memory-pressure simulator trigger routed through the shared memory callback',
        controls: { summary, log },
        includeLogs: true,
      });

      await capabilityControl(page, 'trigger.deepLink').click();
      await waitForText(
        hs,
        log,
        /deepLink: status=resolving .*mediaType=episode .*contentId=emulated-content/,
      );

      await hs.proof.capture('device-simulation-deep-link', {
        description: 'Deep-link trigger routed through the shared callback',
        controls: { summary, log },
        includeLogs: true,
      });

      await page.locator('#hosanna-device-capability-close').click();
      await dialog.waitFor({ state: 'hidden' });

      await page.locator('#mainScene').hover();
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(250);
      await hs.proof.capture('device-simulation-latest-callbacks', {
        description: 'Roku network, memory-pressure, and deep-link callback log',
        controls: { summary, log },
        includeLogs: true,
      });
      await page.mouse.wheel(0, -400);
      await page.waitForTimeout(250);
    });

    await hs.proof.capture('device-simulation-callbacks', {
      description: 'Simulator-triggered callbacks reported by the sample Device API rig',
      controls: { summary, log },
      includeLogs: true,
    });
  },
);
