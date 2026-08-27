CREATE TABLE `content_items` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`eyebrow` text,
	`description` text,
	`image_url` text NOT NULL,
	`link_url` text,
	`cta_label` text,
	`alt_text` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_content_items_slug` ON `content_items` (`slug`);
--> statement-breakpoint
CREATE INDEX `idx_content_items_kind_active_position` ON `content_items` (`kind`,`is_active`,`position`);
--> statement-breakpoint
PRAGMA optimize;
