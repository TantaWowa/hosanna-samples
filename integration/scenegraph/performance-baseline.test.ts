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

const WIRE_PREFIX = 'SGPB/1:';
const EXPECTED_SCENARIO_IDS = [
  'dynamic-changed-unobserved',
  'dynamic-same-unobserved',
  'dynamic-changed-observed',
  'builtin-changed-assignment',
  'builtin-same-assignment',
  'builtin-sequential-four',
  'builtin-sequential-four-commit-barrier',
  'builtin-set-fields-four',
  'builtin-update-four',
  'label-translation-changed',
  'label-color-changed',
  'label-text-changed',
  'label-text-same',
  'label-sequential-four',
  'label-set-fields-four',
  'tuple-copy-on-read',
  'container-copy-on-read',
  'observer-register-unregister',
  'node-create-attach-detach',
];

interface SGPerformanceBaselineEnvelope {
  schemaVersion: number;
  suite: string;
  runStatus: string;
  measurementScope: string;
  measurementBoundary: string;
  platform: string;
  timer: string;
  attachmentProfile: {
    retainedNodes: string;
    lifecycleNodes: string;
    retainedGroup: string;
  };
  notes: string[];
  scenarios: Array<{
    id: string;
    iterationsPerSample: number;
    operationsPerIteration: number;
    operationUnit: string;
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

const EXPECTED_OPERATIONS_PER_ITERATION: Record<string, number> = {
  'dynamic-changed-unobserved': 1,
  'dynamic-same-unobserved': 1,
  'dynamic-changed-observed': 1,
  'builtin-changed-assignment': 1,
  'builtin-same-assignment': 1,
  'builtin-sequential-four': 4,
  'builtin-sequential-four-commit-barrier': 4,
  'builtin-set-fields-four': 4,
  'builtin-update-four': 4,
  'label-translation-changed': 1,
  'label-color-changed': 1,
  'label-text-changed': 1,
  'label-text-same': 1,
  'label-sequential-four': 4,
  'label-set-fields-four': 4,
  'tuple-copy-on-read': 1,
  'container-copy-on-read': 1,
  'observer-register-unregister': 2,
  'node-create-attach-detach': 3,
};

const EXPECTED_CHECKSUM_PER_SAMPLE: Record<string, number> = {
  'dynamic-changed-unobserved': 1,
  'dynamic-same-unobserved': 1,
  'builtin-changed-assignment': 10,
  'builtin-same-assignment': 5,
  'builtin-sequential-four': 15,
  'builtin-sequential-four-commit-barrier': 15,
  'builtin-set-fields-four': 15,
  'builtin-update-four': 15,
  'label-translation-changed': 1,
  'label-color-changed': 2,
  'label-text-changed': 2,
  'label-text-same': 1,
  'label-sequential-four': 15,
  'label-set-fields-four': 15,
};

const EXPECTED_OPERATION_UNITS: Record<string, string> = {
  'tuple-copy-on-read': 'field-read',
  'container-copy-on-read': 'field-read',
  'observer-register-unregister': 'observer-operation',
  'node-create-attach-detach': 'node-lifecycle-operation',
};

const enabled = isDesktopWebTarget || isRokuDeviceTarget;

test.runIf(enabled)(
  'captures the SceneGraph operation performance baseline',
  async ({ hs }) => {
    const status = await openRig(
      hs,
      'SceneGraph Field Contract',
      'sceneGraphPerformanceStatus',
      {
        sgPerformanceAutoRun: '1',
      }
    );
    const result = hs.control.byId('sceneGraphPerformanceResult');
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
          ) as SGPerformanceBaselineEnvelope;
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
        description: 'SceneGraph performance baseline to complete',
      }
    );

    const wireText = semanticText(resultState);
    if (!wireText) {
      throw new Error(
        'SceneGraph performance baseline result did not contain text'
      );
    }
    const wireJson = wireText.slice(WIRE_PREFIX.length);
    const payload = JSON.parse(wireJson) as SGPerformanceBaselineEnvelope;

    await writeBaselineArtifact(hs, wireJson);
    await hs.proof.capture('scenegraph-performance-baseline', {
      description:
        'Completed no-threshold SceneGraph operation performance baseline',
      controls: { status, result },
      includeLogs: true,
    });

    expect(payload.schemaVersion).toBe(1);
    expect(payload.suite).toBe('scenegraph-baseline-v1');
    expect(payload.runStatus).toBe('complete');
    expect(payload.measurementScope).toBe('synchronous-api-time');
    expect(payload.measurementBoundary).toBe('workload-return');
    expect(payload.platform.length).toBeGreaterThan(0);
    expect([
      'performance.now',
      'roTimespan.TotalMilliseconds',
    ]).toContain(payload.timer);
    expect(payload.attachmentProfile).toEqual({
      retainedNodes: 'explicitly-attached-to-retained-group',
      lifecycleNodes:
        'platform-create-then-explicit-attach-and-detach',
      retainedGroup: 'platform-default-parent',
    });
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
  scenario: SGPerformanceBaselineEnvelope['scenarios'][number]
): void {
  expect(Number.isInteger(scenario.iterationsPerSample)).toBe(true);
  expect(scenario.iterationsPerSample).toBeGreaterThan(0);
  expect(scenario.operationsPerIteration)
    .toBe(EXPECTED_OPERATIONS_PER_ITERATION[scenario.id]);
  expect(scenario.operationUnit).toBe(
    EXPECTED_OPERATION_UNITS[scenario.id] ?? 'field-write'
  );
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
    isRokuDeviceTarget ? 4 : 10
  );
  expect(scenario.medianMicrosecondsPerOperation).toBeCloseTo(
    (scenario.medianMs * 1000) /
      (
        scenario.iterationsPerSample *
        scenario.operationsPerIteration
      ),
    isRokuDeviceTarget ? 4 : 10
  );

  const expectedChecksum =
    expectedChecksumPerSample(scenario) * scenario.timedSamples;
  expect(scenario.expectedChecksum).toBe(expectedChecksum);
  expect(scenario.checksum).toBe(expectedChecksum);
}

function expectedChecksumPerSample(
  scenario: SGPerformanceBaselineEnvelope['scenarios'][number]
): number {
  switch (scenario.id) {
    case 'dynamic-changed-observed':
    case 'observer-register-unregister':
      return scenario.iterationsPerSample;
    case 'tuple-copy-on-read':
      return scenario.iterationsPerSample * 12;
    case 'container-copy-on-read':
      return scenario.iterationsPerSample * 8;
    case 'node-create-attach-detach':
      return scenario.iterationsPerSample * 2;
    default:
      return EXPECTED_CHECKSUM_PER_SAMPLE[scenario.id];
  }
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
    resolve(directory, 'scenegraph-performance-baseline.v1.json'),
    `${wireJson}\n`,
    'utf8'
  );
}
