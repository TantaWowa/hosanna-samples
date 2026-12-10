export type NinetyTeamId = 'northport' | 'portmore';
export type NinetyEventType = 'goal' | 'yellow' | 'substitution';

export interface NinetyMatchEvent {
  id: string;
  minute: number;
  displayMinute: string;
  team: NinetyTeamId;
  type: NinetyEventType;
  player: string;
  playerOut?: string;
  playerIn?: string;
}

export interface NinetyTeamDefinition {
  id: NinetyTeamId;
  name: string;
  formation: string;
  initialPlayerNumbers: number[];
}

export interface NinetyMatchStats {
  possession: [number, number];
  shots: [number, number];
  onTarget: [number, number];
  expectedGoals: [number, number];
  passAccuracy: [number, number];
  corners: [number, number];
}

export interface NinetyMatchState {
  minute: number;
  northportScore: number;
  portmoreScore: number;
  northportPlayers: number[];
  portmorePlayers: number[];
  stats: NinetyMatchStats;
  visibleEvent?: NinetyMatchEvent;
}

export const NINETY_MATCH_DURATION_MINUTES = 90;
export const NINETY_SOURCE_DURATION_SECONDS = 37.5375;
export const NINETY_REFERENCE_STATS_MINUTE = 63 + 17 / 60;

export const NINETY_TEAMS: Record<NinetyTeamId, NinetyTeamDefinition> = {
  northport: {
    id: 'northport',
    name: 'NORTHPORT',
    formation: '4-2-3-1',
    initialPlayerNumbers: [1, 3, 4, 5, 2, 8, 6, 11, 10, 7, 9],
  },
  portmore: {
    id: 'portmore',
    name: 'PORTMORE',
    formation: '4-3-3',
    initialPlayerNumbers: [1, 3, 4, 5, 2, 8, 10, 6, 11, 9, 7],
  },
};

export const NINETY_MATCH_EVENTS: NinetyMatchEvent[] = [
  {
    id: 'northport-goal-12',
    minute: 12,
    displayMinute: '12′',
    team: 'northport',
    type: 'goal',
    player: 'M. OWENS',
  },
  {
    id: 'portmore-yellow-31',
    minute: 31,
    displayMinute: '31′',
    team: 'portmore',
    type: 'yellow',
    player: 'R. KING',
  },
  {
    id: 'northport-sub-46',
    minute: 46,
    displayMinute: '45+1′',
    team: 'northport',
    type: 'substitution',
    player: 'A. REED',
    playerOut: 'J. COLE',
    playerIn: 'A. REED',
  },
  {
    id: 'portmore-goal-52',
    minute: 52,
    displayMinute: '52′',
    team: 'portmore',
    type: 'goal',
    player: 'S. MARTIN',
  },
  {
    id: 'portmore-sub-58',
    minute: 58,
    displayMinute: '58′',
    team: 'portmore',
    type: 'substitution',
    player: 'R. KING',
    playerOut: 'L. CHEN',
    playerIn: 'R. KING',
  },
  {
    id: 'northport-goal-61',
    minute: 61,
    displayMinute: '61′',
    team: 'northport',
    type: 'goal',
    player: 'M. OWENS',
  },
  {
    id: 'northport-sub-72',
    minute: 72,
    displayMinute: '72′',
    team: 'northport',
    type: 'substitution',
    player: 'D. SHAW',
    playerOut: 'K. ALI',
    playerIn: 'D. SHAW',
  },
];

export function getNinetyMatchState(minute: number): NinetyMatchState {
  const boundedMinute = clamp(minute, 0, NINETY_MATCH_DURATION_MINUTES);
  let northportScore = 0;
  let portmoreScore = 0;

  for (const event of NINETY_MATCH_EVENTS) {
    if (event.minute > boundedMinute || event.type !== 'goal') {
      continue;
    }
    if (event.team === 'northport') {
      northportScore++;
    } else {
      portmoreScore++;
    }
  }

  return {
    minute: boundedMinute,
    northportScore,
    portmoreScore,
    northportPlayers: getNinetyFormationPlayers('northport', boundedMinute),
    portmorePlayers: getNinetyFormationPlayers('portmore', boundedMinute),
    stats: getNinetyMatchStats(boundedMinute),
    visibleEvent: getNinetyVisibleEvent(boundedMinute),
  };
}

export function getNinetyFormationPlayers(
  team: NinetyTeamId,
  minute: number
): number[] {
  const players = [...NINETY_TEAMS[team].initialPlayerNumbers];
  if (team === 'northport') {
    if (minute >= 46) {
      players[5] = 14;
    }
    if (minute >= 72) {
      players[9] = 17;
    }
  } else if (minute >= 58) {
    players[5] = 16;
  }
  return players;
}

export function getNinetyMatchStats(minute: number): NinetyMatchStats {
  const progress = clamp(minute / NINETY_REFERENCE_STATS_MINUTE, 0, 1);
  const northportPossession = Math.round(50 + 4 * progress);
  return {
    possession: [northportPossession, 100 - northportPossession],
    shots: [Math.round(12 * progress), Math.round(8 * progress)],
    onTarget: [Math.round(6 * progress), Math.round(3 * progress)],
    expectedGoals: [roundToTwo(1.72 * progress), roundToTwo(0.91 * progress)],
    passAccuracy: [Math.round(82 + 6 * progress), Math.round(78 + 5 * progress)],
    corners: [Math.round(5 * progress), Math.round(4 * progress)],
  };
}

export function getNinetyVisibleEvent(
  minute: number,
  visibilityWindowMinutes = 4
): NinetyMatchEvent | undefined {
  for (let index = NINETY_MATCH_EVENTS.length - 1; index >= 0; index--) {
    const event = NINETY_MATCH_EVENTS[index];
    if (event.minute <= minute && event.minute >= minute - visibilityWindowMinutes) {
      return event;
    }
  }
  return undefined;
}

export function getNinetyLatestTeamEvents(
  team: NinetyTeamId,
  minute: number,
  limit = 2
): NinetyMatchEvent[] {
  const matches: NinetyMatchEvent[] = [];
  for (let index = NINETY_MATCH_EVENTS.length - 1; index >= 0; index--) {
    const event = NINETY_MATCH_EVENTS[index];
    if (event.team === team && event.minute <= minute) {
      matches.push(event);
      if (matches.length === limit) {
        break;
      }
    }
  }
  return matches;
}

export function formatNinetyMatchClock(minute: number): string {
  const totalSeconds = Math.round(
    clamp(minute, 0, NINETY_MATCH_DURATION_MINUTES) * 60
  );
  const wholeMinutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${wholeMinutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
}

export function advanceNinetyMatchMinute(
  minute: number,
  deltaMinutes: number
): number {
  const advanced = minute + deltaMinutes;
  if (advanced > NINETY_MATCH_DURATION_MINUTES) {
    return advanced - NINETY_MATCH_DURATION_MINUTES;
  }
  if (advanced < 0) {
    return NINETY_MATCH_DURATION_MINUTES + advanced;
  }
  return advanced;
}

export function getNinetySourceSeekSeconds(minute: number): number {
  const boundedMinute = clamp(minute, 0, NINETY_MATCH_DURATION_MINUTES);
  return (
    (boundedMinute / NINETY_MATCH_DURATION_MINUTES) *
    NINETY_SOURCE_DURATION_SECONDS
  );
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
