import { Router } from 'express';
import db from '../db.js';
import { getOrder, getOrders, toPublicOrder } from '../orderQueries.js';
import { DELIVERY_FEE_CENTS, MAX_QUANTITY } from '../../shared/settings.js';

const router = Router();

const findProduct = db.prepare('SELECT * FROM products WHERE id = ?');

const insertOrder = db.prepare(`
  INSERT INTO orders (customer_name, phone, order_type, address, note, subtotal_cents, delivery_fee_cents, total_cents, status, created_at, updated_at)
  VALUES (@customer_name, @phone, @order_type, @address, @note, @subtotal_cents, @delivery_fee_cents, @total_cents, 'Received', @now, @now)
`);

const insertItem = db.prepare(`
  INSERT INTO order_items (order_id, product_id, product_name, unit, emoji, unit_price_cents, quantity)
  VALUES (@order_id, @product_id, @product_name, @unit, @emoji, @unit_price_cents, @quantity)
`);

function checkCustomer({ customer_name, phone, order_type, address }) {
  if (customer_name.length < 2) {
    return 'Please enter your name.';
  }
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 11) {
    return 'Please enter a valid phone number.';
  }
  if (!['pickup', 'delivery'].includes(order_type)) {
    return 'Please choose pickup or delivery.';
  }
  if (order_type === 'delivery' && address.length < 5) {
    return 'Please enter your delivery address.';
  }
  return null;
}

function buildLines(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Your cart is empty.' };
  }
  const lines = [];
  for (const item of items) {
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return { error: `Quantity must be between 1 and ${MAX_QUANTITY}.` };
    }
    const product = findProduct.get(item.product_id);
    if (!product) {
      return { error: 'One of the products in your cart is no longer available.' };
    }
    if (!product.in_stock) {
      return { error: `Sorry, ${product.name} is out of stock. Please remove it from your cart.` };
    }
    lines.push({ product, quantity });
  }
  return { lines };
}

const createOrder = db.transaction((customer, lines) => {
  const subtotal = lines.reduce((sum, line) => sum + line.product.price_cents * line.quantity, 0);
  const deliveryFee = customer.order_type === 'delivery' ? DELIVERY_FEE_CENTS : 0;

  const { lastInsertRowid: orderId } = insertOrder.run({
    ...customer,
    subtotal_cents: subtotal,
    delivery_fee_cents: deliveryFee,
    total_cents: subtotal + deliveryFee,
    now: new Date().toISOString(),
  });

  for (const { product, quantity } of lines) {
    insertItem.run({
      order_id: orderId,
      product_id: product.id,
      product_name: product.name,
      unit: product.unit,
      emoji: product.emoji,
      unit_price_cents: product.price_cents,
      quantity,
    });
  }

  return orderId;
});

router.post('/', (req, res) => {
  const body = req.body || {};
  const customer = {
    customer_name: String(body.customer_name || '').trim(),
    phone: String(body.phone || '').trim(),
    order_type: body.order_type,
    address: body.order_type === 'delivery' ? String(body.address || '').trim() : '',
    note: String(body.note || '').trim().slice(0, 300),
  };

  const customerError = checkCustomer(customer);
  if (customerError) {
    return res.status(400).json({ error: customerError });
  }

  const { lines, error } = buildLines(body.items);
  if (error) {
    return res.status(400).json({ error });
  }

  const orderId = createOrder(customer, lines);
  res.status(201).json(toPublicOrder(getOrder(orderId)));
});

router.get('/', (req, res) => {
  const ids = String(req.query.ids || '')
    .split(',')
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0)
    .slice(0, 50);
  const orders = getOrders(ids).map(toPublicOrder).sort((a, b) => b.id - a.id);
  res.json(orders);
});

router.get('/:id', (req, res) => {
  const order = getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'We could not find this order.' });
  }
  res.json(toPublicOrder(order));
});

export default router;
