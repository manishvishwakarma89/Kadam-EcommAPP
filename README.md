# Kadam Store – React + Tailwind + MongoDB
1. Server: `cd server && cp .env.example .env && npm i && npm run seed && npm run dev`
2. Client: `cd client && npm i && npm run dev` (open http://localhost:5173)
3. Images/logo are hotlinked from the old chhedadryfruits.com store for dev; re-host them before launch.
API: GET /api/products?category=&q= · GET /api/categories · GET /api/products/:id · POST /api/orders

## Docker
```
docker compose up -d --build
docker compose run --rm server npm run seed   # first time only
```
Open http://localhost:8080 (nginx serves the React build and proxies /api to the Node server; Mongo data persists in the `mongo_data` volume).

## Admin panel
Open `/admin` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` (set in `server/.env`, or in the root `.env` for Docker – copy `.env.example`).
Manage products and categories, upload images (stored in `server/uploads`, a Docker volume in compose). Set a long random `JWT_SECRET`.

## Customer accounts
Customers register/login at `/account/register` and `/account/login` (passwords hashed with scrypt, 7-day token). Logged-in customers get checkout pre-filled and see their orders at `/account`. Admin and customer tokens are separate (`role` claim).
