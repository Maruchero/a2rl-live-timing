import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = "https://ptqtimingapi-a2rl-dev.paceteq.net";
const AUTH = "Basic " + Buffer.from("a2rl_02:2fJvdtv8PhIB23jbpqgJOHdIWx6e8LkK").toString("base64");
const HEADERS = { "Accept": "application/json", "Authorization": AUTH };
const OUTPUT_FILE = path.join(__dirname, "..", "public", "latest_session.json");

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

async function findLatestSession() {
  console.log("[Scanner] Scanning for latest session ID...");
  let highestValidSid = 2348;
  let latestTimestamp = "";

  for (let sid = 2340; sid <= 2405; sid++) {
    const partData = await fetchWithRetry(`${BASE_URL}/live/participants/${sid}`);
    if (partData && partData.data && partData.data.length > 0) {
      highestValidSid = sid;
      const lapsData = await fetchWithRetry(`${BASE_URL}/live/laps/${sid}`);
      if (lapsData && lapsData.data && lapsData.data.length > 0) {
        const ts = lapsData.data[0].timestamp || "";
        if (ts > latestTimestamp) {
          latestTimestamp = ts;
          highestValidSid = sid;
        }
      }
    }
    await sleep(500); // Prevent rate limits
  }
  return highestValidSid;
}

async function main() {
  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  if (!fs.existsSync(OUTPUT_FILE)) {
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify({ sid: 2348 }));
  }

  while (true) {
    const sid = await findLatestSession();
    console.log(`[Scanner] Latest active session found: ${sid}`);
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify({ sid }));
    console.log("[Scanner] Written to public/latest_session.json. Sleeping for 2 hours...");
    await sleep(7200 * 1000); // 2 hours
  }
}

main();
