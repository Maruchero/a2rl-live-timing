# A2RL Live Timing Web App

This project is a premium Live Timing web application for A2RL, built using React, Vite, and Tailwind CSS v4. It features a modern, high-end broadcast aesthetic (similar to F1) and is configured to run fully containerized to ensure zero setup across different environments.

## Features

- **F1-Style Leaderboard**: Color-coded telemetry (Purple for Overall Best, Green for Personal Best, Yellow for Normal, Red for Invalid/Track Limits).
- **Expandable Lap History**: Click on any driver to accordion-expand their full historical lap-by-lap pacing, including sectors and pit flags.
- **Background Session Scanner**: A background Node daemon (`scripts/session_scanner.js`) continuously scans the API for the latest active Session ID to seamlessly route the frontend without hitting 429 Rate Limits.
- **Dark Mode**: Fully responsive Light and Dark themes with glassmorphism UI elements.

## Running the Application

You can run this project in two ways: as a standalone Docker container or seamlessly inside VS Code using Dev Containers.

### Option 1: Standalone (Zero Setup)
If you prefer not to use VS Code or just want to quickly spin up the environment from your terminal:

1. Ensure you have [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/) installed.
2. Run the following command in the root directory:
   ```bash
   docker-compose up
   ```
3. The container will automatically install dependencies, start the background Session Scanner, and launch the Vite development server.
4. Access the web app at `http://localhost:5173`.

### Option 2: VS Code Dev Containers
If you use VS Code and want a fully integrated development experience:

1. Ensure you have the **Dev Containers** extension installed in VS Code.
2. Open this project folder in VS Code.
3. A popup should appear in the bottom right asking you to **"Reopen in Container"**. Click it.
4. VS Code will build the Docker image, attach to it, and install recommended extensions (ESLint, Prettier, Tailwind CSS).
5. Open an integrated terminal and run `npm run dev`. This will launch both the background scanner and the Vite server.

## Architecture & API
- The frontend proxy securely forwards requests to the live API to bypass CORS and avoid exposing authentication credentials.
- Please refer to `docs/API_DOCUMENTATION.md` for details on the endpoints being used and our discovery scans.
- See `docs/plan.md` for the development roadmap.
