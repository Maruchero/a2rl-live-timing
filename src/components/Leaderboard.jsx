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

  function TimeDisplay({ time, isOverall, isPersonal, isDisallowed, isTotal = false }) {
    if (time == null) return <span className="text-gray-300 dark:text-gray-700">-</span>;
    
    const formatted = isTotal ? formatTime(time) : time.toFixed(3);
    
    // Base styles for the badge
    let baseClass = "px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded font-mono tracking-tight inline-block transition-all ";
    
    if (isDisallowed) {
      baseClass += "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 line-through decoration-red-500/50";
    } else if (isOverall) {
      baseClass += "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
    } else if (isPersonal) {
      baseClass += "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    } else {
      // Standard time - no background, just normal text
      baseClass += "text-gray-800 dark:text-gray-200";
    }
    
    return <span className={baseClass}>{formatted}</span>;
  }

  if (driverStats.length === 0) {
    return <div className="p-8 text-center text-gray-500">No participants found on track.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 text-[10px] sm:text-sm font-bold uppercase tracking-widest bg-gray-50/50 dark:bg-gray-900/50">
            <th className="p-2 sm:p-4 font-medium w-8 sm:w-12 text-center">Pos</th>
            <th className="p-2 sm:p-4 font-medium w-10 sm:w-16 text-center">Car</th>
            <th className="p-2 sm:p-4 font-medium">Driver / Team</th>
            <th className="p-2 sm:p-4 font-medium w-12 sm:w-20 text-center">Laps</th>
            <th className="p-2 sm:p-4 sm:px-6 font-medium w-20 sm:w-32 text-right">S1</th>
            <th className="p-2 sm:p-4 sm:px-6 font-medium w-20 sm:w-32 text-right">S2</th>
            <th className="p-2 sm:p-4 sm:px-6 font-medium w-20 sm:w-32 text-right">S3</th>
            <th className="p-2 sm:p-4 sm:px-8 font-medium w-24 sm:w-40 text-right">Best Time</th>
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
                <td className="p-2 sm:p-4 font-bold text-base sm:text-xl text-center text-gray-400 dark:text-gray-500">{index + 1}</td>
                <td className="p-2 sm:p-4 text-center">
                  <span className="inline-flex items-center justify-center w-7 h-7 sm:w-10 sm:h-10 rounded-md bg-gray-200 dark:bg-gray-800 font-black text-sm sm:text-lg border border-gray-300 dark:border-gray-700 shadow-sm group-hover:scale-105 transition-transform">
                    {driver.carNumber}
                  </span>
                </td>
                <td className="p-2 sm:p-4 sm:py-5">
                  <div className="font-bold text-gray-900 dark:text-white text-base sm:text-xl tracking-tight flex items-center space-x-2 sm:space-x-3">
                    <span className="truncate max-w-[100px] sm:max-w-none">{driver.driverName}</span>
                    {driver.isInLap && <span className="px-1 sm:px-2 py-0.5 rounded text-[9px] sm:text-[11px] font-black bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 uppercase border border-red-200 dark:border-red-800 shadow-sm hidden sm:inline-block">In Pit</span>}
                    {driver.isOutLap && <span className="px-1 sm:px-2 py-0.5 rounded text-[9px] sm:text-[11px] font-black bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 uppercase border border-blue-200 dark:border-blue-800 shadow-sm hidden sm:inline-block">Out Lap</span>}
                  </div>
                  <div className="text-[10px] sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-0.5 sm:mt-1 truncate max-w-[120px] sm:max-w-none">{driver.team}</div>
                </td>
                <td className="p-2 sm:p-4 text-center text-gray-600 dark:text-gray-300 font-bold text-sm sm:text-lg">
                  {driver.lapsCompleted}
                </td>
                <td className="p-2 sm:p-4 sm:px-6 text-right text-xs sm:text-lg font-bold">
                  <TimeDisplay time={driver.s1?.time} isOverall={driver.s1?.isBestOverall} isPersonal={driver.s1?.isBestPersonal} isDisallowed={driver.s1?.isDisallowed} />
                </td>
                <td className="p-2 sm:p-4 sm:px-6 text-right text-xs sm:text-lg font-bold">
                  <TimeDisplay time={driver.s2?.time} isOverall={driver.s2?.isBestOverall} isPersonal={driver.s2?.isBestPersonal} isDisallowed={driver.s2?.isDisallowed} />
                </td>
                <td className="p-2 sm:p-4 sm:px-6 text-right text-xs sm:text-lg font-bold">
                  <TimeDisplay time={driver.s3?.time} isOverall={driver.s3?.isBestOverall} isPersonal={driver.s3?.isBestPersonal} isDisallowed={driver.s3?.isDisallowed} />
                </td>
                <td className="p-2 sm:p-4 sm:px-8 text-right text-sm sm:text-2xl font-bold">
                  <TimeDisplay time={driver.bestTime} isOverall={driver.isOverallBest} isPersonal={driver.isPersonalBest} isDisallowed={driver.isBestDisallowed} isTotal={true} />
                </td>
              </tr>
              
              {/* Expandable Lap History */}
              {expandedCar === driver.carNumber && (
                <tr className="bg-gray-100 dark:bg-black/20 border-b border-gray-200 dark:border-gray-800 shadow-inner">
                  <td colSpan="8" className="p-0">
                    <div className="px-2 sm:px-8 py-3 sm:py-5 overflow-x-auto">
                      {driver.idealLapTime && (
                        <div className="mb-4 sm:mb-6">
                          <h4 className="text-xs sm:text-sm font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2 sm:mb-3">Ideal Lap</h4>
                          <table className="w-full text-xs sm:text-base text-left">
                            <thead>
                              <tr className="text-gray-400 dark:text-gray-500 border-b border-gray-200 dark:border-gray-700/50 uppercase tracking-wider text-[10px] sm:text-xs font-bold">
                                <th className="py-1.5 sm:py-2 px-2 sm:px-4 w-10 sm:w-16 text-center"></th>
                                <th className="py-1.5 sm:py-2 px-2 sm:px-6 text-right w-24 sm:w-32">Time</th>
                                <th className="py-1.5 sm:py-2 px-2 sm:px-6 text-right w-20 sm:w-32">S1</th>
                                <th className="py-1.5 sm:py-2 px-2 sm:px-6 text-right w-20 sm:w-32">S2</th>
                                <th className="py-1.5 sm:py-2 px-2 sm:px-6 text-right w-20 sm:w-32">S3</th>
                                <th className="py-1.5 sm:py-2 px-2 sm:px-4 w-12 sm:w-32"></th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td className="py-2 sm:py-3 px-2 sm:px-4 text-center"></td>
                                <td className="py-2 sm:py-3 px-2 sm:px-6 text-right font-mono font-bold text-sm sm:text-lg text-gray-900 dark:text-white">
                                  {formatTime(driver.idealLapTime)}
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-6 text-right font-mono font-semibold text-gray-700 dark:text-gray-300">
                                  {driver.bestS1 ? driver.bestS1.toFixed(3) : '-'}
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-6 text-right font-mono font-semibold text-gray-700 dark:text-gray-300">
                                  {driver.bestS2 ? driver.bestS2.toFixed(3) : '-'}
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-6 text-right font-mono font-semibold text-gray-700 dark:text-gray-300">
                                  {driver.bestS3 ? driver.bestS3.toFixed(3) : '-'}
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-4"></td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between mb-2 sm:mb-4 mt-4 sm:mt-8">
                        <h4 className="text-xs sm:text-sm font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">Lap History</h4>
                      </div>
                      <table className="w-full text-xs sm:text-base text-left">
                        <thead>
                          <tr className="text-gray-400 dark:text-gray-500 border-b border-gray-200 dark:border-gray-700/50 uppercase tracking-wider text-[10px] sm:text-xs font-bold">
                            <th className="py-1.5 sm:py-2 px-2 sm:px-4 w-10 sm:w-16 text-center">Lap</th>
                            <th className="py-1.5 sm:py-2 px-2 sm:px-6 text-right w-24 sm:w-32">Time</th>
                            <th className="py-1.5 sm:py-2 px-2 sm:px-6 text-right w-20 sm:w-32">S1</th>
                            <th className="py-1.5 sm:py-2 px-2 sm:px-6 text-right w-20 sm:w-32">S2</th>
                            <th className="py-1.5 sm:py-2 px-2 sm:px-6 text-right w-20 sm:w-32">S3</th>
                            <th className="py-1.5 sm:py-2 px-2 sm:px-4 w-12 sm:w-32">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {driver.allLaps.map(lap => {
                            const l_s1 = lap.sectors?.find(s => s.sectorNumber === 1);
                            const l_s2 = lap.sectors?.find(s => s.sectorNumber === 2);
                            const l_s3 = lap.sectors?.find(s => s.sectorNumber === 3);

                            return (
                              <tr key={lap.lapNumber} className="border-b border-gray-100 dark:border-gray-800/30 hover:bg-white dark:hover:bg-gray-800/50 transition-colors">
                                <td className="py-2 sm:py-3 px-2 sm:px-4 font-mono font-semibold text-center text-gray-500 dark:text-gray-400">{lap.lapNumber}</td>
                                <td className="py-2 sm:py-3 px-2 sm:px-6 text-right font-bold text-sm sm:text-lg">
                                  <TimeDisplay time={lap.time} isOverall={lap.isBestOverall} isPersonal={lap.isBestPersonal} isDisallowed={lap.isDisallowed} isTotal={true} />
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-6 text-right font-semibold text-xs sm:text-base">
                                  <TimeDisplay time={l_s1?.time} isOverall={l_s1?.isBestOverall} isPersonal={l_s1?.isBestPersonal} isDisallowed={l_s1?.isDisallowed} />
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-6 text-right font-semibold text-xs sm:text-base">
                                  <TimeDisplay time={l_s2?.time} isOverall={l_s2?.isBestOverall} isPersonal={l_s2?.isBestPersonal} isDisallowed={l_s2?.isDisallowed} />
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-6 text-right font-semibold text-xs sm:text-base">
                                  <TimeDisplay time={l_s3?.time} isOverall={l_s3?.isBestOverall} isPersonal={l_s3?.isBestPersonal} isDisallowed={l_s3?.isDisallowed} />
                                </td>
                                <td className="py-2 sm:py-3 px-2 sm:px-4 space-x-1 sm:space-x-2 flex items-center">
                                  {lap.isInLap && <span className="px-1 sm:px-2 py-0.5 rounded text-[8px] sm:text-[10px] font-black bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 uppercase border border-red-200 dark:border-red-800">In Pit</span>}
                                  {lap.isOutLap && <span className="px-1 sm:px-2 py-0.5 rounded text-[8px] sm:text-[10px] font-black bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 uppercase border border-blue-200 dark:border-blue-800">Out</span>}
                                  {lap.isDisallowed && <span className="px-1 sm:px-2 py-0.5 rounded text-[8px] sm:text-[10px] font-black bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 uppercase border border-gray-300 dark:border-gray-600">Invalid</span>}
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
