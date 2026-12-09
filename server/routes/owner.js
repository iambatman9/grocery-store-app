import { Router } from 'express';
import db from '../db.js';
import { getAllOrders, getOrder } from '../orderQueries.js';
import { ORDER_STATUSES } from '../../shared/settings.js';

const OWNER_PIN = process.env.OWNER_PIN || '1234';

const router = Router();

router.use((req, res, next) => {
  if (req.get('x-owner-pin') !== OWNER_PIN) {
    return res.status(401).json({ error: 'Wrong PIN. Please try again.' });
  }
  next();
});

router.get('/products', (req, res) => {
  const products = db.prepare(`
    SELECT p.*, c.name AS category_name, c.color
    FROM products p
    JOIN categories c ON c.id = p.category_id
    ORDER BY c.id, p.name
  `).all();
  res.json(products);
});

router.patch('/products/:id', (req, res) => {
  const { in_stock } = req.body || {};
  if (typeof in_stock !== 'boolean') {
    return res.status(400).json({ error: 'Please say if the product is in stock or not.' });
  }
  const result = db
    .prepare('UPDATE products SET in_stock = ? WHERE id = ?')
    .run(in_stock ? 1 : 0, req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'This product does not exist.' });
  }
  res.json(db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id));
});

router.get('/orders', (req, res) => {
  res.json(getAllOrders());
});

router.patch('/orders/:id', (req, res) => {
  const { status } = req.body || {};
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'That is not a valid order status.' });
  }
  const result = db
    .prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?')
    .run(status, new Date().toISOString(), req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'We could not find this order.' });
  }
  res.json(getOrder(req.params.id));
});

export default router;
