export type LumenAiSearchDemoPhase =
  | 'idle'
  | 'listening'
  | 'interpreting'
  | 'results';

export interface LumenAiSearchDemoState {
  phase: LumenAiSearchDemoPhase;
  queryText: string;
  waveformFrame: number;
}

export interface LumenAiSearchDemoTimings {
  speechDelayMs: number;
  waveformFrameMs: number;
  transcriptHoldMs: number;
  resultsDelayMs: number;
}

export const LUMEN_AI_SEARCH_QUERY =
  'Find me something quiet about the ocean after dark';

export const LUMEN_AI_SEARCH_DEFAULT_TIMINGS: LumenAiSearchDemoTimings = {
  speechDelayMs: 3600,
  waveformFrameMs: 180,
  transcriptHoldMs: 900,
  resultsDelayMs: 2000,
};

type DemoStateHandler = (state: LumenAiSearchDemoState) => void;

/**
 * Deterministic recording controller for the LUMEN AI-search promo.
 * It deliberately performs no microphone or network work: every take follows
 * the same transcript and timing while the actual Hosanna UI remains live.
 */
export class LumenAiSearchDemoController {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private runId = 0;

  constructor(
    private readonly onStateChange: DemoStateHandler,
    private readonly timings = LUMEN_AI_SEARCH_DEFAULT_TIMINGS
  ) {}

  start(): void {
    this.cancelPendingTimer();
    const runId = ++this.runId;
    this.emit('listening', '', 0);
    this.scheduleListeningFrame(runId, 0, 1);
  }

  reset(): void {
    this.cancelPendingTimer();
    this.runId++;
    this.emit('idle', '', 0);
  }

  cancel(): void {
    this.cancelPendingTimer();
    this.runId++;
  }

  private scheduleListeningFrame(
    runId: number,
    elapsedMs: number,
    waveformFrame: number
  ): void {
    const remainingSpeechMs = this.timings.speechDelayMs - elapsedMs;
    const frameDelayMs = Math.min(
      this.timings.waveformFrameMs,
      remainingSpeechMs
    );
    this.timer = setTimeout(() => {
      if (runId !== this.runId) {
        return;
      }

      const nextElapsedMs = elapsedMs + frameDelayMs;
      if (nextElapsedMs < this.timings.speechDelayMs) {
        this.emit('listening', '', waveformFrame % 4);
        this.scheduleListeningFrame(
          runId,
          nextElapsedMs,
          waveformFrame + 1
        );
        return;
      }

      this.emit('listening', LUMEN_AI_SEARCH_QUERY, waveformFrame % 4);
      this.scheduleInterpreting(runId);
    }, frameDelayMs);
  }

  private scheduleInterpreting(runId: number): void {
    this.timer = setTimeout(() => {
      if (runId !== this.runId) {
        return;
      }
      this.emit('interpreting', LUMEN_AI_SEARCH_QUERY, 0);
      this.timer = setTimeout(() => {
        if (runId !== this.runId) {
          return;
        }
        this.emit('results', LUMEN_AI_SEARCH_QUERY, 0);
      }, this.timings.resultsDelayMs);
    }, this.timings.transcriptHoldMs);
  }

  private emit(
    phase: LumenAiSearchDemoPhase,
    queryText: string,
    waveformFrame: number
  ): void {
    this.onStateChange({ phase, queryText, waveformFrame });
  }

  private cancelPendingTimer(): void {
    if (this.timer !== undefined) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }
}
