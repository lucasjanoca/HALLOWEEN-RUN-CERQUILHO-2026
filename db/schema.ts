import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const registrations = sqliteTable(
  'registrations',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    whatsapp: text('whatsapp').notNull(),
    city: text('city').notNull(),
    modality: text('modality', { enum: ['5k', '3k'] }).notNull(),
    team: text('team'),
    shirtSize: text('shirt_size', { enum: ['PP', 'P', 'M', 'G', 'GG', 'XGG'] }),
    costumeContest: integer('costume_contest', { mode: 'boolean' }).notNull().default(false),
    acceptedTerms: integer('accepted_terms', { mode: 'boolean' }).notNull(),
    status: text('status', { enum: ['lead', 'checkout', 'confirmed', 'cancelled'] }).notNull().default('lead'),
    source: text('source').notNull().default('site'),
    utmSource: text('utm_source'),
    utmMedium: text('utm_medium'),
    utmCampaign: text('utm_campaign'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    uniqueIndex('idx_registrations_email').on(table.email),
    index('idx_registrations_created_at').on(table.createdAt),
    index('idx_registrations_status_modality').on(table.status, table.modality),
  ],
);

export const visits = sqliteTable(
  'visits',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id').notNull(),
    path: text('path').notNull(),
    referrer: text('referrer'),
    device: text('device', { enum: ['mobile', 'desktop', 'tablet', 'unknown'] }).notNull().default('unknown'),
    utmSource: text('utm_source'),
    utmMedium: text('utm_medium'),
    utmCampaign: text('utm_campaign'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    uniqueIndex('idx_visits_session_path').on(table.sessionId, table.path),
    index('idx_visits_created_at').on(table.createdAt),
    index('idx_visits_utm_source').on(table.utmSource),
  ],
);

export const outboundClicks = sqliteTable(
  'outbound_clicks',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id').notNull(),
    destination: text('destination').notNull(),
    registrationId: text('registration_id'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('idx_outbound_clicks_created_at').on(table.createdAt),
    index('idx_outbound_clicks_destination').on(table.destination),
  ],
);

export const experienceEvents = sqliteTable(
  'experience_events',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id').notNull(),
    eventType: text('event_type').notNull(),
    metadata: text('metadata'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('idx_experience_events_type_created').on(table.eventType, table.createdAt),
    index('idx_experience_events_session').on(table.sessionId),
  ],
);

export const contentItems = sqliteTable(
  'content_items',
  {
    id: text('id').primaryKey(),
    kind: text('kind', { enum: ['banner', 'photo', 'sponsor'] }).notNull(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    eyebrow: text('eyebrow'),
    description: text('description'),
    imageUrl: text('image_url').notNull(),
    linkUrl: text('link_url'),
    ctaLabel: text('cta_label'),
    altText: text('alt_text').notNull(),
    position: integer('position').notNull().default(0),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    uniqueIndex('idx_content_items_slug').on(table.slug),
    index('idx_content_items_kind_active_position').on(table.kind, table.isActive, table.position),
  ],
);
