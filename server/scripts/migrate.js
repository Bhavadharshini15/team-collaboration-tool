import pool from '../src/config/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const runMigrations = async () => {
  const migrationsDir = path.join(__dirname, '../migrations');
  const files = fs.readdirSync(migrationsDir).sort();

  for (const file of files) {
    if (file.endsWith('.sql')) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');

      try {
        await pool.query(sql);
        console.log(`✓ Executed ${file}`);
      } catch (error) {
        console.error(`✗ Error executing ${file}:`, error.message);
        process.exit(1);
      }
    }
  }

  console.log('✓ All migrations completed');
  process.exit(0);
};

runMigrations();
