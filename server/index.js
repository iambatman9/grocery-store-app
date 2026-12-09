import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import ownerRoutes from './routes/owner.js';

const PORT = process.env.PORT || 4000;
const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const app = express();
app.use(express.json());

app.use('/api', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/owner', ownerRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'This API route does not exist.' });
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong on the server.' });
  }
  res.status(status).json({ error: 'The request was not valid.' });
});

app.listen(PORT, () => {
  console.log(`Grocery API running at http://localhost:${PORT}`);
});
