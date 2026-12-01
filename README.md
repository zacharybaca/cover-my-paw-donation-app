# MERN Starter Template

A stripped-down, production-ready MERN stack template built to skip boilerplate cleanup and get straight into feature work.

## Stack
- **Frontend:** React + Vite, Vanilla CSS & CSS Modules, Native `fetch` API client, React Router, Vitest
- **Backend:** Node.js (ESM), Express, Mongoose (MongoDB Atlas), Helmet, CORS, centralized error handling
- **Tooling:** Prettier, Node `--watch`, `concurrently`, Render blueprint (`render.yaml`)

## Quick Start

1. **Install dependencies** (root, server, and client workspaces):
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
   Add your `MONGO_URI` in `server/.env`.

3. **Run development servers** (Express on `:5000`, Vite on `:5173` with `/api` proxy):
   ```bash
   npm run dev
   ```

4. **Run tests:**
   ```bash
   npm test
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm install` | Installs dependencies for the root, `server/`, and `client/` workspaces |
| `npm run dev` | Runs Express API and Vite dev server concurrently |
| `npm run build` | Builds the React production bundle into `client/dist` |
| `npm start` | Starts Express in production mode (serves `client/dist` + `/api`) |
| `npm test` | Runs Vitest suite in `client/` |
| `npm run format` | Formats the entire repo with Prettier |

## Project Structure

```text
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/api.js      # Zero-dependency native fetch wrapper
│   │   ├── styles/              # CSS reset + design token variables
│   │   ├── tests/setup.js
│   │   ├── App.jsx
│   │   ├── App.module.css
│   │   └── main.jsx
│   └── vite.config.js           # Dev proxy + Vitest config
├── server/
│   └── src/
│       ├── config/db.js         # Mongoose connection
│       ├── controllers/
│       ├── middleware/          # AppError, errorHandler, notFound
│       ├── models/
│       ├── routes/index.js      # /api/health + feature route mounting
│       ├── utils/
│       ├── app.js
│       └── server.js
├── render.yaml                  # Single-service Render deployment
├── package-lock.json            # Reproducible workspace installs
└── package.json
```
