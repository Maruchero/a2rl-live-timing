import React from 'react';

export function Leaderboard({ participants, laps }) {
  // Process the data: join laps with participants
  const driverStats = participants.map(p => {
    const driverLaps = laps.filter(l => String(l.carNumber) === String(p.carNumber));
    
    // Find latest lap
    const latestLap = driverLaps.length > 0 ? driverLaps.reduce((prev, current) => 
      (prev.lapNumber > current.lapNumber) ? prev : current
    ) : null;

    // Find best lap
    const bestLap = driverLaps.find(l => l.isBestPersonal);

    return {
      ...p,
      lapsCompleted: driverLaps.length,
      latestTime: latestLap ? latestLap.time : null,
      bestTime: bestLap ? bestLap.time : (latestLap ? latestLap.time : null),
      isOverallBest: bestLap ? bestLap.isBestOverall : false,
      driverName: p.drivers && p.drivers.length > 0 ? p.drivers[0].name : p.name
    };
  });

  // Sort by laps completed (desc) then best time (asc)
  driverStats.sort((a, b) => {
    if (b.lapsCompleted !== a.lapsCompleted) {
      return b.lapsCompleted - a.lapsCompleted;
    }
    if (a.bestTime && b.bestTime) {
      return a.bestTime - b.bestTime;
    }
    return 0;
  });

  function formatTime(totalSeconds) {
    if (totalSeconds == null) return '-';
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = (totalSeconds % 60).toFixed(3);
    return `${minutes}:${seconds.padStart(6, '0')}`;
  }

  if (driverStats.length === 0) {
    return <div className="p-8 text-center text-gray-500">No participants found on track.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider bg-gray-50/50 dark:bg-gray-900/50">
            <th className="p-4 font-medium w-16 text-center">Pos</th>
            <th className="p-4 font-medium w-20 text-center">Car</th>
            <th className="p-4 font-medium">Driver / Team</th>
            <th className="p-4 font-medium w-24 text-center">Laps</th>
            <th className="p-4 font-medium w-32 text-right">Latest Time</th>
            <th className="p-4 font-medium w-32 text-right">Best Time</th>
          </tr>
        </thead>
        <tbody className="transition-all duration-500">
          {driverStats.map((driver, index) => (
            <tr 
              key={driver.carNumber} 
              className="border-b border-gray-100 dark:border-gray-800/80 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors duration-300 group"
            >
              <td className="p-4 font-semibold text-lg text-center text-gray-400 dark:text-gray-600">{index + 1}</td>
              <td className="p-4 text-center">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-gray-200 dark:bg-gray-800 font-bold text-sm border border-gray-300 dark:border-gray-700 shadow-sm">
                  {driver.carNumber}
                </span>
              </td>
              <td className="p-4">
                <div className="font-bold text-gray-900 dark:text-white text-lg tracking-tight">{driver.driverName}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest">{driver.team}</div>
              </td>
              <td className="p-4 text-center text-gray-600 dark:text-gray-300 font-medium">
                {driver.lapsCompleted}
              </td>
              <td className="p-4 tabular-nums font-mono text-right text-gray-600 dark:text-gray-400">
                {formatTime(driver.latestTime)}
              </td>
              <td className={`p-4 tabular-nums font-mono font-bold text-right text-lg ${driver.isOverallBest ? 'text-[var(--color-racing-green)]' : (driver.bestTime ? 'text-[var(--color-racing-purple)]' : 'text-gray-400')}`}>
                {formatTime(driver.bestTime)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
