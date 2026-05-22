import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filesToDelete = [
  path.join(__dirname, '../api/migrate.js'),
  path.join(__dirname, '../api/habitflow.db'),
  path.join(__dirname, '../api/habitflow.db-shm'),
  path.join(__dirname, '../api/habitflow.db-wal'),
  path.join(__dirname, '../api/api/habitflow.db'),
  path.join(__dirname, '../api/api/habitflow.db-shm'),
  path.join(__dirname, '../api/api/habitflow.db-wal'),
  path.join(__dirname, '../test-db.js')
];

for (const file of filesToDelete) {
  try {
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
      console.log(`Deleted ${file}`);
    }
  } catch(e) {
    console.error(`Failed to delete ${file}: ${e.message}`);
  }
}
