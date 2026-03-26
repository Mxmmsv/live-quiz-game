# Live Quiz Game

![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![WebSocket](https://img.shields.io/badge/Realtime-WebSocket-010101)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white)
![ESLint](https://img.shields.io/badge/Lint-ESLint-4B32C3?logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Format-Prettier-F7B93E?logo=prettier&logoColor=black)

A real-time quiz game built as a small monorepo with a React frontend and a WebSocket backend powered by `ws`.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Environment Configuration](#environment-configuration)
- [Available Scripts](#available-scripts)
- [Run Modes](#run-modes)
- [Usage](#usage)
- [Libraries Used](#libraries-used)
- [Project Structure](#project-structure)

## Overview

This repository provides:

- a ready-to-use React client for hosting and joining live quiz sessions
- a TypeScript WebSocket backend with in-memory game state
- full quiz flow support: registration, game creation, joining, game start, answers, results, and final scoreboard
- development and built run modes from the root workspace
- TypeScript path aliases via `@/`
- linting, formatting, and type-checking for the backend workspace

Key code entrypoints:

- [`server/src/index.ts`](./server/src/index.ts) starts the WebSocket server
- [`server/src/types.ts`](./server/src/types.ts) defines the main runtime and protocol types
- [`client/src/App.tsx`](./client/src/App.tsx) contains the main frontend flow
- [`package.json`](./package.json) defines the root script surface

## Prerequisites

> [!IMPORTANT]
> This project requires **Node.js 24.x** and the npm version bundled with that release line.

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/Mxmmsv/live-quiz-game mxmmsv-live-quiz-game
```

### 2. Enter the project directory

```bash
cd mxmmsv-live-quiz-game
```

### 3. Install dependencies

```bash
npm install
```

### 4. Create a local `.env` file from the example

Bash:

```bash
cp server/.env.example server/.env
```

## Environment Configuration

The committed example file is [`server/.env.example`](./server/.env.example), and the required runtime variable is:

```env
PORT=3000
```

> [!IMPORTANT]
> [`server/src/types/env.d.ts`](./server/src/types/env.d.ts) contains the TypeScript declaration for `process.env.PORT`.

## Available Scripts

All scripts are defined in the root [`package.json`](./package.json), [`server/package.json`](./server/package.json), and [`client/package.json`](./client/package.json).

### Start the app in development mode

Runs the backend in watch mode and the frontend in Vite dev mode.

```bash
npm run dev
```

### Start the built app

Runs the compiled backend together with the built frontend preview.

```bash
npm start
```

### Build the project

Builds both the backend and frontend workspaces.

```bash
npm run build
```

### Start only the built backend

Runs the compiled backend from `server/dist`.

```bash
npm run start:server
```

### Run the linter

Checks the backend workspace with ESLint.

```bash
npm run lint
```

### Run the linter with auto-fixes

Applies safe ESLint fixes where possible.

```bash
npm run lint:fix
```

### Format the backend workspace

Formats backend source and config files with Prettier.

```bash
npm run format
```

### Check formatting without rewriting files

Verifies whether the backend workspace already matches the Prettier style.

```bash
npm run format:check
```

### Run workspace-specific commands

Backend:

```bash
npm run dev --workspace=server
npm run start --workspace=server
npm run build --workspace=server
npm run type-check --workspace=server
```

Frontend:

```bash
npm run dev --workspace=client
npm run build --workspace=client
npm run preview --workspace=client
```

## Run Modes

The project exposes two primary startup flows:

```mermaid
flowchart LR
  DEV["npm run dev"] --> SERVERDEV["server: tsx watch src/index.ts"]
  DEV --> CLIENTDEV["client: vite dev"]
  PROD["npm start"] --> SERVERPROD["server: node dist/index.js"]
  PROD --> CLIENTPROD["client: vite preview"]
```

### Development mode

- backend URL: `ws://localhost:3000`
- frontend URL: `http://localhost:5173`
- hot reload for the client and watch mode for the server

### Built mode

- run `npm run build` first
- backend URL: `ws://localhost:3000`
- frontend URL: `http://localhost:4173`
- uses compiled backend output from `server/dist`

## Usage

> [!TIP]
> The examples below assume the application is already running locally.

### Start the full app for development

```bash
npm run dev
```

Then open:

```text
http://localhost:5173
```

### Start the built version

```bash
npm run build
npm start
```

Then open:

```text
http://localhost:4173
```

### Typical game flow

1. Open the app in two browser tabs
2. Register or log in from both tabs
3. Create a game in one tab
4. Join the room from another tab using the 6-character code
5. Start the game as the host
6. Submit answers as players
7. Review `question_result` updates and the final scoreboard

### Current runtime behavior

- game state is stored in memory
- scoring depends on answer correctness and response speed
- questions can finalize early when all active players have answered
- the next question is sent after a short delay following `question_result`
- disconnects update the player list and clean up answer state

## Libraries Used

### Runtime dependencies

- [`ws`](https://www.npmjs.com/package/ws): WebSocket server transport
- [`dotenv`](https://www.npmjs.com/package/dotenv): loads backend environment variables
- [`react`](https://www.npmjs.com/package/react): frontend UI library
- [`react-dom`](https://www.npmjs.com/package/react-dom): React DOM renderer

### Development and tooling dependencies

- [`typescript`](https://www.npmjs.com/package/typescript): TypeScript compiler and type system
- [`tsx`](https://www.npmjs.com/package/tsx): runs the backend entrypoint in development
- [`vite`](https://www.npmjs.com/package/vite): frontend dev server and build tool
- [`tsc-alias`](https://www.npmjs.com/package/tsc-alias): rewrites `@/` path aliases in compiled backend output
- [`concurrently`](https://www.npmjs.com/package/concurrently): runs root workspace scripts in parallel
- [`eslint`](https://www.npmjs.com/package/eslint): core linter
- [`@eslint/js`](https://www.npmjs.com/package/@eslint/js): base ESLint flat config rules
- [`typescript-eslint`](https://www.npmjs.com/package/typescript-eslint): TypeScript-aware linting support
- [`eslint-plugin-import-x`](https://www.npmjs.com/package/eslint-plugin-import-x): import validation rules
- [`eslint-plugin-simple-import-sort`](https://www.npmjs.com/package/eslint-plugin-simple-import-sort): import sorting rules
- [`eslint-config-prettier`](https://www.npmjs.com/package/eslint-config-prettier): disables formatting rules that conflict with Prettier
- [`prettier`](https://www.npmjs.com/package/prettier): code formatter
- [`globals`](https://www.npmjs.com/package/globals): shared global definitions for ESLint config
- [`husky`](https://www.npmjs.com/package/husky): Git hook runner
- [`lint-staged`](https://www.npmjs.com/package/lint-staged): staged-file linting and formatting

## Project Structure

```text
client/
|-- src/
|   |-- components/
|   |-- hooks/
|   |-- App.tsx
|   |-- index.css
|   |-- main.tsx
|   `-- types.ts
`-- package.json

server/
|-- src/
|   |-- game-runtime/
|   |   |-- advance-game.ts
|   |   |-- finalize-question.ts
|   |   `-- index.ts
|   |-- handlers/
|   |   |-- answer.ts
|   |   |-- create-game.ts
|   |   |-- dispatch.ts
|   |   |-- disconnect.ts
|   |   |-- join-game.ts
|   |   |-- reg.ts
|   |   |-- start-game.ts
|   |   |-- types.ts
|   |   `-- index.ts
|   |-- state/
|   |   |-- games.ts
|   |   |-- store.ts
|   |   |-- types.ts
|   |   |-- users.ts
|   |   `-- index.ts
|   |-- transport/
|   |   |-- messages.ts
|   |   `-- index.ts
|   |-- types/
|   |   `-- env.d.ts
|   |-- utils/
|   |   |-- socket.ts
|   |   `-- index.ts
|   |-- index.ts
|   `-- types.ts
|-- .env.example
|-- eslint.config.js
|-- package.json
`-- tsconfig.json
```

Quick map of responsibilities:

- [`server/src/index.ts`](./server/src/index.ts): WebSocket server startup and connection lifecycle
- [`server/src/handlers/dispatch.ts`](./server/src/handlers/dispatch.ts): message routing
- [`server/src/state/store.ts`](./server/src/state/store.ts): shared in-memory store
- [`server/src/game-runtime/finalize-question.ts`](./server/src/game-runtime/finalize-question.ts): score calculation and question result emission
- [`server/src/game-runtime/advance-game.ts`](./server/src/game-runtime/advance-game.ts): next-question flow and final scoreboard
- [`client/src/App.tsx`](./client/src/App.tsx): main client-side quiz flow
