# PentaPOS Desktop (Electron)

The desktop app starts the Node/Postgres backend automatically and opens the POS UI.

## Prerequisites

- PostgreSQL running locally
- `server/.env` configured (DB URL, JWT, admin)
- Backend deps installed: `npm --prefix server install`

## Run

### Production-style (recommended)

Builds the frontend, starts Electron, auto-starts the API, and serves the UI from the backend:

```bash
npm run electron
```

### Development

Runs API + Vite + Electron together (hot reload):

```bash
npm run electron:dev
```

### Installer

```bash
npm run electron:dist
```

Output is in `release/`.
