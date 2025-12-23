CREATE TABLE `ocr_results` (
	`id` text PRIMARY KEY NOT NULL,
	`filename` text NOT NULL,
	`original_path` text NOT NULL,
	`text` text NOT NULL,
	`confidence` real DEFAULT 0 NOT NULL,
	`file_type` text NOT NULL,
	`file_size` integer NOT NULL,
	`total_pages` integer DEFAULT 1,
	`pages_data` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
