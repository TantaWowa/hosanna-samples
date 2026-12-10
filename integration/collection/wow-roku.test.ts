import { RemoteDebugCommand } from '@tantawowa/hosanna-tools/testing';
import { createHosannaVitest } from '@tantawowa/hosanna-tools/testing/vitest/fixture';
import hosannaTestConfig from '../hosanna-test.config';
import { openRig } from '../support/rig';
import { isRokuDeviceTarget } from '../support/target';

interface BuildConfigPreview {
  text?: string;
  error?: string;
}

interface WowDemo {
  label: string;
  bundleName: string;
  proofName: string;
  readyId: string;
  collectionId?: string;
  expectedRows?: number;
}

const READ_FILE_SYSTEM_FILE = 'ReadFileSystemFile' as RemoteDebugCommand;

// Global setup has already launched and identified the exact test build. Each
// case deep-links deterministically, so the generic clean launch would add a
// redundant physical Roku reboot before the demo-specific one.
const { test, expect } = createHosannaVitest({
  ...hosannaTestConfig,
  defaultPrecondition: undefined,
});

const WOW_DEMOS: readonly WowDemo[] = [
  {
    label: 'WOW / LUMEN Language Stories',
    bundleName: 'lumen-language-showcase',
    proofName: 'language-stories',
    readyId: 'lumenLanguageHeroImage',
  },
  {
    label: 'WOW / LUMEN AI Search',
    bundleName: 'lumen-ai-search',
    proofName: 'ai-search',
    readyId: 'lumenAiSearchStartButton',
  },
  {
    label: 'WOW / LUMEN Journey',
    bundleName: 'lumen-collection-journey',
    proofName: 'journey',
    readyId: 'lumenJourneyCollection',
    collectionId: 'lumenJourneyCollection',
    expectedRows: 13,
  },
  {
    label: 'WOW / LUMEN Journey / Hybrid Floating',
    bundleName: 'lumen-collection-journey-hybrid-floating',
    proofName: 'journey-hybrid-floating',
    readyId: 'lumenJourneyHybridFloatingCollection',
    collectionId: 'lumenJourneyHybridFloatingCollection',
    expectedRows: 13,
  },
  {
    label: 'WOW / LUMEN Journey / Row Focus',
    bundleName: 'lumen-row-focus-journey',
    proofName: 'journey-row-focus',
    readyId: 'lumenRowFocusJourneyCollection',
    collectionId: 'lumenRowFocusJourneyCollection',
    expectedRows: 6,
  },
  {
    label: 'WOW / LUMEN Atmosphere',
    bundleName: 'lumen-atmospheric-rows',
    proofName: 'atmosphere',
    readyId: 'lumenAtmosphericCollection',
    collectionId: 'lumenAtmosphericCollection',
    expectedRows: 5,
  },
  {
    label: 'WOW / LUMEN Season Story',
    bundleName: 'lumen-season-story',
    proofName: 'season-story',
    readyId: 'lumenSeasonStoryCollection',
    collectionId: 'lumenSeasonStoryCollection',
    expectedRows: 6,
  },
  {
    label: 'WOW / LUMEN Season Picker',
    bundleName: 'lumen-season-picker',
    proofName: 'season-picker',
    readyId: 'lumenSeasonPickerCollection',
    collectionId: 'lumenSeasonPickerCollection',
    expectedRows: 5,
  },
  {
    label: 'WOW / LUMEN Sticky Sort Archive',
    bundleName: 'lumen-sticky-sort-grid',
    proofName: 'sticky-sort-archive',
    readyId: 'lumenStickySortCollection',
    collectionId: 'lumenStickySortCollection',
    expectedRows: 8,
  },
  {
    label: 'WOW / LUMEN Motion Theatre',
    bundleName: 'lumen-motion-theatre',
    proofName: 'motion-theatre',
    readyId: 'lumenMotionCollection',
    collectionId: 'lumenMotionCollection',
    expectedRows: 4,
  },
  {
    label: 'WOW / LUMEN Masked Worlds',
    bundleName: 'lumen-masked-worlds',
    proofName: 'masked-worlds',
    readyId: 'lumenMaskedWorldsCollection',
    collectionId: 'lumenMaskedWorldsCollection',
    expectedRows: 6,
  },
];

test.runIf(isRokuDeviceTarget)(
  'injects a LAN-reachable generic asset server into the Roku package',
  async ({ hs }) => {
    const preview = await hs.debug.command<BuildConfigPreview>(
      READ_FILE_SYSTEM_FILE,
      { path: 'pkg:/assets/meta/build-config.json', maxBytes: 64 * 1024 },
      10_000,
    );
    expect(preview.error).toBeUndefined();
    expect(preview.text).toBeTruthy();

    const config = JSON.parse(preview.text!) as {
      assetServer?: { baseUrl?: unknown };
    };
    expect(typeof config.assetServer?.baseUrl).toBe('string');

    const url = new URL(String(config.assetServer?.baseUrl));
    expect(url.protocol).toBe('http:');
    expect(url.hostname).toBe(hs.descriptor.testDebugHost);
    expect(url.port).toBe(process.env.HS_TEST_VITE_PORT ?? '6174');
    expect(['localhost', '127.0.0.1', '::1']).not.toContain(url.hostname);
  },
  120_000,
);

for (const demo of WOW_DEMOS) {
  test.runIf(isRokuDeviceTarget)(
    `loads ${demo.label}`,
    async ({ hs }) => {
      await openRig(hs, demo.label, demo.readyId);

      if (demo.collectionId && demo.expectedRows !== undefined) {
        const collection = hs.collection.byId(demo.collectionId);
        const state = await hs.wait.forData(
          () => collection.state(),
          (value) =>
            value.totalRowCount === demo.expectedRows &&
            value.rows.some((row) => row.dataSourceItemCount > 0),
          {
            timeoutMs: 30_000,
            stableMs: 250,
            description: `${demo.label} rows to render`,
          },
        );
        expect(state.totalRowCount).toBe(demo.expectedRows);
        expect(state.rows.some((row) => row.dataSourceItemCount > 0)).toBe(true);
      }

      const cacheVersion = await hs.debug.command<BuildConfigPreview>(
        READ_FILE_SYSTEM_FILE,
        {
          path: 'cachefs:/hosanna-assets/lumen-wow/_version',
          maxBytes: 96,
        },
        10_000,
      );
      expect(cacheVersion.error).toBeUndefined();
      expect(cacheVersion.text?.trim()).toMatch(/^sha256:[0-9a-f]{64}$/);

      await hs.proof.capture(`roku-wow-${demo.proofName}`, {
        description: `${demo.label} loaded its public asset bundle on physical Roku`,
        includeLogs: true,
        screenshot: {
          waitForStable: false,
          settleMs: 750,
          minIntervalMs: 750,
        },
      });
    },
    240_000,
  );
}
