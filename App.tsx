import React, { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import NewMatch from './pages/NewMatch';
import ActiveMatch from './pages/ActiveMatch';
import MatchSummary from './pages/MatchSummary';
import { Match } from './types';
import { getMatches, saveMatch } from './services/storageService';

type View = 'DASHBOARD' | 'NEW_MATCH' | 'ACTIVE_MATCH' | 'SUMMARY';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('DASHBOARD');
  const [matches, setMatches] = useState<Match[]>([]);
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);

  // Load matches on mount
  useEffect(() => {
    setMatches(getMatches());
  }, [currentView]); // Reload when view changes (e.g., coming back from a game)

  const handleCreateMatch = (match: Match) => {
    setActiveMatch(match);
    setCurrentView('ACTIVE_MATCH');
  };

  const handleSelectMatch = (match: Match) => {
    setActiveMatch(match);
    if (match.status === 'FINISHED') {
      setCurrentView('SUMMARY');
    } else {
      setCurrentView('ACTIVE_MATCH');
    }
  };

  const handleFinishMatch = () => {
    if (activeMatch) {
      const finishedMatch = { ...activeMatch, status: 'FINISHED' as const, isTimerRunning: false };
      saveMatch(finishedMatch);
      setActiveMatch(finishedMatch);
      setCurrentView('SUMMARY');
    }
  };

  return (
    <div className="min-h-screen text-slate-800">
      {currentView === 'DASHBOARD' && (
        <Dashboard 
          matches={matches} 
          onCreateNew={() => setCurrentView('NEW_MATCH')} 
          onSelectMatch={handleSelectMatch}
        />
      )}

      {currentView === 'NEW_MATCH' && (
        <NewMatch 
          onMatchCreated={handleCreateMatch} 
          onCancel={() => setCurrentView('DASHBOARD')} 
        />
      )}

      {currentView === 'ACTIVE_MATCH' && activeMatch && (
        <ActiveMatch 
          matchData={activeMatch} 
          onFinish={handleFinishMatch} 
          onBack={() => setCurrentView('DASHBOARD')}
        />
      )}

      {currentView === 'SUMMARY' && activeMatch && (
        <MatchSummary 
          match={activeMatch} 
          onClose={() => setCurrentView('DASHBOARD')} 
        />
      )}
    </div>
  );
};

export default App;