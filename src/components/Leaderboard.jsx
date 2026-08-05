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

    const s1 = latestLap?.sectors?.find(s => s.sectorNumber === 1);
    const s2 = latestLap?.sectors?.find(s => s.sectorNumber === 2);
    const s3 = latestLap?.sectors?.find(s => s.sectorNumber === 3);

    return {
      ...p,
      lapsCompleted: driverLaps.length,
      latestTime: latestLap ? latestLap.time : null,
      bestTime: bestLap ? bestLap.time : (latestLap ? latestLap.time : null),
      isOverallBest: bestLap ? bestLap.isBestOverall : false,
      isPersonalBest: bestLap ? bestLap.isBestPersonal : false,
      isBestDisallowed: bestLap ? bestLap.isDisallowed : (latestLap ? latestLap.isDisallowed : false),
      isInLap: latestLap ? latestLap.isInLap : false,
      isOutLap: latestLap ? latestLap.isOutLap : false,
      isFlyingLap: latestLap ? latestLap.isFlyingLap : false,
      s1, s2, s3,
      driverName: p.drivers && p.drivers.length > 0 ? p.drivers[0].name : p.name
    };
  });

  // Sort by fastest time (bestTime ascending). Put nulls at the end.
  driverStats.sort((a, b) => {
    if (a.bestTime == null && b.bestTime == null) return 0;
    if (a.bestTime == null) return 1;
    if (b.bestTime == null) return -1;
    return a.bestTime - b.bestTime;
  });

  function formatTime(totalSeconds) {
    if (totalSeconds == null) return '-';
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = (totalSeconds % 60).toFixed(3);
    return minutes > 0 ? `${minutes}:${seconds.padStart(6, '0')}` : seconds;
  }

  function getF1Color(isOverall, isPersonal, isNull, isDisallowed) {
    if (isNull) return 'text-gray-400 dark:text-gray-600';
    if (isDisallowed) return 'text-red-500'; // Red for disallowed times
    if (isOverall) return 'text-[#B200FF]'; // Purple for overall best
    if (isPersonal) return 'text-[#39FF14]'; // Green for personal best
    return 'text-[#FFD700]'; // Yellow for standard / slower times
  }

  if (driverStats.length === 0) {
    return <div className="p-8 text-center text-gray-500">No participants found on track.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider bg-gray-50/50 dark:bg-gray-900/50">
            <th className="p-4 font-medium w-12 text-center">Pos</th>
            <th className="p-4 font-medium w-16 text-center">Car</th>
            <th className="p-4 font-medium">Driver / Team</th>
            <th className="p-4 font-medium w-20 text-center">Laps</th>
            <th className="p-4 font-medium w-24 text-right">S1</th>
            <th className="p-4 font-medium w-24 text-right">S2</th>
            <th className="p-4 font-medium w-24 text-right">S3</th>
            <th className="p-4 font-medium w-28 text-right">Best Time</th>
          </tr>
        </thead>
        <tbody className="transition-all duration-500">
          {driverStats.map((driver, index) => (
            <tr 
              key={driver.carNumber} 
              className="border-b border-gray-100 dark:border-gray-800/80 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors duration-300 group"
            >
              <td className="p-4 font-semibold text-lg text-center text-gray-400 dark:text-gray-500">{index + 1}</td>
              <td className="p-4 text-center">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-gray-200 dark:bg-gray-800 font-bold text-sm border border-gray-300 dark:border-gray-700 shadow-sm">
                  {driver.carNumber}
                </span>
              </td>
              <td className="p-4">
                <div className="font-bold text-gray-900 dark:text-white text-lg tracking-tight flex items-center space-x-2">
                  <span>{driver.driverName}</span>
                  {driver.isInLap && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 uppercase border border-red-200 dark:border-red-800">In Lap</span>}
                  {driver.isOutLap && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 uppercase border border-blue-200 dark:border-blue-800">Out Lap</span>}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-0.5">{driver.team}</div>
              </td>
              <td className="p-4 text-center text-gray-600 dark:text-gray-300 font-medium">
                {driver.lapsCompleted}
              </td>
              <td className={`p-4 tabular-nums font-mono text-right text-sm font-semibold ${getF1Color(driver.s1?.isBestOverall, driver.s1?.isBestPersonal, !driver.s1?.time, driver.s1?.isDisallowed)}`}>
                {driver.s1?.time ? driver.s1.time.toFixed(3) : '-'}
              </td>
              <td className={`p-4 tabular-nums font-mono text-right text-sm font-semibold ${getF1Color(driver.s2?.isBestOverall, driver.s2?.isBestPersonal, !driver.s2?.time, driver.s2?.isDisallowed)}`}>
                {driver.s2?.time ? driver.s2.time.toFixed(3) : '-'}
              </td>
              <td className={`p-4 tabular-nums font-mono text-right text-sm font-semibold ${getF1Color(driver.s3?.isBestOverall, driver.s3?.isBestPersonal, !driver.s3?.time, driver.s3?.isDisallowed)}`}>
                {driver.s3?.time ? driver.s3.time.toFixed(3) : '-'}
              </td>
              <td className={`p-4 tabular-nums font-mono font-bold text-right text-lg ${getF1Color(driver.isOverallBest, driver.isPersonalBest, !driver.bestTime, driver.isBestDisallowed)}`}>
                {formatTime(driver.bestTime)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
