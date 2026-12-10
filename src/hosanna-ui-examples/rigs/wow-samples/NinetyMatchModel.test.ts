import { describe, expect, it } from 'vitest';
import {
  advanceNinetyMatchMinute,
  formatNinetyMatchClock,
  getNinetyFormationPlayers,
  getNinetyMatchState,
  getNinetyMatchStats,
  getNinetySourceSeekSeconds,
  NINETY_REFERENCE_STATS_MINUTE,
} from './NinetyMatchModel';

describe('NINETY deterministic match model', () => {
  it('derives score from the ordered event log at any point in the match', () => {
    expect(getNinetyMatchState(11.9)).toMatchObject({
      northportScore: 0,
      portmoreScore: 0,
    });
    expect(getNinetyMatchState(12)).toMatchObject({
      northportScore: 1,
      portmoreScore: 0,
    });
    expect(getNinetyMatchState(52)).toMatchObject({
      northportScore: 1,
      portmoreScore: 1,
    });
    expect(getNinetyMatchState(61)).toMatchObject({
      northportScore: 2,
      portmoreScore: 1,
    });
    expect(getNinetyMatchState(30)).toMatchObject({
      northportScore: 1,
      portmoreScore: 0,
    });
  });

  it('recomputes substituted formation markers when scrubbing either way', () => {
    expect(getNinetyFormationPlayers('northport', 45)[5]).toBe(8);
    expect(getNinetyFormationPlayers('northport', 46)[5]).toBe(14);
    expect(getNinetyFormationPlayers('northport', 72)[9]).toBe(17);
    expect(getNinetyFormationPlayers('northport', 20)[5]).toBe(8);

    expect(getNinetyFormationPlayers('portmore', 57)[5]).toBe(8);
    expect(getNinetyFormationPlayers('portmore', 58)[5]).toBe(16);
  });

  it('matches the approved 63:17 stats frame', () => {
    expect(getNinetyMatchStats(NINETY_REFERENCE_STATS_MINUTE)).toEqual({
      possession: [54, 46],
      shots: [12, 8],
      onTarget: [6, 3],
      expectedGoals: [1.72, 0.91],
      passAccuracy: [88, 83],
      corners: [5, 4],
    });
    expect(formatNinetyMatchClock(NINETY_REFERENCE_STATS_MINUTE)).toBe('63:17');
  });

  it('wraps the spoofed clock and maps scrubs into the short source clip', () => {
    expect(advanceNinetyMatchMinute(89.8, 0.6)).toBeCloseTo(0.4);
    expect(advanceNinetyMatchMinute(1, -5)).toBe(86);
    expect(getNinetySourceSeekSeconds(45)).toBeCloseTo(18.76875);
  });
});
