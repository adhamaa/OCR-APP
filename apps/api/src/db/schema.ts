import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const ocrResults = sqliteTable('ocr_results', {
  id: text('id').primaryKey(),
  filename: text('filename').notNull(),
  originalPath: text('original_path').notNull(),
  text: text('text').notNull(),
  confidence: real('confidence').notNull().default(0),
  fileType: text('file_type').notNull(),
  fileSize: integer('file_size').notNull(),
  totalPages: integer('total_pages').default(1),
  pagesData: text('pages_data'), // JSON string for page-by-page data
  createdAt: text('created_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type OCRResult = typeof ocrResults.$inferSelect;
export type NewOCRResult = typeof ocrResults.$inferInsert;
