import { Router } from 'express';
import db from '../db.js';

const router = Router();

const productSelect = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.color
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

router.get('/categories', (req, res) => {
  const categories = db.prepare(`
    SELECT c.*, COUNT(p.id) AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.id
  `).all();
  res.json(categories);
});

router.get('/categories/:slug', (req, res) => {
  const category = db.prepare('SELECT * FROM categories WHERE slug = ?').get(req.params.slug);
  if (!category) {
    return res.status(404).json({ error: 'This category does not exist.' });
  }
  const products = db
    .prepare(`${productSelect} WHERE p.category_id = ? ORDER BY p.in_stock DESC, p.name`)
    .all(category.id);
  res.json({ ...category, products });
});

router.get('/products', (req, res) => {
  const conditions = [];
  const params = [];

  if (req.query.popular === '1') {
    conditions.push('p.popular = 1 AND p.in_stock = 1');
  }

  const search = String(req.query.q || '').trim().slice(0, 50);
  if (search) {
    conditions.push('(p.name LIKE ? OR c.name LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (req.query.ids !== undefined) {
    const ids = String(req.query.ids)
      .split(',')
      .map(Number)
      .filter((id) => Number.isInteger(id) && id > 0)
      .slice(0, 50);
    if (ids.length === 0) {
      return res.json([]);
    }
    conditions.push(`p.id IN (${ids.map(() => '?').join(', ')})`);
    params.push(...ids);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const products = db.prepare(`${productSelect} ${where} ORDER BY p.in_stock DESC, p.name`).all(...params);
  res.json(products);
});

router.get('/products/:id', (req, res) => {
  const product = db.prepare(`${productSelect} WHERE p.id = ?`).get(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'This product does not exist.' });
  }
  res.json(product);
});

export default router;
