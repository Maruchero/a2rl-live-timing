import requests
from requests.auth import HTTPBasicAuth
import json
from pathlib import Path

BASE_URL = "https://ptqtimingapi-a2rl-dev.paceteq.net"
USERNAME = "a2rl_02"
PASSWORD = "2fJvdtv8PhIB23jbpqgJOHdIWx6e8LkK"
AUTH = HTTPBasicAuth(USERNAME, PASSWORD)
HEADERS = {"Accept": "application/json"}

def fetch(endpoint):
    url = BASE_URL + endpoint
    print(f"Fetching {endpoint}...")
    try:
        r = requests.get(url, auth=AUTH, headers=HEADERS, timeout=5)
        print(f"Status Code: {r.status_code}")
        if r.status_code == 200:
            return r.json()
        else:
            print(f"Error: {r.text}")
            return None
    except Exception as e:
        print(f"Exception: {e}")
        return None

def main():
    results = {}
    
    # Test session-info
    session_info = fetch("/live/session-info")
    results["session-info"] = session_info
    
    if session_info and "sid" in session_info:
        sid = session_info["sid"]
        
        # Test other endpoints
        endpoints = [
            f"/live/participants/{sid}",
            f"/live/laps/{sid}",
            f"/live/gaps/{sid}",
            f"/live/grid/{sid}"
        ]
        
        for ep in endpoints:
            data = fetch(ep)
            results[ep] = data
            
    # Save the results to keep track of tests
    out_file = "api_test_results.json"
    with open(out_file, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\nTest results saved to {out_file}")

if __name__ == "__main__":
    main()
