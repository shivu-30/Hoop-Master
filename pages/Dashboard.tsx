import React from 'react';
import { Match } from '../types';
import { Button } from '../components/Button';
import { Trophy, Calendar, Clock, ChevronRight } from 'lucide-react';

interface DashboardProps {
  matches: Match[];
  onCreateNew: () => void;
  onSelectMatch: (match: Match) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ matches, onCreateNew, onSelectMatch }) => {
  const liveMatches = matches.filter(m => m.status === 'LIVE' || m.status === 'SCHEDULED');
  const pastMatches = matches.filter(m => m.status === 'FINISHED').sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            HOOPS<span className="text-brand-orange">SCORE</span>
          </h1>
          <p className="text-slate-500 mt-1">Professional Scoring System</p>
        </div>
        <Button size="lg" onClick={onCreateNew}>
          + New Match
        </Button>
      </div>

      {/* Live/Scheduled Section */}
      {liveMatches.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Clock className="text-brand-orange" size={20}/> Active Matches
          </h2>
          <div className="grid gap-4">
            {liveMatches.map(match => (
              <div 
                key={match.id} 
                onClick={() => onSelectMatch(match)}
                className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:border-brand-blue cursor-pointer transition-all flex justify-between items-center group"
              >
                <div className="flex items-center gap-8 flex-1">
                  <div className="text-center w-32">
                    <div className="font-bold text-lg text-brand-blue">{match.teamA.name}</div>
                    <div className="text-3xl font-mono font-bold">{match.teamA.score}</div>
                  </div>
                  <div className="text-slate-300 font-bold text-xl">VS</div>
                  <div className="text-center w-32">
                    <div className="font-bold text-lg text-brand-orange">{match.teamB.name}</div>
                    <div className="text-3xl font-mono font-bold">{match.teamB.score}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${match.status === 'LIVE' ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
                    {match.status}
                  </span>
                  <span className="text-xs text-slate-400">Q{match.currentQuarter}</span>
                </div>
                <ChevronRight className="ml-4 text-slate-300 group-hover:text-brand-blue" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History Section */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Trophy className="text-brand-blue" size={20}/> Match History
        </h2>
        
        {pastMatches.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-400">No finished matches yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {pastMatches.map((match, idx) => (
               <div 
                key={match.id}
                onClick={() => onSelectMatch(match)}
                className={`p-4 flex justify-between items-center hover:bg-slate-50 cursor-pointer ${idx !== pastMatches.length -1 ? 'border-b border-slate-100' : ''}`}
               >
                 <div className="flex items-center gap-6">
                    <div className="w-16 text-xs text-slate-400 text-center">
                       <div>{new Date(match.date).toLocaleDateString()}</div>
                       <div>FINAL</div>
                    </div>
                    <div className="flex items-center gap-4">
                       <span className={`font-bold ${match.teamA.score > match.teamB.score ? 'text-slate-900' : 'text-slate-500'}`}>
                         {match.teamA.name}
                       </span>
                       <span className="bg-slate-100 px-2 py-1 rounded font-mono font-bold text-slate-700">
                         {match.teamA.score} - {match.teamB.score}
                       </span>
                       <span className={`font-bold ${match.teamB.score > match.teamA.score ? 'text-slate-900' : 'text-slate-500'}`}>
                         {match.teamB.name}
                       </span>
                    </div>
                 </div>
                 <ChevronRight size={16} className="text-slate-300"/>
               </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;