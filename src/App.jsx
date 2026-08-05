import React from 'react';
import { useLiveTiming } from './hooks/useLiveTiming';
import { ThemeToggle } from './components/ThemeToggle';
import { Leaderboard } from './components/Leaderboard';

function App() {
  const { session, setSession, availableSessions, participants, laps, error, loading } = useLiveTiming();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-racing-dark text-black dark:text-white transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 sticky top-0 bg-white/80 dark:bg-racing-darker/80 backdrop-blur-xl z-10 shadow-sm dark:shadow-none">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3 min-h-[4rem] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 sm:gap-6">
            <h1 className="text-xl sm:text-3xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-500 uppercase">
              A2RL Live Timing
            </h1>
            {availableSessions.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 flex-shrink-0 rounded-full bg-green-500 dark:bg-[var(--color-racing-green)] animate-pulse shadow-[0_0_8px_rgba(57,255,20,0.8)]"></span>
                <select 
                  value={session || ""}
                  onChange={(e) => setSession(Number(e.target.value))}
                  className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold tracking-tight rounded-md bg-white dark:bg-[#15171e] text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 shadow-sm focus:ring-2 focus:ring-[var(--color-racing-green)] focus:border-transparent outline-none cursor-pointer appearance-none pr-7 sm:pr-8 relative transition-colors max-w-[160px] sm:max-w-none text-ellipsis"
                  style={{
                    backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23888%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right .5em top 50%',
                    backgroundSize: '.65em auto'
                  }}
                >
                  {availableSessions.map(s => {
                    const start = new Date(s.firstLap);
                    const end = new Date(s.lastLap);
                    const dateStr = start.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                    const startHour = start.getHours();
                    const endHour = end.getHours();
                    
                    let timeOfDay = "Morning";
                    if (startHour < 12 && endHour >= 13) timeOfDay = "All Day";
                    else if (startHour >= 12) timeOfDay = "Afternoon";
                    
                    return (
                      <option key={s.sid} value={s.sid}>
                        {dateStr} • {timeOfDay}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 p-4 rounded-lg mb-6 border border-red-200 dark:border-red-800/30 flex items-center">
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <span><strong>Connection Error:</strong> {error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <div className="w-12 h-12 border-4 border-gray-200 dark:border-gray-800 border-t-orange-500 rounded-full animate-spin"></div>
            <div className="text-gray-500 font-medium animate-pulse">Connecting to Live Timing...</div>
          </div>
        ) : (
          <div className="flex flex-col space-y-3">
            <div className="flex items-center justify-end text-xs font-bold text-gray-500 dark:text-gray-400 tracking-wide">
              <svg className="w-4 h-4 mr-1.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path></svg>
              <span className="uppercase">Click any row to view ideal lap & full history</span>
            </div>
            <div className="bg-white dark:bg-racing-darker rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden ring-1 ring-black/5 dark:ring-white/5">
              <Leaderboard participants={participants} laps={laps} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
