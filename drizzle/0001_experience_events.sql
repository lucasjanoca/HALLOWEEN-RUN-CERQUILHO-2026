CREATE TABLE `experience_events` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`event_type` text NOT NULL,
	`metadata` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_experience_events_type_created` ON `experience_events` (`event_type`,`created_at`);
--> statement-breakpoint
CREATE INDEX `idx_experience_events_session` ON `experience_events` (`session_id`);
--> statement-breakpoint
PRAGMA optimize;
