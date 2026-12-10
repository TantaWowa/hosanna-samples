import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { HosannaTestClient } from '@tantawowa/hosanna-tools/testing';
import { test, expect } from '../fixture';
import { semanticText } from '../support/assertions';
import { openRig } from '../support/rig';
import {
  isDesktopWebTarget,
  isRokuDeviceTarget,
} from '../support/target';

const WIRE_PREFIX = 'HFRB/1:';
const EXPECTED_SCENARIO_IDS = [
  'provider-cold-lifecycle-1',
  'provider-warm-lifecycle-1',
  'provider-cold-lifecycle-12',
  'provider-warm-lifecycle-12',
  'provider-cold-lifecycle-48',
  'provider-warm-lifecycle-48',
  'static-update-unchanged-1',
  'static-update-unchanged-12',
  'static-update-unchanged-48',
  'static-update-changed-1',
  'static-update-changed-12',
  'static-update-changed-48',
  'mixed-update-unchanged-1',
  'mixed-update-unchanged-12',
  'mixed-update-unchanged-48',
  'mixed-update-changed-1',
  'mixed-update-changed-12',
  'mixed-update-changed-48',
  'mixed-status-ping-pong-1',
  'mixed-status-ping-pong-12',
  'mixed-status-ping-pong-48',
];

interface FragmentPerformanceBaselineEnvelope {
  schemaVersion: number;
  suite: string;
  runStatus: string;
  measurementScope: string;
  measurementBoundary: string;
  platform: string;
  timer: string;
  notes: string[];
  scenarios: Array<{
    id: string;
    variant: string;
    fragmentCount: number;
    iterationsPerSample: number;
    operationsPerIteration: number;
    operationUnit: string;
    operationCountPerSample: number;
    warmupSamples: number;
    timedSamples: number;
    samplesMs: number[];
    medianMs: number;
    p95Ms: number;
    medianMicrosecondsPerUnit: number;
    checksum: number;
    expectedChecksum: number;
  }>;
}

const enabled = isDesktopWebTarget || isRokuDeviceTarget;

test.runIf(enabled)(
  'captures the standalone ViewFragment operation performance baseline',
  async ({ hs }) => {
    const status = await openRig(
      hs,
      'FragmentPerformanceBaselineRig',
      'fragmentPerformanceBaselineStatus',
      {
        fragmentPerformanceAutoRun: '1',
      }
    );
    const result = hs.control.byId('fragmentPerformanceBaselineResult');
    const resultState = await hs.wait.forData(
      () => result.state(),
      candidate => {
        const text = semanticText(candidate);
        if (!text?.startsWith(WIRE_PREFIX)) {
          return false;
        }
        try {
          const payload = JSON.parse(
            text.slice(WIRE_PREFIX.length)
          ) as FragmentPerformanceBaselineEnvelope;
          return payload.runStatus === 'complete' ||
            payload.runStatus === 'harness-error';
        } catch {
          return false;
        }
      },
      {
        timeoutMs: 300_000,
        intervalMs: isRokuDeviceTarget ? 500 : 100,
        stableMs: 0,
        description: 'standalone ViewFragment performance baseline to complete',
      }
    );

    const wireText = semanticText(resultState);
    if (!wireText) {
      throw new Error(
        'Standalone ViewFragment performance result did not contain text'
      );
    }
    const wireJson = wireText.slice(WIRE_PREFIX.length);
    const payload =
      JSON.parse(wireJson) as FragmentPerformanceBaselineEnvelope;

    await writeBaselineArtifact(hs, wireJson);
    await hs.proof.capture('fragment-performance-baseline', {
      description:
        'Completed no-threshold standalone ViewFragment operation baseline',
      controls: { status, result },
      includeLogs: true,
    });

    expect(payload.schemaVersion).toBe(1);
    expect(payload.suite).toBe('fragment-baseline-v1');
    expect(payload.runStatus).toBe('complete');
    expect(payload.measurementScope).toBe('synchronous-api-time');
    expect(payload.measurementBoundary).toBe('workload-return');
    expect(payload.platform.length).toBeGreaterThan(0);
    expect([
      'performance.now',
      'roTimespan.TotalMilliseconds',
    ]).toContain(payload.timer);
    expect(payload.notes.length).toBeGreaterThan(0);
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
  scenario: FragmentPerformanceBaselineEnvelope['scenarios'][number]
): void {
  expect([1, 12, 48]).toContain(scenario.fragmentCount);
  expect(Number.isInteger(scenario.iterationsPerSample)).toBe(true);
  expect(scenario.iterationsPerSample).toBeGreaterThan(0);
  expect(scenario.operationsPerIteration).toBe(
    expectedOperationsPerIteration(scenario)
  );
  expect(scenario.operationUnit).toBe(expectedOperationUnit(scenario.id));
  expect(scenario.operationCountPerSample).toBe(
    scenario.iterationsPerSample * scenario.operationsPerIteration
  );
  expect(Number.isSafeInteger(scenario.operationCountPerSample)).toBe(true);
  expect(scenario.operationCountPerSample).toBeGreaterThan(0);

  const cold = scenario.id.startsWith('provider-cold-lifecycle-');
  expect(scenario.warmupSamples).toBe(cold ? 0 : 1);
  expect(scenario.timedSamples).toBe(
    cold ? 1 : (isRokuDeviceTarget ? 2 : 3)
  );
  expect(scenario.samplesMs).toHaveLength(scenario.timedSamples);
  expect(
    scenario.samplesMs.every(
      sample => Number.isFinite(sample) && sample >= 0
    )
  ).toBe(true);
  expect(Number.isFinite(scenario.medianMs)).toBe(true);
  expect(Number.isFinite(scenario.p95Ms)).toBe(true);
  expect(Number.isFinite(scenario.medianMicrosecondsPerUnit)).toBe(true);
  expect(scenario.medianMs).toBeGreaterThanOrEqual(0);
  expect(scenario.p95Ms).toBeGreaterThanOrEqual(0);
  expect(scenario.medianMicrosecondsPerUnit).toBeGreaterThanOrEqual(0);

  const sorted = scenario.samplesMs
    .slice()
    .sort((left, right) => left - right);
  expect(scenario.medianMs).toBe(nearestRankPercentile(sorted, 50));
  expect(scenario.p95Ms).toBe(nearestRankPercentile(sorted, 95));
  expect(scenario.medianMicrosecondsPerUnit).toBeCloseTo(
    (scenario.medianMs * 1000) / scenario.operationCountPerSample,
    1
  );

  const expectedChecksum =
    expectedChecksumPerSample(scenario) * scenario.timedSamples;
  expect(Number.isSafeInteger(scenario.expectedChecksum)).toBe(true);
  expect(Number.isSafeInteger(scenario.checksum)).toBe(true);
  expect(scenario.expectedChecksum).toBe(expectedChecksum);
  expect(scenario.checksum).toBe(expectedChecksum);
}

function expectedOperationsPerIteration(
  scenario: FragmentPerformanceBaselineEnvelope['scenarios'][number]
): number {
  return scenario.id.startsWith('mixed-status-ping-pong-')
    ? scenario.fragmentCount * 2
    : scenario.fragmentCount;
}

function expectedOperationUnit(id: string): string {
  if (id.startsWith('provider-')) {
    return 'fragment-lifecycle';
  }
  if (id.startsWith('mixed-status-')) {
    return 'fragment-status-transition';
  }
  return 'fragment-update';
}

function expectedChecksumPerSample(
  scenario: FragmentPerformanceBaselineEnvelope['scenarios'][number]
): number {
  if (scenario.id.startsWith('provider-')) {
    return scenario.fragmentCount * scenario.iterationsPerSample * 3;
  }
  if (scenario.id.startsWith('mixed-status-')) {
    return scenario.fragmentCount * 63;
  }
  return scenario.fragmentCount * 3;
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
    resolve(directory, 'fragment-performance-baseline.v1.json'),
    `${wireJson}\n`,
    'utf8'
  );
}
