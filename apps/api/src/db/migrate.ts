import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db } from './index';
import Database from 'better-sqlite3';
import * as dotenv from 'dotenv';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL || './sqlite.db';

async function runMigrations() {
  try {
    console.log('Running migrations...');
    const sqlite = new Database(DATABASE_URL);
    
    // Create the ocr_results table if it doesn't exist
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS ocr_results (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        original_path TEXT NOT NULL,
        text TEXT NOT NULL,
        confidence REAL NOT NULL DEFAULT 0,
        file_type TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        total_pages INTEGER DEFAULT 1,
        pages_data TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('Migrations completed successfully!');
    sqlite.close();
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
