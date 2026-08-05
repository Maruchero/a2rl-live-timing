import requests

BASE_URL = "https://ptqtimingapi-a2rl-dev.paceteq.net"
AUTH = ("a2rl_02", "2fJvdtv8PhIB23jbpqgJOHdIWx6e8LkK")

endpoints = [
    "/",
    "/openapi.json",
    "/swagger.json",
    "/swagger-ui.html",
    "/swagger-ui/index.html",
    "/docs",
    "/api-docs",
    "/redoc",
    "/live",
    "/live/",
    "/api",
    "/v1/sessions",
    "/live/session-info"
]

print("Scanning for documentation or root endpoints...")
for ep in endpoints:
    try:
        # Some might not need auth, some might. Try with auth just in case.
        r = requests.get(BASE_URL + ep, auth=AUTH, timeout=5)
        if r.status_code in [200, 201]:
            print(f"\n[+] FOUND: {ep}")
            data_preview = r.text[:300].replace('\n', '')
            print(f"    Data Preview: {data_preview}...")
        else:
            print(f"[-] {ep} -> {r.status_code}")
    except Exception as e:
        print(f"[-] {ep} -> Error: {e}")
