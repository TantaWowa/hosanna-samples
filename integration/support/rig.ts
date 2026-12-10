import type { HosannaTestClient, HosannaControlLocator } from '@tantawowa/hosanna-tools/testing';

export async function openRig(
  hs: HosannaTestClient,
  rig: string,
  readyControlId: string,
  launchArgs: Record<string, string> = {},
): Promise<HosannaControlLocator> {
  await hs.app.deepLink({
    adapters: 'keyboard,mouse,touch',
    defaultSpringboardRig: rig,
    noAutoOpenLastScreen: 'true',
    ...launchArgs,
  });
  const ready = hs.control.byId(readyControlId);
  const isPhysicalRoku =
    hs.descriptor.platform === 'roku' && hs.descriptor.target === 'device';
  await ready.waitFor({
    visible: true,
    timeoutMs: isPhysicalRoku ? 90_000 : 30_000,
    intervalMs: isPhysicalRoku ? 500 : 100,
    // A full Roku hierarchy snapshot can be very large for collection-heavy
    // rigs. Once the target control is visible, the collection-specific wait
    // below supplies the stability proof without taking a redundant second
    // hierarchy snapshot that can monopolize the device debug thread.
    stableMs: isPhysicalRoku ? 0 : 250,
  });
  return ready;
}
