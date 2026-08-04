# Development Plan: A2RL Live Timing Web App

This plan outlines the steps to build the A2RL Live Timing web application using Docker, React, Vite, and Tailwind CSS, featuring a toggleable dark/light theme.

## 1. Environment & Container Setup
- **Objective**: Create a zero-setup, standalone containerized development environment that also supports VS Code Dev Containers.
- **Tasks**:
  - Create a `Dockerfile` based on an official Node.js image.
  - Create a `docker-compose.yml` to define the service, mount the local volume, and expose the development port (e.g., `5173`).
  - Create `.devcontainer/devcontainer.json` referencing the `docker-compose.yml` so VS Code users can attach to it seamlessly, while others can simply run `docker-compose up`.

## 2. Project Scaffolding
- **Objective**: Initialize the Vite + React application.
- **Tasks**:
  - Run `create-vite` using the React template.
  - Set up the file structure (e.g., `src/components`, `src/hooks`).
  - Ensure `vite.config.js` is configured to listen on `0.0.0.0` so it's accessible outside the Docker container.

## 3. Tailwind CSS & Theme Setup
- **Objective**: Implement Tailwind CSS and configure the theme switcher.
- **Tasks**:
  - Install Tailwind CSS, PostCSS, and Autoprefixer.
  - Initialize `tailwind.config.js` and set `darkMode: 'class'` to allow manual toggling.
  - Update `index.css` with the Tailwind directives.
  - Create a `ThemeToggle` component that toggles a `dark` class on the `<html>` or `<body>` element.

## 4. API Proxy Configuration
- **Objective**: Securely communicate with the live timing API without exposing Basic Auth credentials to the frontend.
- **Tasks**:
  - Configure the Vite proxy in `vite.config.js` to intercept requests to `/api` and forward them to `https://ptqtimingapi-a2rl-dev.paceteq.net`.
  - Inject the required `Authorization: Basic ...` header during the proxy step.

## 5. Application Features & Components
- **Objective**: Build the live timing interface.
- **Tasks**:
  - **App Shell**: Top navigation bar with the Theme Toggle and current Session ID.
  - **Live Leaderboard**: A dynamic table/grid component showing driver standings and lap times.
  - **Data Polling**: Create a custom React hook (e.g., `useLiveTiming`) that polls the endpoints (`/live/participants`, `/live/laps`) every few seconds.
  - **Micro-animations**: Add Tailwind transitions (e.g., `transition-all duration-300`) to rows and numbers for a premium feel when data updates.

## 6. Testing & Polish
- **Objective**: Ensure the application is responsive and looks premium in both light and dark modes.
- **Tasks**:
  - Test the Docker standalone launch (`docker-compose up`).
  - Verify API proxying and real-time updates.
  - Refine color palettes and typography for maximum visual impact.
