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

- [Setup](#setup)
- [Available Scripts](#available-scripts)
- [Libraries Used](#libraries-used)
- [Project Structure](#project-structure)

## Setup

> [!IMPORTANT]
> This project requires **Node.js 24.x** and the npm version bundled with that release line.

### 1. Clone the repository

```bash
git clone https://github.com/Mxmmsv/live-quiz-game mxmmsv-live-quiz-game
```

### 2. Enter the project directory

```bash
cd mxmmsv-live-quiz-game
```

### 3. Switch to the `develop` branch

```bash
git switch develop
```

### 4. Install dependencies

```bash
npm install
```

### 5. Create a local `.env` file from the example

```bash
cp server/.env.example server/.env
```

### 6. Run the application

For local development:

```bash
npm run dev
```

For the built version:

> [!NOTE]
> The root `start` script runs the built backend and the built frontend preview, so build artifacts must exist first.

```bash
npm run build
npm run start
```

## Available Scripts

All scripts are defined in the root [`package.json`](./package.json), [`server/package.json`](./server/package.json), and [`client/package.json`](./client/package.json).

### Root package scripts

| Command                | Purpose                                                                 |
| ---------------------- | ----------------------------------------------------------------------- |
| `npm run dev`          | Runs the backend in watch mode and the frontend in Vite dev mode        |
| `npm start`            | Runs the compiled backend together with the built frontend preview      |
| `npm run start:server` | Runs the built backend only                                             |
| `npm run start:client` | Delegates to the client workspace `start` script through the root alias |
| `npm run build`        | Builds both the backend and frontend workspaces                         |
| `npm run lint`         | Runs backend lint checks from the root workspace                        |
| `npm run lint:fix`     | Applies safe ESLint fixes for the backend workspace                     |
| `npm run format`       | Formats backend files with Prettier                                     |
| `npm run format:check` | Verifies backend formatting without rewriting files                     |
| `npm run lint:staged`  | Runs `lint-staged` for staged files                                     |
| `npm run prepare`      | Installs Husky Git hooks                                                |

### Client package scripts

| Command                              | Purpose                              |
| ------------------------------------ | ------------------------------------ |
| `npm run dev --workspace=client`     | Starts the frontend in Vite dev mode |
| `npm run build --workspace=client`   | Builds the frontend                  |
| `npm run preview --workspace=client` | Serves the built frontend preview    |

### Server package scripts

| Command                                   | Purpose                                             |
| ----------------------------------------- | --------------------------------------------------- |
| `npm run dev --workspace=server`          | Starts the backend in watch mode with `tsx`         |
| `npm run start --workspace=server`        | Runs the built backend from `server/dist/index.js`  |
| `npm run build --workspace=server`        | Compiles the backend and rewrites TS path aliases   |
| `npm run type-check --workspace=server`   | Runs `tsc --noEmit` for the backend                 |
| `npm run lint --workspace=server`         | Runs ESLint for backend source and config files     |
| `npm run lint:fix --workspace=server`     | Applies safe ESLint fixes for the backend           |
| `npm run format --workspace=server`       | Formats backend files with Prettier                 |
| `npm run format:check --workspace=server` | Verifies backend formatting without rewriting files |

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
