CREATE TABLE `outbound_clicks` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`destination` text NOT NULL,
	`registration_id` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_outbound_clicks_created_at` ON `outbound_clicks` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_outbound_clicks_destination` ON `outbound_clicks` (`destination`);--> statement-breakpoint
CREATE TABLE `registrations` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`whatsapp` text NOT NULL,
	`city` text NOT NULL,
	`modality` text NOT NULL,
	`team` text,
	`shirt_size` text,
	`costume_contest` integer DEFAULT false NOT NULL,
	`accepted_terms` integer NOT NULL,
	`status` text DEFAULT 'lead' NOT NULL,
	`source` text DEFAULT 'site' NOT NULL,
	`utm_source` text,
	`utm_medium` text,
	`utm_campaign` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_registrations_email` ON `registrations` (`email`);--> statement-breakpoint
CREATE INDEX `idx_registrations_created_at` ON `registrations` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_registrations_status_modality` ON `registrations` (`status`,`modality`);--> statement-breakpoint
CREATE TABLE `visits` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`path` text NOT NULL,
	`referrer` text,
	`device` text DEFAULT 'unknown' NOT NULL,
	`utm_source` text,
	`utm_medium` text,
	`utm_campaign` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_visits_session_path` ON `visits` (`session_id`,`path`);--> statement-breakpoint
CREATE INDEX `idx_visits_created_at` ON `visits` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_visits_utm_source` ON `visits` (`utm_source`);--> statement-breakpoint
PRAGMA optimize;
