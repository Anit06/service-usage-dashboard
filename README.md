# ID8NXT Service Usage Dashboard

A service monitoring dashboard for exploring request volume, error rate, p95 latency, and cost records. The Express API reads a local JSON dataset and returns cleaned records and summary metrics. The React frontend fetches that API through the Vite development proxy during local development and a configured API URL in production.

## Features

- Dashboard cards for total requests, error rate, and average p95 latency.
- Filter usage records by service; summary metrics update with the selected service.
- Usage table showing date, service, region, requests, errors, p95 latency, and cost.
- Loading, empty, and error states.
- Missing p95 values display as `—` and are excluded from average latency.
- Invalid negative costs retain their original values, are flagged in the table, and are excluded from valid cost totals.
- Responsive layout for desktop and mobile.

## Technology stack

- Backend: Node.js and Express
- Frontend: React and Vite
- API client: Axios
- Data source: local JSON file
- Development process runner: concurrently
- Tests: Node.js built-in test runner

## Project structure

```text
.
├── .gitignore
├── backend/
│   ├── data/
│   │   └── service-usage.json
│   ├── src/
│   │   ├── routes/usage.js
│   │   ├── services/usageService.js
│   │   ├── services/usageService.test.js
│   │   └── app.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/usageApi.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vercel.json
│   └── vite.config.js
├── package.json
├── package-lock.json
├── render.yaml
├── service-usage.json
└── README.md
```

The root `service-usage.json` is the supplied source dataset. The backend reads its app-local copy at `backend/data/service-usage.json`.

## Installation

Install the root process runner and the dependencies for both applications:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

Node.js and npm must be installed. The backend listens on port `3000`; Vite serves the frontend on port `5173` and proxies `/api` requests to the backend.

## Run the complete application

From the project root, start the backend and frontend together:

```bash
npm run dev
```

Open the Vite URL printed in the terminal, usually <http://localhost:5173>. Stop both development servers with `Ctrl+C`.

## API endpoints

### `GET /api/usage`

Returns cleaned usage records and summary metrics.

Optional query parameters:

- `service` — case-insensitive service name, for example `search`.
- `startDate` — inclusive start date in `YYYY-MM-DD` format.
- `endDate` — inclusive end date in `YYYY-MM-DD` format.

Example:

```text
GET http://localhost:3000/api/usage?service=search&startDate=2026-10-01&endDate=2026-10-15
```

The response contains `filters`, a `summary` object, and a `records` array. Summary fields include record count, total requests, total errors, error rate, average p95 latency, valid cost total, and invalid cost record count. Invalid date formats and reversed date ranges return HTTP 400.

## Data-cleaning decisions

- Remove records that are exact duplicates, comparing field values independently of JSON property order.
- Trim and lowercase service names before grouping and filtering.
- Retain records with different values, even when service, date, and region match.
- Exclude null p95 values from the arithmetic average; return `null` when no valid latency values remain.
- Preserve negative `cost_usd` source values, mark those records with `cost_valid: false`, and exclude them from `validCostUsd`.
- Sum requests and errors across the selected records. Error rate is `totalErrors / totalRequests` (a fraction; the frontend displays it as a percentage).

## Tests and production build

Run the backend data-cleaning and summary tests:

```bash
npm test
```

Build the frontend for production:

```bash
npm run build
```

## Public deployment (Render and Vercel)

The API and frontend deploy as separate services. The repository includes a Render Blueprint at `render.yaml` and Vercel build settings at `frontend/vercel.json`. No deployment has been performed by this project setup.

### Deploy the backend to Render

1. Create a Render Web Service from this repository, or use the Render Blueprint from `render.yaml`.
2. Set the service root directory to `backend` if creating it manually.
3. Use `npm ci` as the build command and `npm start` as the start command. The Blueprint configures these commands and uses `/api/usage` as the health check.
4. Configure `FRONTEND_ORIGIN` with the exact deployed Vercel origin, such as `https://your-dashboard.vercel.app`. For a custom domain, use its origin instead. Multiple exact origins can be comma-separated.
5. Render supplies `PORT`. `NODE_ENV=production` is configured by the Blueprint.

The JSON dataset is stored at `backend/data/service-usage.json`, inside the Render service root, and is included in its deployment. The API resolves the data path relative to its source file.

### Deploy the frontend to Vercel

1. Import the same repository as a Vercel project and set the project Root Directory to `frontend`.
2. Use the Vite framework preset, build command `npm run build`, and output directory `dist` (also configured in `frontend/vercel.json`).
3. Add the environment variable `VITE_API_BASE_URL` for the Production environment. Set it to the Render service URL with `/api` appended, for example `https://your-api.onrender.com/api`.
4. Deploy the frontend. If you change the variable, redeploy so Vite can include it in the production build.
5. Set or update Render's `FRONTEND_ORIGIN` to the exact Vercel production origin. The origin must not include a path or trailing slash.

The production Axios client requests `${VITE_API_BASE_URL}/usage`. If `VITE_API_BASE_URL` is unset, it uses `/api`, preserving the local Vite proxy to `http://localhost:3000`.

### Deployment environment variables

| Variable | Service | Value |
| --- | --- | --- |
| `NODE_ENV` | Render backend | `production` (set by `render.yaml`) |
| `PORT` | Render backend | Supplied automatically by Render; do not hard-code it |
| `FRONTEND_ORIGIN` | Render backend | Exact Vercel origin, e.g. `https://your-dashboard.vercel.app`; comma-separated exact origins are supported |
| `VITE_API_BASE_URL` | Vercel frontend | Render API URL including `/api`, e.g. `https://your-api.onrender.com/api` |

`VITE_API_BASE_URL` is public frontend configuration, not a secret. In production, the backend only sends CORS headers to origins explicitly listed in `FRONTEND_ORIGIN`; it has no permissive production default. In local development, loopback HTTP origins on `localhost` or `127.0.0.1` are permitted so Vite can use its default port or an alternate port if 5173 is occupied.
