# CoverMyPaw

<p align="center">
  <img src="client/public/cover_my_paw_logo_enhanced.png" alt="CoverMyPaw logo" width="360" />
</p>

> **Because no pet should wait on a bill.**  
> A full-stack MERN crowdfunding application dedicated to helping pet owners cover emergency and essential veterinary medical bills through verified fundraising campaigns.

Place the supplied logo image at `client/public/cover_my_paw_logo_enhanced.png` for it to appear above.

---

## Table of Contents

- [Overview & Core Mission](#overview--core-mission)
- [System Architecture](#system-architecture)
- [Monorepo Directory Layout](#monorepo-directory-layout)
- [Tech Stack & Third-Party Libraries](#tech-stack--third-party-libraries)
- [Prerequisites](#prerequisites)
- [Installation & Local Setup](#installation--local-setup)
- [Configuration Reference](#configuration-reference)
- [Running the Application](#running-the-application)
- [Stripe Integration & Local Webhooks](#stripe-integration--local-webhooks)
- [Veterinary Invoice Verification Pipeline](#veterinary-invoice-verification-pipeline)
- [REST API Route Directory](#rest-api-route-directory)
- [Architectural & Security Best Practices](#architectural--security-best-practices)
- [Testing](#testing)
- [License](#license)

## Overview & Core Mission

CoverMyPaw addresses the urgent financial challenge pet owners face when confronted with unexpected veterinary medical emergencies. By combining transparent crowdfunding with medical invoice verification, the platform ensures that funds raised go toward verified clinical care:

1. **Campaign Creation**: Pet owners detail their pet diagnosis, treatment plan, funding goal, and clinic information.
2. **Clinical Bill Upload**: Owners upload official veterinary estimates, invoice previews, or clinic statements via a Multer and Cloudinary pipeline.
3. **Admin Verification**: Platform administrators review the uploaded bills, verify clinic details, and approve campaigns before public discovery.
4. **Public Crowdfunding**: Active campaigns receive micro-donations via Stripe Elements with real-time funding progress meters.
5. **Idempotent Webhooks & Automated Receipts**: Server-to-server Stripe webhooks securely verify payments, atomically increment campaign totals, and dispatch automated donor tax receipts and owner alerts.

---

## System Architecture

The application is structured as a decoupled monorepo coordinating two primary workspaces:

- **Client Workspace (`client/`)**: A React 18 single-page application built with Vite and styled with TailwindCSS.
- **Server Workspace (`server/`)**: A Node.js and Express REST API service connected to MongoDB via Mongoose.
- **Root Orchestrator**: Uses Concurrently to manage development pipelines across both workspaces from a single terminal command.

---

## Monorepo Directory Layout

```text
cover-my-paw/
├── client/                         # Frontend application workspace (React + Vite)
│   ├── public/                     # Static assets & brand iconography
│   ├── src/
│   │   ├── components/             # Reusable UI widgets
│   │   │   ├── CampaignCard.jsx    # Campaign feed card and funding summary
│   │   │   ├── DonationModal.jsx   # Stripe Elements donation flow
│   │   │   ├── Footer.jsx          # Mission statement and platform links
│   │   │   ├── Navbar.jsx          # Navigation and session controls
│   │   │   ├── ProgressBar.jsx     # Funding progress display
│   │   │   ├── ProtectedRoute.jsx  # Authentication and role route guard
│   │   │   ├── ReceiptModal.jsx    # Invoice preview dialog
│   │   │   └── ReceiptUploader.jsx # Veterinary invoice upload control
│   │   ├── context/                # Authentication and UI state providers
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── hooks/                  # Shared client hooks
│   │   │   ├── useAuth.js
│   │   │   └── useToast.js
│   │   ├── layouts/                # Main and administrator page layouts
│   │   │   ├── AdminLayout.jsx
│   │   │   └── MainLayout.jsx
│   │   ├── pages/                  # Page-level route views
│   │   │   ├── AdminPortal.jsx     # Administrator verification queue
│   │   │   ├── CampaignDetail.jsx
│   │   │   ├── ConnectReauth.jsx
│   │   │   ├── ConnectReturn.jsx
│   │   │   ├── CreateCampaign.jsx
│   │   │   ├── Explore.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── UserDashboard.jsx
│   │   ├── services/
│   │   │   ├── api.js              # Existing shared API client
│   │   │   └── stripe.js           # Stripe.js singleton loader
│   │   ├── styles/                 # Existing global styles and brand tokens
│   │   ├── App.jsx                 # Top-level route tree
│   │   └── main.jsx                # React DOM entry point
│   ├── index.html                  # HTML entry point with meta viewport
│   ├── package.json                # Frontend dependencies & Vite scripts
│   └── vite.config.js
│
├── server/                         # Backend API workspace (Express + Node.js)
│   └── src/
│       ├── config/
│       │   ├── cloudinary.js       # Cloudinary connection configuration
│       │   └── db.js               # Existing MongoDB connection
│       ├── controllers/            # Auth, campaign, donation, admin, upload, Connect
│       ├── middleware/             # Auth, RBAC, uploads, error and not-found handlers
│       ├── models/                 # User, Campaign, Verification, Donation,
│       │                           # ProcessedEvent, EmailLog
│       ├── routes/                 # REST endpoints and Stripe webhook route
│       ├── services/               # Stripe and transactional email services
│       ├── templates/              # Donor receipt, owner alert and milestone emails
│       ├── utils/
│       │   └── seedDatabase.js     # Development fixture entry point
│       ├── app.js                  # Existing Express application
│       └── server.js               # Existing server entry point
│   ├── package.json                # Backend dependencies & start scripts
│   └── .env.example                # Private server configuration template
│
├── .gitignore                      # Excludes node_modules, build outputs, environment files
├── package.json                    # Monorepo runner orchestrating server & client
└── README.md                       # Project documentation & setup instructions
```

---

## Tech Stack & Third-Party Libraries

### Root Orchestrator

| Package          | Role in Project                                                                      |
| :--------------- | :----------------------------------------------------------------------------------- |
| **concurrently** | Runs both backend Express API and Vite React client simultaneously via `npm run dev` |

### Server Dependencies (`server/`)

| Package                       | Role in Project                                                           |
| :---------------------------- | :------------------------------------------------------------------------ |
| **express**                   | Core web framework for routing, middleware, and HTTP response handling    |
| **mongoose**                  | MongoDB ODM for schema definition, field validation, and compound indexes |
| **dotenv**                    | Loads environment variables into `process.env`                            |
| **cors**                      | Enables CORS with origin whitelisting and credentials support             |
| **cookie-parser**             | Reads JWT tokens from secure HTTP-only cookies                            |
| **jsonwebtoken**              | Creates and verifies signed session tokens containing user ID and role    |
| **bcryptjs**                  | Salts and hashes user passwords (12 rounds) before persistence            |
| **multer**                    | Streams multipart file uploads with size and MIME type validation         |
| **cloudinary**                | Cloud-based media storage for veterinary bills and pet photos             |
| **multer-storage-cloudinary** | Direct Multer engine for streaming files directly to Cloudinary           |
| **stripe**                    | Node.js SDK for creating PaymentIntents and verifying webhook signatures  |
| **nodemailer**                | Sends transactional HTML emails with connection pooling                   |
| **helmet**                    | Sets HTTP security response headers                                       |
| **express-rate-limit**        | Mitigates brute-force attacks on auth and upload endpoints                |
| **nodemon** _(dev)_           | Restarts server automatically upon backend code changes                   |

### Client Dependencies (`client/`)

| Package                            | Role in Project                                                         |
| :--------------------------------- | :---------------------------------------------------------------------- |
| **react & react-dom**              | Declarative component UI engine                                         |
| **react-router-dom**               | Client-side routing, route nesting, and protected route wrappers        |
| **axios**                          | Promise-based HTTP client pre-configured with credentials for API calls |
| **lucide-react**                   | Clean SVG icons for UI navigation and status indicators                 |
| **@stripe/stripe-js**              | Loads Stripe.js asynchronously without manual script injection          |
| **@stripe/react-stripe-js**        | React Elements wrapper and hooks (`useStripe`, `useElements`)           |
| **vite** _(dev)_                   | Build tool with instant Hot Module Replacement (HMR)                    |
| **tailwindcss** _(dev)_            | Utility-first CSS framework with CoverMyPaw brand tokens                |
| **postcss & autoprefixer** _(dev)_ | CSS transformation and browser vendor prefixing                         |

## Configuration Guide

The application relies on standard configuration files (.env) located in both client and server directories for database connectivity, payment APIs, media storage, and email dispatch.

Copy `client/.env.example` to `client/.env` and `server/.env.example` to `server/.env`. Keep server secrets private and use Stripe test keys during development.

---

## Prerequisites

Before setting up the project locally, ensure you have:

- Node.js version 18 or higher
- npm version 9 or higher
- MongoDB instance (local or Atlas)
- Stripe developer test account
- Cloudinary media account

1. Clone the repository and install root dependencies with npm install.
2. Install server dependencies in the server directory with npm install.
3. Install client dependencies in the client directory with npm install.

---

## Running the Application

### Development Mode

From the root project directory:

```bash
npm run dev
```

- Frontend client: http://localhost:5173
- Backend API server: http://localhost:5000

Alternatively, start the server and client in independent terminal windows:

- Backend: `npm run server`
- Frontend: `npm run client`

---

## Stripe Integration & Local Webhook Testing

Stripe webhooks provide authoritative server-to-server confirmation of successful transactions.

### Testing Locally with Stripe CLI

1. Forward incoming webhook events to your Express route:
   ```bash
   stripe listen --forward-to localhost:5000/api/webhooks/stripe
   ```
2. Set the generated webhook signing secret in your backend environment configuration.
3. Trigger test events in a second terminal:
   ```bash
   stripe trigger payment_intent.succeeded
   stripe trigger payment_intent.payment_failed
   ```

### Test Payment Credentials

- Successful Card: 4242 4242 4242 4242 (any future date, any CVC)
- Declined Card: 4000 0000 0000 0002
- 3D Secure / SCA Challenge Card: 4000 0025 0000 3155

---

## Veterinary Invoice Verification Pipeline

CoverMyPaw requires administrative review of veterinary invoices prior to publishing fundraising campaigns:

1. **Submission**: The pet owner completes pet diagnostics and uploads an official veterinary bill or clinical estimate (PDF, JPG, PNG up to 5MB).
2. **Streaming Upload**: Multer streams the file directly to Cloudinary without persisting temporary files to disk.
3. **Review State**: A Verification record is created, and the campaign status moves to `pending_review`.
4. **Moderation**: Platform administrators inspect the invoice via the Admin Portal, verify clinic contact details, and approve or reject the submission.
5. **Campaign Activation**: Approved campaigns transition to `active`, displaying verified badges and opening public contributions.

---

## REST API Route Directory

### Authentication Routes (`/api/auth`)

- `POST /api/auth/register`: Registers a user, hashes password via bcrypt, and issues an HTTP-only JWT cookie.
- `POST /api/auth/login`: Verifies credentials and sets the session cookie.
- `POST /api/auth/logout`: Clears the session cookie.
- `GET /api/auth/me`: Returns authenticated user profile data.

### Campaign Routes (`/api/campaigns`)

- `GET /api/campaigns`: Returns active campaigns with search and filtering support.
- `GET /api/campaigns/:id`: Retrieves individual campaign details, clinic information, and recent donations.
- `POST /api/campaigns`: Creates an initial campaign draft.
- `POST /api/campaigns/:id/upload-bill`: Ingests veterinary invoice and initiates moderation review.

### Donation & Webhook Routes (`/api/donations` & `/api/webhooks`)

- `POST /api/donations/create-payment-intent`: Generates a Stripe PaymentIntent in cents with campaign metadata.
- `POST /api/webhooks/stripe`: Receives Stripe raw-body events, verifies signatures, and updates campaign balances.

### Admin Routes (`/api/admin`)

- `GET /api/admin/pending`: Lists all campaigns awaiting bill verification.
- `PATCH /api/admin/verify/:campaignId`: Approves or rejects campaign verification.

---

## Architectural & Security Best Practices

1. **Token Storage in HTTP-Only Cookies**: JWTs are stored in cookies marked with `httpOnly: true`, `sameSite: "strict"`, and `secure: true` in production, mitigating XSS token theft.
2. **Server-Derived Identity**: User identification is extracted strictly from verified token payloads (`req.user._id`), preventing client-side ID parameter tampering.
3. **Raw Body Parsing for Webhooks**: The Stripe webhook endpoint requires the unparsed byte buffer to compute cryptographic signatures. Mount `express.raw({ type: "application/json" })` on the webhook route prior to `express.json()`.
4. **Webhook Idempotency**: Stripe retries failed deliveries. Check the `ProcessedEvent` collection in MongoDB before executing balance increments to prevent duplicate fulfillment.
5. **Fast-Ack Architecture**: Webhook endpoints must respond with `200 OK` within seconds. Lengthy side effects like email dispatch are handled asynchronously without blocking the acknowledgment.
6. **Atomic Balance Updates**: Use MongoDB `$inc` operators inside webhook controllers to increment raised campaign funds atomically, preventing database race conditions.

---

## License

This project is licensed under the MIT License.
