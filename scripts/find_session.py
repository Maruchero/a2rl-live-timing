import requests
import time

BASE_URL = "https://ptqtimingapi-a2rl-dev.paceteq.net"
AUTH = ("a2rl_02", "2fJvdtv8PhIB23jbpqgJOHdIWx6e8LkK")
HEADERS = {"Accept": "application/json"}

print("Searching for recent session IDs...")

# We'll search around the known 2342 session up to some higher bounds.
# A 10-day gap might mean session IDs grew by 10-50 depending on activity.
for sid in range(2340, 2400):
    url = f"{BASE_URL}/live/participants/{sid}"
    try:
        r = requests.get(url, auth=AUTH, headers=HEADERS, timeout=5)
        if r.status_code == 200:
            data = r.json().get("data", [])
            if len(data) > 0:
                print(f"\n[+] Found active session ID: {sid} ({len(data)} participants)")
                
                # Check laps to inspect the date
                laps_url = f"{BASE_URL}/live/laps/{sid}"
                laps_r = requests.get(laps_url, auth=AUTH, headers=HEADERS, timeout=5)
                if laps_r.status_code == 200:
                    laps_data = laps_r.json().get("data", [])
                    if len(laps_data) > 0:
                        timestamp = laps_data[0].get('timestamp', 'Unknown')
                        print(f"    -> Date/Time of first lap: {timestamp}")
                        
                        if "2026-08-05" in timestamp:
                            print("    -> *** THIS IS TODAY'S SESSION! ***")
                    else:
                        print("    -> No laps data yet.")
        elif r.status_code == 429:
            print("[-] Rate limited, sleeping 5 seconds...")
            time.sleep(5)
            continue
    except Exception as e:
        print(f"Error on {sid}: {e}")
    
    # 0.5s delay to avoid 429 rate limit
    time.sleep(0.5)

print("\nSearch complete.")
