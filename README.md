# Maple Corner Grocery

A mobile-friendly grocery ordering app for one local store. Customers browse products by category, add them to a cart, place a pickup or delivery order and follow its status. The store owner logs in with a PIN to see orders, change their status and mark products in or out of stock.

## Features

- Home page with categories and popular products
- 5 product categories and a product details page
- Product search by name or category
- Favourites: tap the heart on a product to save it
- Shopping cart with quantities, saved on the phone
- Pickup or delivery checkout, saved in the database
- Order status (Received, Preparing, Ready) that updates by itself
- "Order again" button on a past order
- Store owner page: change order status, mark products in or out of stock

Made for 420-P01-TV Introduction to Mobile Development (TAV College) by Khushleen and Baljeet Kaur.

## Tech used

| Part | Tool |
|---|---|
| Screens | React 18 + React Router |
| Dev server / build | Vite |
| API | Node.js + Express |
| Database | SQLite (file `server/grocery.db`) |

## How to run

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

- Open http://localhost:5173 on the computer.
- To open it on a phone, connect the phone to the same Wi-Fi and open the **Network** address that Vite prints (for example `http://192.168.1.20:5173`).
- On the phone you can use **Add to Home Screen** so it opens like an app.

The database is created automatically the first time the server starts, with 5 categories and 25 products.

## Store owner page

Go to **Home → Store owner? Manage orders** (or `/owner`). The PIN is `1234`. You can change it by starting the server with `OWNER_PIN=5678 npm run dev`.

The owner page has two tabs: **Orders** (change an order's status) and **Products** (tap a switch to mark a product in stock or sold out).

## Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API (port 4000) and the app (port 5173) together |
| `npm run reset-db` | Deletes all orders and puts the products back (stop the server first) |
| `npm start` | Builds the app and serves everything from port 4000 |

## Folder structure

```
grocery-app/
├── server/                 Backend (Express + SQLite)
│   ├── index.js            Starts the server and connects the routes
│   ├── db.js               Creates the tables and adds the first products
│   ├── seedData.js         The categories and products list
│   ├── orderQueries.js     Reads orders and their items from the database
│   ├── reset.js            Resets the database
│   └── routes/
│       ├── products.js     GET categories and products
│       ├── orders.js       POST a new order, GET order status
│       └── owner.js        Owner only: list orders, change status
├── shared/
│   └── settings.js         Store name, delivery fee, order statuses (used by both sides)
├── src/                    Frontend (React)
│   ├── main.jsx            Starts React
│   ├── App.jsx             All the routes (screens) of the app
│   ├── api.js              Every call from the app to the server
│   ├── styles.css          All the styles
│   ├── context/            Cart state shared by all screens
│   ├── hooks/useFetch.js   Loads data and handles loading / errors
│   ├── utils/              Price formatting and saving to the phone
│   ├── components/         Reusable parts (bottom nav, product card, etc.)
│   └── pages/              One file per screen
└── public/                 App icons and manifest
```

## Database tables

- **categories**: id, slug, name, emoji, color
- **products**: id, category_id, name, unit, price_cents, description, emoji, image_url, popular, in_stock
- **orders**: id, customer_name, phone, order_type, address, note, subtotal_cents, delivery_fee_cents, total_cents, status, created_at, updated_at
- **order_items**: id, order_id, product_id, product_name, unit, emoji, unit_price_cents, quantity

Prices are saved in cents (for example `549` = $5.49) so totals never have rounding mistakes. The server always recalculates the total from the database prices, so the app cannot send a wrong price.

## API routes

| Method | Route | Used for |
|---|---|---|
| GET | `/api/categories` | Category list with product counts |
| GET | `/api/categories/:slug` | One category and its products |
| GET | `/api/products?popular=1` | Popular products on the home page |
| GET | `/api/products?q=milk` | Search products |
| GET | `/api/products?ids=1,8` | Favourites and "Order again" |
| GET | `/api/products/:id` | Product details |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders/:id` | Order status |
| GET | `/api/orders?ids=1,2` | "My orders" list |
| GET | `/api/owner/orders` | All orders (needs PIN) |
| PATCH | `/api/owner/orders/:id` | Change order status (needs PIN) |
| GET | `/api/owner/products` | All products (needs PIN) |
| PATCH | `/api/owner/products/:id` | Mark in stock or sold out (needs PIN) |

## Adding real product photos

1. Put the photo in `public/images/` (for example `public/images/bananas.jpg`).
2. In `server/seedData.js`, add `image_url: '/images/bananas.jpg'` to that product.
3. Stop the server and run `npm run reset-db`, then `npm run dev` again.

If a product has no photo, the app shows its emoji instead.
