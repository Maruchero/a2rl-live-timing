import requests
import time
import json
import os

BASE_URL = "https://ptqtimingapi-a2rl-dev.paceteq.net"
AUTH = ("a2rl_02", "2fJvdtv8PhIB23jbpqgJOHdIWx6e8LkK")
HEADERS = {"Accept": "application/json"}
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), "..", "public", "latest_session.json")

def find_latest_session():
    print(f"Scanning for latest session ID...")
    highest_valid_sid = 2348 # Hard fallback to yesterday's known session
    latest_timestamp = ""

    # Scan reasonably from 2340 to 2405
    for sid in range(2340, 2405):
        url = f"{BASE_URL}/live/participants/{sid}"
        try:
            r = requests.get(url, auth=AUTH, headers=HEADERS, timeout=5)
            if r.status_code == 200:
                data = r.json().get("data", [])
                if len(data) > 0:
                    highest_valid_sid = sid
                    
                    laps_r = requests.get(f"{BASE_URL}/live/laps/{sid}", auth=AUTH, headers=HEADERS, timeout=5)
                    if laps_r.status_code == 200:
                        laps = laps_r.json().get("data", [])
                        if laps:
                            timestamp = laps[0].get("timestamp", "")
                            if timestamp > latest_timestamp:
                                latest_timestamp = timestamp
                                highest_valid_sid = sid
                                
            elif r.status_code == 429:
                time.sleep(5)
                continue
        except Exception as e:
            pass
        
        time.sleep(0.5)

    return highest_valid_sid

def main():
    while True:
        sid = find_latest_session()
        print(f"Latest active session found: {sid}")
        
        # Write to public folder so Vite can serve it natively to the React app
        os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
        with open(OUTPUT_FILE, "w") as f:
            json.dump({"sid": sid}, f)
            
        print("Written to public/latest_session.json. Sleeping for 2 hours...")
        time.sleep(7200) # 2 hours (7200 seconds)

if __name__ == "__main__":
    # Create the file immediately on startup so frontend doesn't crash on boot
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    if not os.path.exists(OUTPUT_FILE):
        with open(OUTPUT_FILE, "w") as f:
            json.dump({"sid": 2348}, f)
            
    main()
