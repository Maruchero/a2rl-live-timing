# A2RL Live Timing Web App

This project is a Live Timing web application for A2RL, built using React, Vite, and Tailwind CSS. It is configured to run fully containerized to ensure zero setup and seamless development across different environments.

## Running the Application

You can run this project in two ways: as a standalone Docker container or seamlessly inside VS Code using Dev Containers.

### Option 1: Standalone (Zero Setup)
If you prefer not to use VS Code or just want to quickly spin up the environment from your terminal:

1. Ensure you have [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/) installed.
2. Run the following command in the root directory of this project:
   ```bash
   docker-compose up
   ```
3. The container will build and start. (Note: On the very first run, before the project is scaffolded, the container will stay alive and wait for you to run `npx create-vite`). Once scaffolded, it will automatically install dependencies and start the Vite development server.
4. Access the web app at `http://localhost:5173`.

### Option 2: VS Code Dev Containers
If you use VS Code and want a fully integrated development experience:

1. Ensure you have the **Dev Containers** extension installed in VS Code.
2. Open this project folder in VS Code.
3. A popup should appear in the bottom right asking you to **"Reopen in Container"**. Click it.
   - *Alternatively, open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and select **"Dev Containers: Reopen in Container"**.*
4. VS Code will build the Docker image, attach to it, and install recommended extensions (ESLint, Prettier, Tailwind CSS).
5. Open an integrated terminal in VS Code to run your development commands.

## Architecture & API
- The frontend proxy securely forwards requests to the live API to bypass CORS and avoid exposing authentication credentials.
- Please refer to `API_DOCUMENTATION.md` for details on the endpoints being used.
- See `plan.md` for the full roadmap of this project's implementation.
