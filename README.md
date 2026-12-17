# PentaPOS — K-Yar Electronics

Desktop / web POS for electrical retail (React frontend + Express/Postgres backend + Electron).

## Security

- Never commit `server/.env` or any real secrets.
- Use `server/.env.example` as a template.
- Use a strong `JWT_SECRET` (32+ random characters) and a strong admin password.
- Prefer a **private** GitHub repository for this project.

## Setup

### 1. Clone & install

```bash
git clone <your-repo-url>
cd "POS Electric store"
npm install
npm --prefix server install
```

### 2. Configure environment

```bash
copy server\.env.example server\.env
```

Edit `server/.env`:

- `DATABASE_URL` — your Postgres URL (local or Neon)
- `JWT_SECRET` — long random string
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — seed admin only

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Database

```bash
# create database pentapos in Postgres first, then:
npm run db:migrate
npm run db:seed
```

### 4. Run

```bash
# API
npm run dev:server

# Frontend (another terminal)
npm run dev

# Desktop (builds + Electron)
npm run electron
```

### 5. Installer

```bash
npm run electron:dist
```

Output: `release/PentaPOS-Setup-1.0.0.exe`

## Default seed login

Only after `db:seed`, and only if you left the example values:

- Email: value of `ADMIN_EMAIL` in `server/.env`
- Password: value of `ADMIN_PASSWORD` in `server/.env`

Change the admin password in Settings after first login.
