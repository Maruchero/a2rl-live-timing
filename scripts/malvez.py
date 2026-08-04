#!/usr/bin/env python3

import json
import time
from pathlib import Path

import requests
from requests.auth import HTTPBasicAuth

BASE_URL = "https://ptqtimingapi-a2rl-dev.paceteq.net"

USERNAME = "a2rl_02"
PASSWORD = "2fJvdtv8PhIB23jbpqgJOHdIWx6e8LkK"

AUTH = HTTPBasicAuth(USERNAME, PASSWORD)

HEADERS = {
    "Accept": "application/json",
}

OUTPUT_DIR = Path("timing_data")
OUTPUT_DIR.mkdir(exist_ok=True)

ENDPOINTS = {
    "participants": "/live/participants/{sid}",
    "laps": "/live/laps/{sid}",
    "gaps": "/live/gaps/{sid}",
    "grid": "/live/grid/{sid}",
}


def get_session_id():
    r = requests.get(
        f"{BASE_URL}/live/session-info",
        auth=AUTH,
        headers=HEADERS,
        timeout=5,
    )
    r.raise_for_status()
    return r.json()["sid"]


def poll_endpoint(name, sid):
    url = BASE_URL + ENDPOINTS[name].format(sid=sid)

    r = requests.get(
        url,
        auth=AUTH,
        headers=HEADERS,
        timeout=5,
    )
    r.raise_for_status()

    data = r.json()

    with open(OUTPUT_DIR / f"{name}.json", "w") as f:
        json.dump(data, f, indent=2)

    return data


def main():
    print("Starting timing client...")

    sid = None

    while True:
        loop_start = time.time()

        try:
            new_sid = get_session_id()

            if sid != new_sid:
                sid = new_sid
                print(f"\nSession changed -> {sid}")

            for endpoint in ENDPOINTS:
                try:
                    data = poll_endpoint(endpoint, sid)
                    n = len(data.get("data", []))
                    print(f"{endpoint:12s}: OK ({n} records)")
                except Exception as e:
                    print(f"{endpoint:12s}: ERROR: {e}")

        except Exception as e:
            print("Failed to obtain session id:", e)

        elapsed = time.time() - loop_start
        time.sleep(max(0, 1.1 - elapsed))


if __name__ == "__main__":
    main()
