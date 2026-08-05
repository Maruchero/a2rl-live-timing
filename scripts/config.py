import os

env_file = os.path.join(os.path.dirname(__file__), "..", ".env")
if os.path.exists(env_file):
    with open(env_file) as f:
        for line in f:
            if '=' in line and not line.startswith('#'):
                k, v = line.strip().split('=', 1)
                os.environ[k] = v

token = os.environ.get("API_AUTH_TOKEN", ":")
username, password = token.split(":", 1)

BASE_URL = "https://ptqtimingapi-a2rl-dev.paceteq.net"
AUTH = (username, password)
USERNAME = username
PASSWORD = password
