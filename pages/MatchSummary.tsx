import React from 'react';
import { Match, Team } from '../types';
import { Button } from '../components/Button';

interface MatchSummaryProps {
  match: Match;
  onClose: () => void;
}

const MatchSummary: React.FC<MatchSummaryProps> = ({ match, onClose }) => {
  const winner = match.teamA.score > match.teamB.score ? match.teamA : match.teamB;
  
  const StatTable = ({ team }: { team: Team }) => (
    <div className="mb-8">
      <div className={`flex justify-between items-center mb-4 p-3 rounded-lg ${team.id === match.teamA.id ? 'bg-blue-50 text-brand-blue' : 'bg-orange-50 text-brand-orange'}`}>
        <h3 className="font-bold text-xl">{team.name}</h3>
        <span className="text-2xl font-mono font-bold">{team.score}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-400 uppercase bg-slate-50">
            <tr>
              <th className="px-4 py-2">#</th>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2 text-right">PTS</th>
              <th className="px-4 py-2 text-right">PF</th>
            </tr>
          </thead>
          <tbody>
            {team.players.map((player) => (
              <tr key={player.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-2 font-mono text-slate-500">{player.number}</td>
                <td className="px-4 py-2 font-medium">{player.name}</td>
                <td className="px-4 py-2 text-right font-bold">{player.points}</td>
                <td className="px-4 py-2 text-right text-red-500">{player.fouls}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white min-h-screen">
      <div className="flex justify-between items-center mb-8">
         <h2 className="text-2xl font-bold text-slate-800">Match Summary</h2>
         <Button variant="outline" onClick={onClose}>Back to Dashboard</Button>
      </div>

      <div className="bg-slate-900 text-white rounded-2xl p-8 text-center mb-10 shadow-xl">
        <div className="text-slate-400 text-sm mb-2 uppercase tracking-widest">Winner</div>
        <h1 className="text-5xl font-black mb-4">{winner.name}</h1>
        <div className="text-8xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-orange">
           {match.teamA.score} - {match.teamB.score}
        </div>
        <p className="mt-4 text-slate-400">
           {new Date(match.date).toLocaleDateString()} • Quarter {match.currentQuarter}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
         <StatTable team={match.teamA} />
         <StatTable team={match.teamB} />
      </div>

      <div className="mt-8 pt-8 border-t border-slate-200">
        <h3 className="font-bold text-slate-800 mb-4">Team Comparison</h3>
        <div className="space-y-4">
           <div>
             <div className="flex justify-between text-sm mb-1">
               <span>Fouls</span>
               <span className="text-slate-500">{match.teamA.fouls} vs {match.teamB.fouls}</span>
             </div>
             <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
               <div className="bg-brand-blue h-full" style={{ width: `${(match.teamA.fouls / (match.teamA.fouls + match.teamB.fouls || 1)) * 100}%` }}></div>
               <div className="bg-brand-orange h-full flex-1"></div>
             </div>
           </div>
           <div>
             <div className="flex justify-between text-sm mb-1">
               <span>Timeouts Remaining</span>
               <span className="text-slate-500">{match.teamA.timeoutsRemaining} vs {match.teamB.timeoutsRemaining}</span>
             </div>
             <div className="grid grid-cols-2 gap-2">
                <div className="flex gap-1 justify-end">
                   {Array.from({length: 5}).map((_, i) => (
                      <div key={i} className={`h-2 w-2 rounded-full ${i < match.teamA.timeoutsRemaining ? 'bg-brand-blue' : 'bg-slate-200'}`}></div>
                   ))}
                </div>
                <div className="flex gap-1">
                   {Array.from({length: 5}).map((_, i) => (
                      <div key={i} className={`h-2 w-2 rounded-full ${i < match.teamB.timeoutsRemaining ? 'bg-brand-orange' : 'bg-slate-200'}`}></div>
                   ))}
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MatchSummary;