import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDir = path.dirname(fileURLToPath(import.meta.url));
fs.rmSync(path.join(serverDir, 'grocery.db'), { force: true });

await import('./db.js');
console.log('Database reset. All orders were removed and the products were added again.');
