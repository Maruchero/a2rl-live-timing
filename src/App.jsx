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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <h1 className="text-3xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-500 uppercase">
              A2RL Live Timing
            </h1>
            {availableSessions.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-green-500 dark:bg-[var(--color-racing-green)] animate-pulse shadow-[0_0_8px_rgba(57,255,20,0.8)]"></span>
                <select 
                  value={session || ""}
                  onChange={(e) => setSession(Number(e.target.value))}
                  className="px-4 py-1.5 text-sm font-bold tracking-tight rounded-md bg-white dark:bg-[#15171e] text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 shadow-sm focus:ring-2 focus:ring-[var(--color-racing-green)] focus:border-transparent outline-none cursor-pointer appearance-none pr-8 relative transition-colors"
                  style={{
                    backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23888%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right .7em top 50%',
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          <div className="bg-white dark:bg-racing-darker rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden ring-1 ring-black/5 dark:ring-white/5">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-transparent">
              <div>
                <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white uppercase">Live Leaderboard</h2>
                <p className="text-base text-gray-500 dark:text-gray-400 mt-1 font-medium">Click on any car row to expand its full lap history.</p>
              </div>
              <div className="flex space-x-6 text-sm font-medium">
                <span className="flex items-center text-[var(--color-racing-purple)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-racing-purple)] mr-2 shadow-[0_0_8px_rgba(178,0,255,0.5)]"></span> 
                  Personal Best
                </span>
                <span className="flex items-center text-[var(--color-racing-green)]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-racing-green)] mr-2 shadow-[0_0_8px_rgba(57,255,20,0.5)]"></span> 
                  Overall Best
                </span>
              </div>
            </div>
            
            <Leaderboard participants={participants} laps={laps} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
