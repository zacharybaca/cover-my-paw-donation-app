# CoverMyPaw

<p align="center">
  <img src="client/public/cover_my_paw_logo_enhanced.png" alt="CoverMyPaw logo" width="360" />
</p>

> A full-stack application scaffold for helping pet owners fund veterinary care.

## Project status

This repository is an early-stage scaffold, not a feature-complete donation
platform. The client and server foundations are in place, but most screens,
routes, data models, payment flows, and related services are still TODO
placeholders. At present, the implemented API endpoint is `GET /api/health`.
Do not treat campaign creation, donations, authentication, verification, or
Stripe Connect as available features yet.

## Project structure

```text
.
├── client/                 # React 19 app, Vite, shared styles and UI scaffolds
│   └── src/
│       ├── components/     # Planned pages, layouts, and reusable components
│       ├── contexts/       # Auth and fetch-data providers
│       ├── services/       # API client and planned Stripe loader
│       └── App.jsx         # Client route tree
├── server/                 # Express API and MongoDB connection setup
│   └── src/
│       ├── config/         # Database and planned Cloudinary configuration
│       ├── middleware/     # Error handling and planned auth/upload middleware
│       └── routes/         # Health route and planned feature routes
├── package.json            # npm workspaces and root scripts
├── render.yaml             # Render single-service deployment configuration
└── README.md
```

## Technology

- **Client:** React 19, React Router 7, Vite, and plain CSS
- **Server:** Node.js, Express 4, and Mongoose
- **Planned integrations:** Stripe, Cloudinary, and SMTP email
- **Package management:** npm workspaces

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- MongoDB is optional for the current health endpoint; configure it when
  developing database-backed features

## Local setup

Install dependencies from the repository root:

```bash
npm install
```

Create local environment files from the examples:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Set values in `server/.env` as needed. `MONGO_URI` can be left unset for the
current health-only API; without it, the server logs a warning and skips the
database connection. Keep credentials and other secrets out of version control.

## Available commands

Run the client and API development servers together:

```bash
npm run dev
```

The client uses `http://localhost:5173` and proxies `/api` requests to the API
at `http://localhost:5000`.

Other root commands:

| Command | Purpose |
| --- | --- |
| `npm run dev:client` | Start the Vite development server |
| `npm run dev:server` | Start the API with Nodemon |
| `npm run build` | Build the client |
| `npm test` | Run the client test suite |
| `npm start` | Start the API in production mode |

The API health check is available at `http://localhost:5000/api/health`.

## Configuration

### Client (`client/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base path; defaults to `/api` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key for future client payment integration |

### Server (`server/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port; defaults to `5000` |
| `NODE_ENV` | Runtime environment |
| `MONGO_URI` | MongoDB connection string; optional for the current health endpoint |
| `CLIENT_URL` | Allowed client origin; defaults to `http://localhost:5173` |
| `JWT_SECRET` | Planned authentication signing secret |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Planned upload storage credentials |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PLATFORM_FEE_PERCENT` | Planned Stripe server configuration |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `SUPPORT_EMAIL` | Planned transactional email configuration |

The complete variable list and example values are in `client/.env.example` and
`server/.env.example`.

## Deployment

`render.yaml` describes a single Render web service. It installs dependencies,
builds the client, and starts the server; in production, Express serves the
client build. Configure `MONGO_URI` and `CLIENT_URL` in the Render environment.
The deployment configuration does not make the unfinished product features
available.

## License

No license is currently specified in this repository.
