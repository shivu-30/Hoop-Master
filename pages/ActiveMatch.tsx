import React, { useState, useEffect, useCallback } from 'react';
import { Match, Team, ScoreType, Player } from '../types';
import { saveMatch } from '../services/storageService';
import { Button } from '../components/Button';
import { Play, Pause, RotateCcw, Plus, AlertCircle, Clock } from 'lucide-react';

interface ActiveMatchProps {
  matchData: Match;
  onFinish: () => void;
  onBack: () => void;
}

const ActiveMatch: React.FC<ActiveMatchProps> = ({ matchData, onFinish, onBack }) => {
  const [match, setMatch] = useState<Match>(matchData);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: 'SCORE' | 'FOUL', value: number, teamId: string } | null>(null);

  // Timer Logic
  useEffect(() => {
    let interval: any;
    if (match.isTimerRunning && match.timerSeconds > 0) {
      interval = setInterval(() => {
        setMatch(prev => {
          if (prev.timerSeconds <= 0) {
            return { ...prev, isTimerRunning: false, timerSeconds: 0 };
          }
          return { ...prev, timerSeconds: prev.timerSeconds - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [match.isTimerRunning]);

  // Persist state on change
  useEffect(() => {
    saveMatch(match);
  }, [match]);

  const toggleTimer = () => {
    setMatch(prev => ({ ...prev, isTimerRunning: !prev.isTimerRunning, status: 'LIVE' }));
  };

  const resetTimer = () => {
    setMatch(prev => ({ ...prev, isTimerRunning: false, timerSeconds: 12 * 60 }));
  };

  const nextQuarter = () => {
    setMatch(prev => ({
      ...prev,
      currentQuarter: Math.min(prev.currentQuarter + 1, 4),
      isTimerRunning: false,
      timerSeconds: 12 * 60
    }));
  };

  const handleTimeout = (teamId: string) => {
    setMatch(prev => {
      const isTeamA = prev.teamA.id === teamId;
      const team = isTeamA ? prev.teamA : prev.teamB;
      if (team.timeoutsRemaining > 0) {
        return {
          ...prev,
          isTimerRunning: false,
          [isTeamA ? 'teamA' : 'teamB']: {
            ...team,
            timeoutsRemaining: team.timeoutsRemaining - 1
          },
          logs: [...prev.logs, { timestamp: Date.now(), description: `${team.name} called timeout`, teamId }]
        };
      }
      return prev;
    });
  };

  // Action Handlers
  const initiateAction = (teamId: string, type: 'SCORE' | 'FOUL', value: number) => {
    setPendingAction({ type, value, teamId });
    setShowPlayerModal(true);
  };

  const confirmAction = (player: Player | null) => {
    if (!pendingAction) return;

    setMatch(prev => {
      const isTeamA = prev.teamA.id === pendingAction.teamId;
      const teamKey = isTeamA ? 'teamA' : 'teamB';
      const team = prev[teamKey];
      
      let newPlayers = [...team.players];
      let newScore = team.score;
      let newFouls = team.fouls;
      let logDesc = '';

      // Update Player Stats
      if (player) {
        const pIndex = newPlayers.findIndex(p => p.id === player.id);
        if (pIndex >= 0) {
          const p = { ...newPlayers[pIndex] };
          if (pendingAction.type === 'SCORE') {
            p.points += pendingAction.value;
            newScore += pendingAction.value;
            logDesc = `${player.name} scored ${pendingAction.value}pts`;
          } else {
            p.fouls += 1;
            newFouls += 1;
            logDesc = `${player.name} committed a foul`;
          }
          newPlayers[pIndex] = p;
        }
      } else {
        // Team action without specific player
        if (pendingAction.type === 'SCORE') {
            newScore += pendingAction.value;
            logDesc = `${team.name} scored ${pendingAction.value}pts`;
        } else {
            newFouls += 1;
            logDesc = `${team.name} Team Foul`;
        }
      }

      return {
        ...prev,
        [teamKey]: {
          ...team,
          score: newScore,
          fouls: newFouls,
          players: newPlayers
        },
        logs: [...prev.logs, { timestamp: Date.now(), description: logDesc, teamId: team.id }]
      };
    });

    setShowPlayerModal(false);
    setPendingAction(null);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getLeaderColor = (teamScore: number, opponentScore: number, defaultColor: string) => {
    if (teamScore > opponentScore) return 'text-green-500';
    return defaultColor;
  };

  return (
    <div className="flex flex-col h-screen bg-slate-100">
      {/* Header / Scoreboard */}
      <div className="bg-white shadow-md p-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto">
          {/* Top Bar: Navigation & Timer */}
          <div className="flex justify-between items-center mb-6">
            <button onClick={onBack} className="text-slate-500 hover:text-slate-800 text-sm font-semibold">← Exit</button>
            
            <div className="flex items-center gap-4">
               <div className="flex flex-col items-center">
                  <span className="text-xs font-bold text-slate-400 tracking-wider">QUARTER</span>
                  <span className="font-mono text-2xl font-bold text-slate-800">{match.currentQuarter}</span>
               </div>
               
               <div className="flex flex-col items-center bg-black rounded px-6 py-2 border-2 border-slate-700">
                  <span className={`font-mono text-5xl font-bold tracking-widest ${match.timerSeconds === 0 ? 'text-red-500' : 'text-green-400'}`}>
                    {formatTime(match.timerSeconds)}
                  </span>
               </div>
            </div>
            
            <Button size="sm" variant={match.status === 'FINISHED' ? 'ghost' : 'danger'} onClick={onFinish}>
              End Game
            </Button>
          </div>

          {/* Scores */}
          <div className="grid grid-cols-3 gap-4 items-center">
            {/* Team A */}
            <div className="text-center border-r border-slate-200">
              <h2 className="text-2xl font-bold text-brand-blue truncate">{match.teamA.name}</h2>
              <div className={`text-6xl font-black font-mono my-2 ${getLeaderColor(match.teamA.score, match.teamB.score, 'text-slate-800')}`}>
                {match.teamA.score}
              </div>
              <div className="flex justify-center gap-2 text-sm text-slate-500">
                <span>Fouls: <b className="text-red-500">{match.teamA.fouls}</b></span>
                <span>•</span>
                <span>TO: <b>{match.teamA.timeoutsRemaining}</b></span>
              </div>
            </div>

            {/* Controls Center */}
            <div className="flex flex-col gap-2 px-4">
              <Button 
                variant={match.isTimerRunning ? 'secondary' : 'primary'} 
                onClick={toggleTimer} 
                fullWidth
                className="flex items-center justify-center gap-2"
              >
                {match.isTimerRunning ? <Pause size={18} /> : <Play size={18} />}
                {match.isTimerRunning ? 'PAUSE' : 'START'}
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={resetTimer}>
                  <RotateCcw size={16} className="mr-1"/> Reset Clock
                </Button>
                <Button variant="outline" size="sm" onClick={nextQuarter}>
                  Next Qtr
                </Button>
              </div>
            </div>

            {/* Team B */}
            <div className="text-center border-l border-slate-200">
              <h2 className="text-2xl font-bold text-brand-orange truncate">{match.teamB.name}</h2>
              <div className={`text-6xl font-black font-mono my-2 ${getLeaderColor(match.teamB.score, match.teamA.score, 'text-slate-800')}`}>
                {match.teamB.score}
              </div>
              <div className="flex justify-center gap-2 text-sm text-slate-500">
                <span>Fouls: <b className="text-red-500">{match.teamB.fouls}</b></span>
                <span>•</span>
                <span>TO: <b>{match.teamB.timeoutsRemaining}</b></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Action Area */}
      <div className="flex-1 overflow-auto p-4 max-w-7xl mx-auto w-full grid md:grid-cols-2 gap-6">
        
        {/* Team A Controls */}
        <div className="bg-white rounded-xl shadow p-4 border-t-4 border-brand-blue">
          <div className="flex justify-between items-center mb-4">
             <h3 className="font-bold text-brand-blue">{match.teamA.name} Actions</h3>
             <Button size="sm" variant="ghost" onClick={() => handleTimeout(match.teamA.id)}>
                <Clock size={16} className="mr-1"/> Call Timeout
             </Button>
          </div>
          <div className="grid grid-cols-4 gap-2 mb-4">
             <Button onClick={() => initiateAction(match.teamA.id, 'SCORE', 1)}>+1</Button>
             <Button onClick={() => initiateAction(match.teamA.id, 'SCORE', 2)}>+2</Button>
             <Button onClick={() => initiateAction(match.teamA.id, 'SCORE', 3)}>+3</Button>
             <Button variant="danger" onClick={() => initiateAction(match.teamA.id, 'FOUL', 0)}>Foul</Button>
          </div>
          <div className="mt-4">
             <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Top Performers</h4>
             <div className="space-y-1">
               {match.teamA.players
                 .sort((a,b) => b.points - a.points)
                 .slice(0, 3)
                 .map(p => (
                   <div key={p.id} className="flex justify-between text-sm p-2 bg-slate-50 rounded">
                      <span>#{p.number} {p.name}</span>
                      <span className="font-bold">{p.points} pts</span>
                   </div>
                 ))}
             </div>
          </div>
        </div>

        {/* Team B Controls */}
        <div className="bg-white rounded-xl shadow p-4 border-t-4 border-brand-orange">
          <div className="flex justify-between items-center mb-4">
             <h3 className="font-bold text-brand-orange">{match.teamB.name} Actions</h3>
             <Button size="sm" variant="ghost" onClick={() => handleTimeout(match.teamB.id)}>
                <Clock size={16} className="mr-1"/> Call Timeout
             </Button>
          </div>
          <div className="grid grid-cols-4 gap-2 mb-4">
             <Button onClick={() => initiateAction(match.teamB.id, 'SCORE', 1)}>+1</Button>
             <Button onClick={() => initiateAction(match.teamB.id, 'SCORE', 2)}>+2</Button>
             <Button onClick={() => initiateAction(match.teamB.id, 'SCORE', 3)}>+3</Button>
             <Button variant="danger" onClick={() => initiateAction(match.teamB.id, 'FOUL', 0)}>Foul</Button>
          </div>
          <div className="mt-4">
             <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Top Performers</h4>
             <div className="space-y-1">
               {match.teamB.players
                 .sort((a,b) => b.points - a.points)
                 .slice(0, 3)
                 .map(p => (
                   <div key={p.id} className="flex justify-between text-sm p-2 bg-slate-50 rounded">
                      <span>#{p.number} {p.name}</span>
                      <span className="font-bold">{p.points} pts</span>
                   </div>
                 ))}
             </div>
          </div>
        </div>
      </div>

      {/* Game Log */}
      <div className="bg-slate-50 border-t border-slate-200 p-4 h-48 overflow-y-auto">
         <div className="max-w-7xl mx-auto">
           <h4 className="text-xs font-bold text-slate-400 mb-2">GAME LOG</h4>
           <div className="space-y-1">
             {match.logs.slice().reverse().map((log, idx) => (
                <div key={idx} className="text-sm text-slate-600 border-b border-slate-100 pb-1">
                  <span className="font-mono text-slate-400 text-xs mr-2">
                    {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}
                  </span>
                  {log.description}
                </div>
             ))}
           </div>
         </div>
      </div>

      {/* Player Selection Modal */}
      {showPlayerModal && pendingAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h3 className="font-bold text-lg">
                 Assign {pendingAction.type === 'SCORE' ? `+${pendingAction.value} Points` : 'Foul'}
               </h3>
               <button onClick={() => setShowPlayerModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            
            <div className="p-4 overflow-y-auto">
               <p className="text-sm text-slate-500 mb-4">Select the player who made the play:</p>
               
               <div className="grid grid-cols-2 gap-2">
                 <button 
                   onClick={() => confirmAction(null)}
                   className="col-span-2 p-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 hover:bg-slate-50 font-semibold mb-2"
                 >
                   Assign to Team (No Player)
                 </button>
                 
                 {(pendingAction.teamId === match.teamA.id ? match.teamA.players : match.teamB.players).map(player => (
                   <button
                     key={player.id}
                     onClick={() => confirmAction(player)}
                     className={`p-3 rounded-lg border text-left flex justify-between items-center transition-all
                        ${player.role === 'Starter' ? 'bg-white border-slate-200 hover:border-brand-blue hover:shadow-md' : 'bg-slate-50 border-transparent text-slate-500'}`}
                   >
                     <div className="flex flex-col">
                        <span className="font-bold text-lg">#{player.number}</span>
                        <span className="text-xs truncate max-w-[100px]">{player.name}</span>
                     </div>
                     <div className="text-xs text-right">
                       <div>{player.points} pts</div>
                       <div className={`${player.fouls >= 5 ? 'text-red-500 font-bold' : 'text-slate-400'}`}>{player.fouls} PF</div>
                     </div>
                   </button>
                 ))}
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActiveMatch;