import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { loadEnv } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const env = loadEnv('', path.join(__dirname, '..'), '');

const BASE_URL = env.API_BASE_URL || "";
const AUTH = "Basic " + Buffer.from(env.API_AUTH_TOKEN || "").toString("base64");
const HEADERS = { "Accept": "application/json", "Authorization": AUTH };
const OUTPUT_FILE = path.join(__dirname, "..", "public", "sessions.json");

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchWithRetry(url) {
  try {
    const res = await fetch(url, { headers: HEADERS });
    if (res.status === 200) {
      return await res.json();
    } else if (res.status === 429) {
      await sleep(5000);
      return null;
    }
  } catch (err) {}
  return null;
}

async function findAllSessions() {
  console.log("[Scanner] Scanning for all valid sessions...");
  let validSessions = [];

  for (let sid = 2340; sid <= 2450; sid++) {
    const lapsData = await fetchWithRetry(`${BASE_URL}/live/laps/${sid}`);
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
        console.log(`[Scanner] Found session ${sid} (Start: ${new Date(minTs).toISOString()})`);
      }
    }
    await sleep(200);
  }
  return validSessions;
}

async function runScan() {
  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  const sessions = await findAllSessions();
  console.log(`[Scanner] Total active sessions found: ${sessions.length}`);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(sessions, null, 2));
  console.log("[Scanner] Written to public/sessions.json.");
}

async function main() {
  while (true) {
    await runScan();
    
    const now = new Date();
    let nextRun = new Date(now);
    
    if (now.getMinutes() < 5) {
      nextRun.setMinutes(5, 0, 0);
    } else if (now.getMinutes() < 35) {
      nextRun.setMinutes(35, 0, 0);
    } else {
      nextRun.setHours(now.getHours() + 1, 5, 0, 0);
    }
    
    const delay = nextRun.getTime() - Date.now();
    console.log(`[Scanner] Sleeping until ${nextRun.toLocaleTimeString()}...`);
    await sleep(delay);
  }
}

main();
