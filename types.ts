export interface Player {
  id: string;
  name: string;
  number: number;
  role: 'Starter' | 'Bench';
  points: number;
  fouls: number;
}

export interface Team {
  id: string;
  name: string;
  score: number;
  fouls: number;
  timeoutsRemaining: number;
  players: Player[];
  color: string;
}

export interface MatchLog {
  timestamp: number;
  description: string;
  teamId?: string;
}

export interface Match {
  id: string;
  date: string;
  status: 'SCHEDULED' | 'LIVE' | 'FINISHED';
  currentQuarter: number;
  timerSeconds: number;
  isTimerRunning: boolean;
  teamA: Team;
  teamB: Team;
  logs: MatchLog[];
}

export enum ScoreType {
  ONE = 1,
  TWO = 2,
  THREE = 3
}