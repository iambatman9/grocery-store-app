import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, products } from './seedData.js';

const serverDir = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(serverDir, 'grocery.db');

const db = new Database(DB_FILE);
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    emoji TEXT NOT NULL,
    color TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    name TEXT NOT NULL,
    unit TEXT NOT NULL,
    price_cents INTEGER NOT NULL,
    description TEXT NOT NULL,
    emoji TEXT NOT NULL,
    image_url TEXT,
    popular INTEGER NOT NULL DEFAULT 0,
    in_stock INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    order_type TEXT NOT NULL CHECK (order_type IN ('pickup', 'delivery')),
    address TEXT,
    note TEXT,
    subtotal_cents INTEGER NOT NULL,
    delivery_fee_cents INTEGER NOT NULL,
    total_cents INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Received',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    product_name TEXT NOT NULL,
    unit TEXT NOT NULL,
    emoji TEXT NOT NULL,
    unit_price_cents INTEGER NOT NULL,
    quantity INTEGER NOT NULL
  );
`);

function seedDatabase() {
  const insertCategory = db.prepare(
    'INSERT INTO categories (slug, name, emoji, color) VALUES (@slug, @name, @emoji, @color)'
  );
  const insertProduct = db.prepare(`
    INSERT INTO products (category_id, name, unit, price_cents, description, emoji, image_url, popular, in_stock)
    VALUES (@category_id, @name, @unit, @price_cents, @description, @emoji, @image_url, @popular, @in_stock)
  `);

  const seed = db.transaction(() => {
    const categoryIds = {};
    for (const category of categories) {
      categoryIds[category.slug] = insertCategory.run(category).lastInsertRowid;
    }
    for (const product of products) {
      insertProduct.run({ ...product, image_url: product.image_url || null, category_id: categoryIds[product.category] });
    }
  });

  seed();
  console.log(`Database created with ${categories.length} categories and ${products.length} products.`);
}

const { total } = db.prepare('SELECT COUNT(*) AS total FROM categories').get();
if (total === 0) {
  seedDatabase();
}

export default db;
