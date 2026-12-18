# 🛍️ Kadam Store - Online Shop for Indian Sweets & Dry Fruits

[![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-4-black?style=flat-square&logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-green?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)

Kadam Store is a full-stack online shop for mithai, khakra, dry fruits, farsan and more. It has a React storefront, a password-protected admin panel for managing products and categories, and customer accounts with order history. The backend is a small Express API backed by MongoDB.
 <img width="1840" height="916" alt="kirana-home" src="https://github.com/user-attachments/assets/5b551b35-5a1a-4375-972b-08b438fbbeca" />
 <br>
 <img width="1840" height="916" alt="kirana-order" src="https://github.com/user-attachments/assets/0f8cd56d-3dfd-47f5-97d1-01a7753c9337" />
<br>


## ✨ Features

- 🛒 Browse products by category, search, and view product details
- 🧾 Place orders with checkout pre-filled for logged-in customers
- 👤 Customer registration and login, with order history at `/account`
- 🛠️ Admin panel at `/admin` for products, categories and image uploads
- 🔐 JWT authentication with separate tokens for admins and customers
- 🔑 Passwords hashed with scrypt, and rate-limited login endpoints
- 🐳 One-command Docker Compose setup with nginx serving the React build
- ✅ GitHub Actions CI with a build check and an API smoke test

## 🏗️ Architecture

Kadam Store follows a three-tier layout:

### 1. Presentation Tier (Client)
- React 18 single-page app built with Vite
- React Router for storefront, account and admin pages
- Tailwind CSS for styling
- Served by nginx in Docker, which also proxies `/api` to the server

### 2. Application Tier (Server)
- Express 4 REST API
- Public routes for products, categories, collections and orders
- `/api/account` routes for customer sign-up, login and profile
- `/api/admin` routes for admin login, uploads and catalog management
- JWT verification middleware and centralized error handling

### 3. Data Tier (Database)
- MongoDB 7, accessed through Mongoose
- Models for products, categories, users and orders
- Seed script that loads the starter catalog

## Prerequisites

> [!IMPORTANT]
> Install these before you start:
> - **Node.js 20 or newer** and npm (for local development)
> - **MongoDB 7** running locally, or Docker (to run MongoDB in a container)
> - **Docker and Docker Compose** (optional, for the containerized setup)

## Getting Started (Local Development)

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd shop
   ```

2. **Configure the server**
   ```bash
   cd server
   cp .env.example .env
   ```
   Edit `server/.env` and set `ADMIN_PASSWORD` and `JWT_SECRET` (use a long random string for the secret).

3. **Install dependencies and load the sample catalog**
   ```bash
   npm ci
   npm run seed
   ```

4. **Start the API** (runs on http://localhost:5000)
   ```bash
   npm run dev
   ```

5. **Start the client** in a second terminal (runs on http://localhost:5173)
   ```bash
   cd client
   npm ci
   npm run dev
   ```

Open http://localhost:5173 to see the store.

## Docker

```bash
cp .env.example .env          # then set ADMIN_PASSWORD and JWT_SECRET in .env
docker compose up -d --build
docker compose run --rm server npm run seed   # first run only
```

Open http://localhost:8080. MongoDB data is kept in the `mongo_data` volume, and uploaded images are kept in `uploads_data`.

## Admin Panel

Open `/admin` and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. From there you can:

- Add, edit and delete products (with bestseller flags and stock status)
- Add, edit and delete categories
- Upload product images, which are stored in `server/uploads`

Admin tokens are separate from customer tokens, so a customer login cannot reach admin routes.

## Customer Accounts

Customers can register and log in at `/account/register` and `/account/login`. Tokens last 7 days. Logged-in customers get checkout pre-filled and can see their orders at `/account`.

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/products?category=&q=` | List or search products |
| GET | `/api/products/:id` | Get one product |
| GET | `/api/categories` | List categories |
| GET | `/api/collections/:slug` | Products in a category or collection |
| POST | `/api/orders` | Place an order (login optional) |
| POST | `/api/account/register` | Create a customer account |
| POST | `/api/account/login` | Customer login |
| GET / PUT | `/api/account/me` | View or update the logged-in profile |
| GET | `/api/account/orders` | Order history for the logged-in customer |
| POST | `/api/admin/login` | Admin login |

All other `/api/admin/*` routes require an admin token in the `Authorization: Bearer <token>` header.

## Continuous Integration

The workflow in `.github/workflows/ci.yml` runs on pushes to `main` or `master`, on pull requests, and on demand. It:

1. Builds the client with `npm run build` and uploads the build output.
2. Checks the server files for syntax, starts a MongoDB 7 service, seeds it, starts the API, and runs `scripts/smoke-test.sh`.
3. Builds the server and client Docker images.

Run the smoke test yourself against a running API:

```bash
ADMIN_EMAIL=admin@kadam.store ADMIN_PASSWORD=your-password ./scripts/smoke-test.sh http://localhost:5000
```

## Project Structure

```
shop/
├── client/              # React + Vite storefront and admin UI
│   ├── src/             # App, pages, admin, account and auth code
│   ├── Dockerfile       # Builds the app and serves it with nginx
│   └── nginx.conf
├── server/              # Express API
│   ├── server.js        # App setup and public routes
│   ├── admin.js         # Admin routes (JWT protected)
│   ├── account.js       # Customer routes
│   ├── models.js        # Mongoose models
│   ├── seed.js          # Sample catalog loader
│   └── Dockerfile
├── scripts/
│   └── smoke-test.sh    # API smoke test used by CI
├── .github/workflows/
│   └── ci.yml           # CI pipeline
├── docker-compose.yml
└── .env.example         # Variables for Docker Compose
```

## Security Notes

- Never commit `.env` files. They are listed in `.gitignore`.
- Use a long random `JWT_SECRET` and a strong `ADMIN_PASSWORD` in every real deployment.
- MongoDB is published only on `127.0.0.1` in Docker Compose, so it is not exposed to your network.
- The product images in the seed script are hotlinked from the original store for development. Re-host them before going live.
