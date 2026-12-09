import db from './db.js';

const findOrder = db.prepare('SELECT * FROM orders WHERE id = ?');
const findItems = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id');

export function getOrder(id) {
  const order = findOrder.get(id);
  if (!order) {
    return null;
  }
  return { ...order, items: findItems.all(id) };
}

export function getOrders(ids) {
  return ids.map(getOrder).filter(Boolean);
}

export function getAllOrders() {
  const rows = db.prepare('SELECT id FROM orders ORDER BY id DESC').all();
  return getOrders(rows.map((row) => row.id));
}

export function toPublicOrder(order) {
  const { phone, address, ...rest } = order;
  return rest;
}
