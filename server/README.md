# PentaPOS API

Node.js + Express + PostgreSQL backend for the electric store POS.

## Setup

1. Ensure PostgreSQL is running on localhost.
2. Create DB (once): `CREATE DATABASE pentapos;`
3. Copy `.env.example` to `.env` and adjust if needed.
4. Install & migrate:

```bash
cd server
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

API: `http://localhost:4000`

## Default admin

- Email: `admin@pentapos.com`
- Password: `Admin@123`

## Main routes

- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/change-password`
- `GET/POST /api/catalog/products`
- `GET /api/catalog/categories`
- `GET/POST /api/sales`
- `GET/POST /api/stock/ins`
- `GET/POST /api/expenses`
- `GET/PUT /api/settings`
- `GET /api/dashboard/summary`
