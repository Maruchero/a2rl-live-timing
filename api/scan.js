import { get, put } from '@vercel/blob';

export default async function handler(req, res) {
  const BASE_URL = process.env.API_BASE_URL || "";
  const AUTH_TOKEN = process.env.API_AUTH_TOKEN || "";
  const AUTH = "Basic " + Buffer.from(AUTH_TOKEN).toString("base64");
  const HEADERS = { "Accept": "application/json", "Authorization": AUTH };

  // Use a global lock to ignore simultaneous requests from multiple clients
  if (global.isScanning) {
    console.log("[Scanner] Request ignored, scan already in progress");
    return res.status(200).json({ status: 'ignored', message: 'Scan already in progress' });
  }

  let startSid = parseInt(req.query.startSid || '2340', 10);
  
  // Enforce global 15-minute timeout or handle scan takeovers
  if (startSid === 2340) {
    let meta = null;
    try {
      const metaResult = await get('scan_metadata.json', { access: 'private' });
      if (metaResult) {
        meta = JSON.parse(await new Response(metaResult.stream).text());
      }
    } catch (e) {
      // File might not exist yet, proceed with scan
    }
    
    if (meta) {
      const age = Date.now() - meta.timestamp;
      
      if (meta.status === 'done' && age < 15 * 60 * 1000) {
        console.log("[Scanner] Global timeout active (last scan was recent). Scan skipped.");
        return res.status(200).json({ status: 'ignored', message: 'Scan performed recently' });
      }
      
      if (meta.status === 'partial') {
        if (age < 30000) {
          // It has been less than 30 seconds since the last chunk. Someone is actively scanning.
          console.log("[Scanner] Another client is actively scanning. Scan skipped.");
          return res.status(200).json({ status: 'ignored', message: 'Scan already in progress' });
        } else {
          // More than 30 seconds means the previous client dropped off! Take over.
          console.log(`[Scanner] Previous client abandoned scan. Taking over from ${meta.nextSid}.`);
          startSid = meta.nextSid;
        }
      }
    }
    
    // Write new metadata timestamp to lock out other clients
    try {
      await put('scan_metadata.json', JSON.stringify({ 
        timestamp: Date.now(),
        nextSid: startSid,
        status: 'partial'
      }), {
        access: 'private',
        allowOverwrite: true,
        addRandomSuffix: false
      });
    } catch (e) {
      console.error("Could not write scan_metadata.json", e);
    }
  }

  global.isScanning = true;
  console.log("[Scanner] Starting scan chunk from sid", startSid);
  
  const startTime = Date.now();
  const TIME_LIMIT = 8500; // Stop after 8.5 seconds to prevent hosting 10s timeout
  const endSid = 2450;
  
  let validSessions = [];
  
  let existingSessions = [];
  try {
    const result = await get('sessions.json', { access: 'private' });
    if (result) {
      const text = await new Response(result.stream).text();
      existingSessions = JSON.parse(text);
    }
  } catch (e) {
    console.error("Could not read existing sessions from Blob", e);
  }

  // To avoid redundant scanning, you might want to skip IDs you already found.
  const knownIds = new Set(existingSessions.map(s => s.sid));

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  let currentSid = startSid;
  let finished = false;

  for (let sid = startSid; sid <= endSid; sid++) {
    // If we've run for more than the time limit, break to avoid a timeout error
    if (Date.now() - startTime > TIME_LIMIT) {
      break;
    }
    
    currentSid = sid;

    // Optional optimization: skip if already known, unless we need to update it
    if (knownIds.has(sid)) {
      continue;
    }

    try {
      const fetchRes = await fetch(`${BASE_URL}/live/laps/${sid}`, { headers: HEADERS });
      if (fetchRes.status === 200) {
        const lapsData = await fetchRes.json();
        if (lapsData && lapsData.data && lapsData.data.length > 0) {
          let minTs = Infinity;
          let maxTs = 0;
          for (const lap of lapsData.data) {
            if (lap.timestamp) {
               const d = new Date(lap.timestamp).getTime();
               if (!isNaN(d)) {
                 if (d < minTs) minTs = d;
                 if (d > maxTs) maxTs = d;
               }
            }
          }
          if (minTs !== Infinity) {
            validSessions.push({
              sid,
              firstLap: new Date(minTs).toISOString(),
              lastLap: new Date(maxTs).toISOString()
            });
            console.log(`[Scanner] Found new valid session ${sid}`);
            knownIds.add(sid); // Add to known IDs
          }
        }
      } else if (fetchRes.status === 429) {
        // Hit rate limit. Stop here for this run.
        console.log(`[Scanner] Rate limited (429) at sid ${sid}`);
        break;
      }
    } catch (err) {}
    
    await sleep(200);
  }

  if (currentSid >= endSid) {
    finished = true;
  }

  // Merge validSessions with existingSessions and save
  if (validSessions.length > 0) {
    const allSessionsMap = new Map();
    existingSessions.forEach(s => allSessionsMap.set(s.sid, s));
    validSessions.forEach(s => allSessionsMap.set(s.sid, s));
    
    // Sort by session id or first lap timestamp as needed
    const mergedSessions = Array.from(allSessionsMap.values());
    try {
      await put('sessions.json', JSON.stringify(mergedSessions, null, 2), { 
        access: 'private', 
        addRandomSuffix: false,
        allowOverwrite: true
      });
    } catch (e) {
      console.error("Could not write sessions to Blob", e);
    }
  }

  global.isScanning = false;
  
  const scanStatus = finished ? 'done' : 'partial';
  const nextSid = finished ? null : currentSid + 1;
  console.log(`[Scanner] Finished chunk. Status: ${scanStatus}, Next SID: ${nextSid}, Found: ${validSessions.length}`);

  // Write updated metadata for the NEXT chunk
  try {
    await put('scan_metadata.json', JSON.stringify({ 
      timestamp: Date.now(),
      nextSid: nextSid,
      status: scanStatus
    }), {
      access: 'private',
      allowOverwrite: true,
      addRandomSuffix: false
    });
  } catch (e) {
    console.error("Could not write scan_metadata.json", e);
  }
  
  return res.status(200).json({
    status: scanStatus,
    nextSid: nextSid,
    foundInThisRun: validSessions.length
  });
}
