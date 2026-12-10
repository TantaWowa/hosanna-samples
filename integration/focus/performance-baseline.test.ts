import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { HosannaTestClient } from '@tantawowa/hosanna-tools/testing';
import { test, expect } from '../fixture';
import { openRig } from '../support/rig';
import {
  isDesktopWebTarget,
  isRokuDeviceTarget,
} from '../support/target';

const LOG_PREFIX = 'FOCUS_PERFORMANCE_BASELINE_V1:';
const EXPECTED_SCENARIO_IDS = [
  'same-target-set-focus',
  'sibling-set-focus',
  'cross-branch-set-focus',
  'contains-child-success',
  'contains-child-failure',
  'ancestor-chain-membership-success',
  'ancestor-chain-membership-failure',
  'directional-focus-map-resolution',
  'nearest-focus-entry-resolution',
];

interface FocusPerformanceBaselineEnvelope {
  schemaVersion: number;
  suite: string;
  runStatus: string;
  measurementBoundary: string;
  treeProfile: string;
  capabilities: {
    directionalFocusMap: {
      available: boolean;
      publicApi: string;
    };
    nearestFocusEntry: {
      available: boolean;
      publicApi: string;
    };
  };
  scenarios: Array<{
    id: string;
    publicApi: string;
    iterationsPerSample: number;
    operationsPerIteration: number;
    warmupSamples: number;
    timedSamples: number;
    samplesMs: number[];
    medianMs: number;
    p95Ms: number;
    medianMicrosecondsPerIteration: number;
    medianMicrosecondsPerOperation: number;
    checksum: number;
    expectedChecksum: number;
  }>;
}

const enabled = isDesktopWebTarget || isRokuDeviceTarget;

test.runIf(enabled)(
  'captures the standalone focus performance baseline',
  async ({ hs }) => {
    const logMark = hs.logs.mark();
    const runControl = await openRig(
      hs,
      'Focus Performance Baseline',
      'focusPerformanceRun'
    );
    await hs.remote.press('Select');
    const status = hs.control.byId('focusPerformanceStatus');
    const logs = await hs.wait.forLog(
      {
        since: logMark,
        levels: ['info'],
        message: LOG_PREFIX,
        limit: 20,
      },
      {
        timeoutMs: 300_000,
        intervalMs: isRokuDeviceTarget ? 500 : 100,
        stableMs: 0,
        description: 'focus performance baseline to complete',
      }
    );

    let wireJson: string | undefined;
    for (let index = logs.length - 1; index >= 0; index -= 1) {
      const message = logs[index].message;
      const prefixIndex = message.indexOf(LOG_PREFIX);
      if (prefixIndex >= 0) {
        wireJson = message.slice(prefixIndex + LOG_PREFIX.length).trim();
        break;
      }
    }
    if (!wireJson) {
      throw new Error('Focus performance baseline log had no payload');
    }
    const payload = JSON.parse(wireJson) as FocusPerformanceBaselineEnvelope;

    await writeBaselineArtifact(hs, wireJson);
    await hs.proof.capture('focus-performance-baseline', {
      description:
        'Completed no-threshold standalone focus performance baseline',
      controls: { runControl, status },
      includeLogs: true,
    });

    expect(payload.schemaVersion).toBe(1);
    expect(payload.suite).toBe('focus-performance-baseline-v1');
    expect(payload.runStatus).toBe('complete');
    expect(payload.measurementBoundary).toBe('synchronous-dispatch');
    expect(payload.treeProfile).toBe('wide-deep-ordinary-views-v2');
    expect(payload.capabilities.directionalFocusMap).toEqual({
      available: !isRokuDeviceTarget,
      publicApi: 'IFocusable.findNextFocusable',
    });
    expect(payload.capabilities.nearestFocusEntry).toEqual({
      available: !isRokuDeviceTarget,
      publicApi: 'BaseView.resolveFocusEntryTarget',
    });
    expect(payload.scenarios.map(value => value.id))
      .toEqual(EXPECTED_SCENARIO_IDS);
    expect(new Set(payload.scenarios.map(value => value.id)).size)
      .toBe(payload.scenarios.length);
    for (const scenario of payload.scenarios) {
      assertValidScenario(scenario);
    }
  },
  360_000
);

function assertValidScenario(
  scenario: FocusPerformanceBaselineEnvelope['scenarios'][number]
): void {
  expect(scenario.publicApi.length).toBeGreaterThan(0);
  expect(Number.isInteger(scenario.iterationsPerSample)).toBe(true);
  expect(scenario.iterationsPerSample).toBeGreaterThan(0);
  expect(Number.isInteger(scenario.operationsPerIteration)).toBe(true);
  expect(scenario.operationsPerIteration).toBeGreaterThan(0);
  expect(scenario.warmupSamples).toBe(2);
  expect(scenario.timedSamples).toBe(7);
  expect(scenario.samplesMs).toHaveLength(scenario.timedSamples);
  expect(
    scenario.samplesMs.every(
      sample => Number.isFinite(sample) && sample >= 0
    )
  ).toBe(true);
  expect(Number.isFinite(scenario.medianMs)).toBe(true);
  expect(Number.isFinite(scenario.p95Ms)).toBe(true);
  expect(Number.isFinite(
    scenario.medianMicrosecondsPerIteration
  )).toBe(true);
  expect(Number.isFinite(
    scenario.medianMicrosecondsPerOperation
  )).toBe(true);

  const sorted = scenario.samplesMs
    .slice()
    .sort((left, right) => left - right);
  expect(scenario.medianMs).toBe(nearestRankPercentile(sorted, 50));
  expect(scenario.p95Ms).toBe(nearestRankPercentile(sorted, 95));
  expect(scenario.medianMicrosecondsPerIteration).toBeCloseTo(
    (scenario.medianMs * 1000) / scenario.iterationsPerSample,
    10
  );
  expect(scenario.medianMicrosecondsPerOperation).toBeCloseTo(
    (scenario.medianMs * 1000) /
      (
        scenario.iterationsPerSample *
        scenario.operationsPerIteration
      ),
    10
  );
  expect(scenario.checksum).toBe(scenario.expectedChecksum);
}

function nearestRankPercentile(
  sorted: number[],
  percentile: number
): number {
  const index = Math.min(
    sorted.length - 1,
    Math.ceil((percentile / 100) * sorted.length) - 1
  );
  return sorted[Math.max(0, index)];
}

async function writeBaselineArtifact(
  hs: HosannaTestClient,
  wireJson: string
): Promise<void> {
  const directory = resolve(
    hs.config.cwd,
    hs.config.artifactDirectory ?? 'test-results',
    hs.descriptor.testRunId,
    `${hs.descriptor.platform}-${hs.descriptor.target}`,
    'benchmarks'
  );
  await mkdir(directory, { recursive: true });
  await writeFile(
    resolve(directory, 'focus-performance-baseline.v1.json'),
    `${wireJson}\n`,
    'utf8'
  );
}
