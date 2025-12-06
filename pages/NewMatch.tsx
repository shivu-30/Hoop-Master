import React, { useState } from 'react';
import { createNewMatch } from '../services/storageService';
import { Button } from '../components/Button';
import { Match } from '../types';

interface NewMatchProps {
  onMatchCreated: (match: Match) => void;
  onCancel: () => void;
}

const NewMatch: React.FC<NewMatchProps> = ({ onMatchCreated, onCancel }) => {
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [playersCount, setPlayersCount] = useState(12);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamA || !teamB) return;
    const match = createNewMatch(teamA, teamB, playersCount);
    onMatchCreated(match);
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-8 rounded-2xl shadow-xl mt-10">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">New Match Setup</h2>
        <p className="text-slate-500 mt-2">Configure teams and settings</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-brand-blue">Home Team (Blue)</label>
            <input
              type="text"
              required
              placeholder="e.g. Lakers"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none transition-all"
              value={teamA}
              onChange={(e) => setTeamA(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-brand-orange">Guest Team (Orange)</label>
            <input
              type="text"
              required
              placeholder="e.g. Bulls"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none transition-all"
              value={teamB}
              onChange={(e) => setTeamB(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Roster Size (Players per team)</label>
          <select 
            value={playersCount}
            onChange={(e) => setPlayersCount(Number(e.target.value))}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-blue outline-none bg-white"
          >
            <option value={5}>5 Players (Street)</option>
            <option value={10}>10 Players</option>
            <option value={12}>12 Players (Standard)</option>
            <option value={15}>15 Players (Pro)</option>
          </select>
        </div>

        <div className="pt-4 flex gap-4">
          <Button type="button" variant="ghost" fullWidth onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" fullWidth>
            Start Match
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NewMatch;