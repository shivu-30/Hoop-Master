import { Match, Team, Player } from '../types';

const STORAGE_KEY = 'hoopsscore_matches';

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

export const getMatches = (): Match[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const getMatchById = (id: string): Match | undefined => {
  const matches = getMatches();
  return matches.find(m => m.id === id);
};

export const saveMatch = (match: Match): void => {
  const matches = getMatches();
  const index = matches.findIndex(m => m.id === match.id);
  
  if (index >= 0) {
    matches[index] = match;
  } else {
    matches.push(match);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(matches));
};

export const createNewMatch = (
  teamAName: string, 
  teamBName: string, 
  playersPerTeam: number
): Match => {
  const createPlaceholders = (count: number): Player[] => 
    Array.from({ length: count }).map((_, i) => ({
      id: generateId(),
      name: `Player ${i + 1}`,
      number: i,
      role: i < 5 ? 'Starter' : 'Bench',
      points: 0,
      fouls: 0
    }));

  const newMatch: Match = {
    id: generateId(),
    date: new Date().toISOString(),
    status: 'SCHEDULED',
    currentQuarter: 1,
    timerSeconds: 12 * 60, // 12 minutes standard
    isTimerRunning: false,
    teamA: {
      id: 'team_a',
      name: teamAName,
      score: 0,
      fouls: 0,
      timeoutsRemaining: 5,
      players: createPlaceholders(playersPerTeam),
      color: 'blue'
    },
    teamB: {
      id: 'team_b',
      name: teamBName,
      score: 0,
      fouls: 0,
      timeoutsRemaining: 5,
      players: createPlaceholders(playersPerTeam),
      color: 'orange'
    },
    logs: []
  };

  saveMatch(newMatch);
  return newMatch;
};