import React, { useState } from 'react';

export function Leaderboard({ participants, laps }) {
  const [expandedCar, setExpandedCar] = useState(null);

  // Process the data: join laps with participants
  const driverStats = participants.map(p => {
    const driverLaps = laps.filter(l => String(l.carNumber) === String(p.carNumber));
    driverLaps.sort((a, b) => b.lapNumber - a.lapNumber); // Descending order for history
    
    // Find latest lap
    const latestLap = driverLaps.length > 0 ? driverLaps.reduce((prev, current) => 
      (prev.lapNumber > current.lapNumber) ? prev : current
    ) : null;

    // Find best lap
    const bestLap = driverLaps.find(l => l.isBestPersonal);

    const s1 = latestLap?.sectors?.find(s => s.sectorNumber === 1);
    const s2 = latestLap?.sectors?.find(s => s.sectorNumber === 2);
    const s3 = latestLap?.sectors?.find(s => s.sectorNumber === 3);

    // Calculate best sectors for ideal lap (ignoring disallowed laps)
    let bestS1 = null;
    let bestS2 = null;
    let bestS3 = null;

    driverLaps.forEach(lap => {
      if (lap.isDisallowed) return;
      const lapS1 = lap.sectors?.find(s => s.sectorNumber === 1)?.time;
      const lapS2 = lap.sectors?.find(s => s.sectorNumber === 2)?.time;
      const lapS3 = lap.sectors?.find(s => s.sectorNumber === 3)?.time;
      
      if (lapS1 && (!bestS1 || lapS1 < bestS1)) bestS1 = lapS1;
      if (lapS2 && (!bestS2 || lapS2 < bestS2)) bestS2 = lapS2;
      if (lapS3 && (!bestS3 || lapS3 < bestS3)) bestS3 = lapS3;
    });

    const idealLapTime = (bestS1 && bestS2 && bestS3) ? (bestS1 + bestS2 + bestS3) : null;

    return {
      ...p,
      allLaps: driverLaps,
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
      bestS1, bestS2, bestS3, idealLapTime,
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
    if (isDisallowed) return 'text-red-500 line-through decoration-red-500/50'; 
    if (isOverall) return 'text-[#B200FF]'; 
    if (isPersonal) return 'text-[#39FF14]'; 
    return 'text-[#FFD700]'; 
  }

  if (driverStats.length === 0) {
    return <div className="p-8 text-center text-gray-500">No participants found on track.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 text-sm font-bold uppercase tracking-widest bg-gray-50/50 dark:bg-gray-900/50">
            <th className="p-4 font-medium w-12 text-center">Pos</th>
            <th className="p-4 font-medium w-16 text-center">Car</th>
            <th className="p-4 font-medium">Driver / Team</th>
            <th className="p-4 font-medium w-20 text-center">Laps</th>
            <th className="p-4 px-6 font-medium w-32 text-right">S1</th>
            <th className="p-4 px-6 font-medium w-32 text-right">S2</th>
            <th className="p-4 px-6 font-medium w-32 text-right">S3</th>
            <th className="p-4 px-8 font-medium w-40 text-right">Best Time</th>
          </tr>
        </thead>
        <tbody className="transition-all duration-500">
          {driverStats.map((driver, index) => (
            <React.Fragment key={driver.carNumber}>
              <tr 
                onClick={() => setExpandedCar(expandedCar === driver.carNumber ? null : driver.carNumber)}
                className={`cursor-pointer border-b border-gray-100 dark:border-gray-800/80 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors duration-300 group ${expandedCar === driver.carNumber ? 'bg-gray-50 dark:bg-gray-800/40' : ''}`}
                title="Click to view lap history"
              >
                <td className="p-4 font-bold text-xl text-center text-gray-400 dark:text-gray-500">{index + 1}</td>
                <td className="p-4 text-center">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-gray-200 dark:bg-gray-800 font-black text-lg border border-gray-300 dark:border-gray-700 shadow-sm group-hover:scale-105 transition-transform">
                    {driver.carNumber}
                  </span>
                </td>
                <td className="p-4 py-5">
                  <div className="font-bold text-gray-900 dark:text-white text-xl tracking-tight flex items-center space-x-3">
                    <span>{driver.driverName}</span>
                    {driver.isInLap && <span className="px-2 py-0.5 rounded text-[11px] font-black bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 uppercase border border-red-200 dark:border-red-800 shadow-sm">In Pit</span>}
                    {driver.isOutLap && <span className="px-2 py-0.5 rounded text-[11px] font-black bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 uppercase border border-blue-200 dark:border-blue-800 shadow-sm">Out Lap</span>}
                  </div>
                  <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-1">{driver.team}</div>
                </td>
                <td className="p-4 text-center text-gray-600 dark:text-gray-300 font-bold text-lg">
                  {driver.lapsCompleted}
                </td>
                <td className={`p-4 px-6 tabular-nums font-mono text-right text-lg font-bold ${getF1Color(driver.s1?.isBestOverall, driver.s1?.isBestPersonal, !driver.s1?.time, driver.s1?.isDisallowed)}`}>
                  {driver.s1?.time ? driver.s1.time.toFixed(3) : '-'}
                </td>
                <td className={`p-4 px-6 tabular-nums font-mono text-right text-lg font-bold ${getF1Color(driver.s2?.isBestOverall, driver.s2?.isBestPersonal, !driver.s2?.time, driver.s2?.isDisallowed)}`}>
                  {driver.s2?.time ? driver.s2.time.toFixed(3) : '-'}
                </td>
                <td className={`p-4 px-6 tabular-nums font-mono text-right text-lg font-bold ${getF1Color(driver.s3?.isBestOverall, driver.s3?.isBestPersonal, !driver.s3?.time, driver.s3?.isDisallowed)}`}>
                  {driver.s3?.time ? driver.s3.time.toFixed(3) : '-'}
                </td>
                <td className={`p-4 px-8 tabular-nums font-mono font-bold text-right text-2xl tracking-tighter ${getF1Color(driver.isOverallBest, driver.isPersonalBest, !driver.bestTime, driver.isBestDisallowed)}`}>
                  {formatTime(driver.bestTime)}
                </td>
              </tr>
              
              {/* Expandable Lap History */}
              {expandedCar === driver.carNumber && (
                <tr className="bg-gray-100 dark:bg-black/20 border-b border-gray-200 dark:border-gray-800 shadow-inner">
                  <td colSpan="8" className="p-0">
                    <div className="px-8 py-5 overflow-x-auto">
                      {driver.idealLapTime && (
                        <div className="mb-6">
                          <h4 className="text-sm font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">Ideal Lap</h4>
                          <table className="w-full text-base text-left">
                            <thead>
                              <tr className="text-gray-400 dark:text-gray-500 border-b border-gray-200 dark:border-gray-700/50 uppercase tracking-wider text-xs font-bold">
                                <th className="py-2 px-4 w-16 text-center"></th>
                                <th className="py-2 px-6 text-right w-32">Time</th>
                                <th className="py-2 px-6 text-right w-32">S1</th>
                                <th className="py-2 px-6 text-right w-32">S2</th>
                                <th className="py-2 px-6 text-right w-32">S3</th>
                                <th className="py-2 px-4 w-32"></th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td className="py-3 px-4 text-center"></td>
                                <td className="py-3 px-6 text-right font-mono font-bold text-lg text-gray-900 dark:text-white">
                                  {formatTime(driver.idealLapTime)}
                                </td>
                                <td className="py-3 px-6 text-right font-mono font-semibold text-gray-700 dark:text-gray-300">
                                  {driver.bestS1 ? driver.bestS1.toFixed(3) : '-'}
                                </td>
                                <td className="py-3 px-6 text-right font-mono font-semibold text-gray-700 dark:text-gray-300">
                                  {driver.bestS2 ? driver.bestS2.toFixed(3) : '-'}
                                </td>
                                <td className="py-3 px-6 text-right font-mono font-semibold text-gray-700 dark:text-gray-300">
                                  {driver.bestS3 ? driver.bestS3.toFixed(3) : '-'}
                                </td>
                                <td className="py-3 px-4"></td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between mb-4 mt-8">
                        <h4 className="text-sm font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Lap History</h4>
                      </div>
                      <table className="w-full text-base text-left">
                        <thead>
                          <tr className="text-gray-400 dark:text-gray-500 border-b border-gray-200 dark:border-gray-700/50 uppercase tracking-wider text-xs font-bold">
                            <th className="py-2 px-4 w-16 text-center">Lap</th>
                            <th className="py-2 px-6 text-right w-32">Time</th>
                            <th className="py-2 px-6 text-right w-32">S1</th>
                            <th className="py-2 px-6 text-right w-32">S2</th>
                            <th className="py-2 px-6 text-right w-32">S3</th>
                            <th className="py-2 px-4 w-32">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {driver.allLaps.map(lap => {
                            const l_s1 = lap.sectors?.find(s => s.sectorNumber === 1);
                            const l_s2 = lap.sectors?.find(s => s.sectorNumber === 2);
                            const l_s3 = lap.sectors?.find(s => s.sectorNumber === 3);

                            return (
                              <tr key={lap.lapNumber} className="border-b border-gray-100 dark:border-gray-800/30 hover:bg-white dark:hover:bg-gray-800/50 transition-colors">
                                <td className="py-3 px-4 font-mono font-semibold text-center text-gray-500 dark:text-gray-400">{lap.lapNumber}</td>
                                <td className={`py-3 px-6 text-right font-mono font-bold text-lg ${getF1Color(lap.isBestOverall, lap.isBestPersonal, !lap.time, lap.isDisallowed)}`}>
                                  {formatTime(lap.time)}
                                </td>
                                <td className={`py-3 px-6 text-right font-mono font-semibold ${getF1Color(l_s1?.isBestOverall, l_s1?.isBestPersonal, !l_s1?.time, l_s1?.isDisallowed)}`}>
                                  {l_s1?.time ? l_s1.time.toFixed(3) : '-'}
                                </td>
                                <td className={`py-3 px-6 text-right font-mono font-semibold ${getF1Color(l_s2?.isBestOverall, l_s2?.isBestPersonal, !l_s2?.time, l_s2?.isDisallowed)}`}>
                                  {l_s2?.time ? l_s2.time.toFixed(3) : '-'}
                                </td>
                                <td className={`py-3 px-6 text-right font-mono font-semibold ${getF1Color(l_s3?.isBestOverall, l_s3?.isBestPersonal, !l_s3?.time, l_s3?.isDisallowed)}`}>
                                  {l_s3?.time ? l_s3.time.toFixed(3) : '-'}
                                </td>
                                <td className="py-3 px-4 space-x-2 flex items-center">
                                  {lap.isInLap && <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 uppercase border border-red-200 dark:border-red-800">In Pit</span>}
                                  {lap.isOutLap && <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 uppercase border border-blue-200 dark:border-blue-800">Out</span>}
                                  {lap.isDisallowed && <span className="px-2 py-0.5 rounded text-[10px] font-black bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 uppercase border border-gray-300 dark:border-gray-600">Invalid</span>}
                                </td>
                              </tr>
                            );
                          })}
                          {driver.allLaps.length === 0 && (
                            <tr>
                              <td colSpan="6" className="py-6 text-center text-gray-500 dark:text-gray-400 font-medium">No laps recorded yet.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
