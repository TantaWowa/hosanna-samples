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

const LOG_PREFIX = 'CORE_DEEP_EQUAL_PERFORMANCE_AB_V1:';
const EXPECTED_SCENARIO_IDS = [
  'same-reference--legacy-deep-equal-v1',
  'same-reference--production-deep-equal-candidate',
  'flat-equal-32-keys--legacy-deep-equal-v1',
  'flat-equal-32-keys--production-deep-equal-candidate',
  'nested-equal-arrays-objects--legacy-deep-equal-v1',
  'nested-equal-arrays-objects--production-deep-equal-candidate',
  'late-leaf-difference--legacy-deep-equal-v1',
  'late-leaf-difference--production-deep-equal-candidate',
  'distinct-equal-arrays--legacy-deep-equal-v1',
  'distinct-equal-arrays--production-deep-equal-candidate',
  'distinct-array-element-difference--legacy-deep-equal-v1',
  'distinct-array-element-difference--production-deep-equal-candidate',
  'distinct-array-length-difference--legacy-deep-equal-v1',
  'distinct-array-length-difference--production-deep-equal-candidate',
] as const;
const EXPECTED_FIXTURES = [
  'same-reference',
  'flat-equal-32-keys',
  'nested-equal-arrays-objects',
  'late-leaf-difference',
  'distinct-equal-arrays',
  'distinct-array-element-difference',
  'distinct-array-length-difference',
] as const;

type Implementation =
  | 'legacy-deep-equal-v1'
  | 'production-deep-equal-candidate';

interface CoreDeepEqualPerformanceScenario {
  id: string;
  fixture: string;
  implementation: Implementation;
  implementationSource: string;
  expectedResult: boolean;
  iterationsPerSample: number;
  operationsPerIteration: number;
  operationCountPerSample: number;
  warmupSamples: number;
  timedSamples: number;
  samplesMs: number[];
  sampleChecksums: number[];
  medianMs: number;
  p95Ms: number;
  medianMicrosecondsPerComparison: number;
  checksum: number;
  expectedChecksum: number;
}

interface CoreDeepEqualPerformanceABEnvelope {
  schemaVersion: number;
  suite: string;
  runStatus: string;
  measurementBoundary: string;
  comparisonDesign: string;
  fixtureVersion: string;
  platform: string;
  timer: string;
  notes: string[];
  scenarios: CoreDeepEqualPerformanceScenario[];
}

interface FixtureComparison {
  fixture: string;
  legacyMedianMicrosecondsPerComparison: number;
  candidateMedianMicrosecondsPerComparison: number;
  candidateSpeedupRatio: number | null;
  candidateMedianTimeReductionPercent: number | null;
}

const enabled = isDesktopWebTarget || isRokuDeviceTarget;

test.runIf(enabled)(
  'captures paired legacy/candidate shared deepEqual performance',
  async ({ hs }) => {
    const runControl = await openRig(
      hs,
      'Focus Performance Baseline',
      'focusPerformanceRun',
      {
        coreDeepEqualPerformanceAutoRun: '1',
      }
    );
    await hs.remote.press('Select');
    const status = hs.control.byId('focusPerformanceStatus');
    const result = hs.control.byId('focusPerformanceResult');
    const resultState = await hs.wait.forData(
      () => result.state(),
      candidate => {
        const text = semanticText(candidate);
        if (!text?.startsWith(LOG_PREFIX)) {
          return false;
        }
        try {
          const payload = JSON.parse(
            text.slice(LOG_PREFIX.length)
          ) as CoreDeepEqualPerformanceABEnvelope;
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
        description: 'core deepEqual paired A/B benchmark to complete',
      }
    );

    const wireText = semanticText(resultState);
    if (!wireText) {
      throw new Error(
        'Core deepEqual A/B result did not contain text'
      );
    }
    const wireJson = wireText.slice(LOG_PREFIX.length);
    const payload =
      JSON.parse(wireJson) as CoreDeepEqualPerformanceABEnvelope;
    assertValidEnvelope(payload);

    await writeBenchmarkArtifact(
      hs,
      payload,
      buildFixtureComparisons(payload)
    );
    await hs.proof.capture('core-deep-equal-performance-ab', {
      description:
        'Completed same-binary legacy/candidate deepEqual A/B benchmark',
      controls: { runControl, status, result },
      includeLogs: true,
    });
  },
  360_000
);

function assertValidEnvelope(
  payload: CoreDeepEqualPerformanceABEnvelope
): void {
  expect(payload.schemaVersion).toBe(1);
  expect(payload.suite).toBe('core-deep-equal-performance-ab-v1');
  expect(payload.runStatus).toBe('complete');
  expect(payload.measurementBoundary).toBe('synchronous-call-return');
  expect(payload.comparisonDesign).toBe('paired-alternating-ab-ba');
  expect(payload.fixtureVersion).toBe('core-deep-equal-fixtures-v2');
  expect(payload.platform.length).toBeGreaterThan(0);
  expect([
    'performance.now',
    'roTimespan.TotalMilliseconds',
  ]).toContain(payload.timer);
  expect(payload.notes.length).toBeGreaterThan(0);
  expect(payload.scenarios.map(scenario => scenario.id))
    .toEqual(EXPECTED_SCENARIO_IDS);
  expect(new Set(payload.scenarios.map(scenario => scenario.id)).size)
    .toBe(payload.scenarios.length);

  for (const scenario of payload.scenarios) {
    assertValidScenario(scenario);
  }

  for (const fixture of EXPECTED_FIXTURES) {
    const pair = payload.scenarios
      .filter(scenario => scenario.fixture === fixture);
    expect(pair).toHaveLength(2);
    expect(pair.map(scenario => scenario.implementation)).toEqual([
      'legacy-deep-equal-v1',
      'production-deep-equal-candidate',
    ]);
    expect(pair[0].iterationsPerSample)
      .toBe(pair[1].iterationsPerSample);
    expect(pair[0].expectedResult).toBe(pair[1].expectedResult);
  }
}

function assertValidScenario(
  scenario: CoreDeepEqualPerformanceScenario
): void {
  expect(scenario.implementationSource.length).toBeGreaterThan(0);
  expect(Number.isInteger(scenario.iterationsPerSample)).toBe(true);
  expect(scenario.iterationsPerSample).toBeGreaterThan(0);
  expect(scenario.operationsPerIteration).toBe(1);
  expect(scenario.operationCountPerSample)
    .toBe(scenario.iterationsPerSample);
  expect(scenario.warmupSamples).toBe(2);
  expect(scenario.timedSamples).toBe(7);
  expect(scenario.samplesMs).toHaveLength(scenario.timedSamples);
  expect(scenario.sampleChecksums).toHaveLength(
    scenario.timedSamples
  );
  expect(
    scenario.samplesMs.every(
      sample => Number.isFinite(sample) && sample >= 0
    )
  ).toBe(true);
  expect(
    scenario.sampleChecksums.every(
      checksum => checksum === scenario.iterationsPerSample
    )
  ).toBe(true);

  const sorted = scenario.samplesMs
    .slice()
    .sort((left, right) => left - right);
  expect(scenario.medianMs).toBe(nearestRankPercentile(sorted, 50));
  expect(scenario.p95Ms).toBe(nearestRankPercentile(sorted, 95));
  expect(scenario.medianMicrosecondsPerComparison).toBeCloseTo(
    (scenario.medianMs * 1000) / scenario.iterationsPerSample,
    10
  );
  expect(scenario.checksum).toBe(scenario.expectedChecksum);
  expect(scenario.expectedChecksum).toBe(
    scenario.iterationsPerSample * scenario.timedSamples
  );
}

function buildFixtureComparisons(
  payload: CoreDeepEqualPerformanceABEnvelope
): FixtureComparison[] {
  return EXPECTED_FIXTURES.map(fixture => {
    const legacy = requireScenario(
      payload,
      fixture,
      'legacy-deep-equal-v1'
    );
    const candidate = requireScenario(
      payload,
      fixture,
      'production-deep-equal-candidate'
    );
    const legacyMedian =
      legacy.medianMicrosecondsPerComparison;
    const candidateMedian =
      candidate.medianMicrosecondsPerComparison;
    return {
      fixture,
      legacyMedianMicrosecondsPerComparison: legacyMedian,
      candidateMedianMicrosecondsPerComparison: candidateMedian,
      candidateSpeedupRatio:
        candidateMedian > 0 ? legacyMedian / candidateMedian : null,
      candidateMedianTimeReductionPercent:
        legacyMedian > 0
          ? ((legacyMedian - candidateMedian) / legacyMedian) * 100
          : null,
    };
  });
}

function requireScenario(
  payload: CoreDeepEqualPerformanceABEnvelope,
  fixture: string,
  implementation: Implementation
): CoreDeepEqualPerformanceScenario {
  const scenario = payload.scenarios.find(
    value =>
      value.fixture === fixture &&
      value.implementation === implementation
  );
  if (!scenario) {
    throw new Error(
      `Missing ${fixture} ${implementation} benchmark scenario`
    );
  }
  return scenario;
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

async function writeBenchmarkArtifact(
  hs: HosannaTestClient,
  payload: CoreDeepEqualPerformanceABEnvelope,
  comparisons: FixtureComparison[]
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
    resolve(directory, 'core-deep-equal-performance-ab.v1.json'),
    `${JSON.stringify({ ...payload, comparisons }, null, 2)}\n`,
    'utf8'
  );
}
