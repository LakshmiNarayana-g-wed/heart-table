# Hearth & Table — Express + MongoDB API

Pairs with the React frontend. Implements auth (JWT), menu, per-user cart, orders + admin.

## Setup
1. Install MongoDB locally OR use a free MongoDB Atlas cluster.
2. `cp .env.example .env` and fill in `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN` (your frontend dev URL).
3. `npm install`
4. `npm run seed` — seeds the menu with 7 sample items.
5. `npm run dev` — starts API at http://localhost:5000

## Frontend wiring
Set `VITE_API_URL=http://localhost:5000/api` in your frontend env (defaults to this if unset).

## Endpoints
- POST /api/auth/register { name, email, password } → { token, user }
- POST /api/auth/login { email, password } → { token, user }
- GET  /api/auth/me  (Bearer token) → { user }

- GET    /api/menu
- POST   /api/menu       (admin)
- DELETE /api/menu/:id   (admin)

- GET  /api/cart                (auth)
- POST /api/cart/add { menuId } (auth)
- POST /api/cart/decrement { menuId }
- POST /api/cart/remove    { menuId }
- POST /api/cart/clear

- GET   /api/order              (auth — own orders)
- GET   /api/order/all          (admin)
- POST  /api/order              (auth — checkout from cart)
- PATCH /api/order/:id/advance  (admin)

## Admin convention
On registration, any email starting with `admin` is granted `isAdmin: true`.
Change this in `routes/auth.js` for production.

## Adding Razorpay later
1. `npm install razorpay crypto`
2. Add `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` to `.env`.
3. Add `routes/payment.js` with `/create` (creates a Razorpay order) and `/verify` (HMAC-verifies signature, then creates the Order).
4. On frontend, open Razorpay checkout with the order_id from `/payment/create`, then POST the response to `/payment/verify` instead of the current `/api/order` call.
