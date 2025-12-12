import {
  pgTable,
  uuid,
  text,
  timestamp,
  varchar,
  integer,
  pgEnum,
  primaryKey,
  jsonb,
  numeric,
  uniqueIndex,
  index,
  date,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------- ENUMS ----------
export const userRoleEnum = pgEnum("user_role", ["ADMIN", "USER"]);

// ---------- USERS ----------
export const users = pgTable("oauth_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }),
  emailVerified: timestamp("emailVerified", { withTimezone: true }),
  image: text("image"),
  role: userRoleEnum("role").notNull().default("ADMIN"),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  emailUnique: uniqueIndex("users_email_unique").on(t.email),
  roleIdx: index("users_role_idx").on(t.role),
}));

// ---------- OAUTH ACCOUNTS ----------
export const accounts = pgTable("oauth_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 255 }).notNull(),
  provider: varchar("provider", { length: 255 }).notNull(),
  providerAccountId: varchar("provider_account_id", { length: 255 }).notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  id_token: text("id_token"),
  scope: text("scope"),
  session_state: text("session_state"),
  token_type: text("token_type"),
}, (t) => ({
  // Speed up auth lookups and ensure uniqueness
  providerAccountUnique: uniqueIndex("accounts_provider_providerAccountId_unique")
    .on(t.provider, t.providerAccountId),
  userIdx: index("accounts_user_idx").on(t.userId),
}));

// ---------- EMAIL VERIFICATION TOKENS ----------
export const verificationToken = pgTable("oauth_verification_token", {
  identifier: text("identifier").notNull(),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
  token: text("token").notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.identifier, table.token] }),
  identifierIdx: index("verification_token_identifier_idx").on(table.identifier),
  expiresIdx: index("verification_token_expires_idx").on(table.expires),
}));


// ---------- MEDIA ----------
export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  file_url: text("file_url").notNull(),
  file_type: varchar("file_type", { length: 100 }),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  userIdx: index("media_user_idx").on(t.user_id),
}));



// ---------- MOVIES ----------

export const movies_movie = pgTable("movies_movie", {
  id: uuid("id").primaryKey().defaultRandom(), // <- allow manual insert
  created_at: timestamp("created_at", { mode: "string" }).notNull(),
  updated_at: timestamp("updated_at", { mode: "string" }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  release_date: date("release_date"),
  genre: varchar("genre", { length: 100 }),
  language: varchar("language", { length: 100 }),
  duration_minutes: integer("duration_minutes"),
  total_budget: numeric("total_budget"),
  box_office_collection: numeric("box_office_collection"),
  description: text("description"),
  poster_url: varchar("poster_url", { length: 255 }),
  is_active: boolean("is_active").notNull(),
  display_picture: varchar("display_picture", { length: 255 }).notNull(),
  cower_picture: varchar("cower_picture", { length: 255 }),
  production_house_id: uuid("production_house_id").notNull(),
});

export const production_house = pgTable('production_house_productionhouse', {
  id: uuid('id').primaryKey().defaultRandom(),
  created_at: timestamp('created_at', { mode: 'string' }).notNull(),
  updated_at: timestamp('updated_at', { mode: 'string' }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  gst_number: varchar('gst_number', { length: 24 }),
  pan_card: varchar('pan_card', { length: 24 }),
  founded_date: date('founded_date'),
  renewal_date: date('renewal_date'),
  headquarters: varchar('headquarters', { length: 255 }),
  website: varchar('website', { length: 200 }),
  email: varchar('email', { length: 1024 }),
  contact_number: varchar('contact_number', { length: 20 }),
  founder_names: jsonb('founder_names'),
  awards: jsonb('awards'),
  registered_movies: jsonb('registered_movies'),
  office_address: varchar('office_address'),
  mask_bank_details: boolean('mask_bank_details').notNull(),
  bank_name: varchar('bank_name', { length: 255 }),
  bank_account_number: varchar('bank_account_number', { length: 50 }),
  ifsc_code: varchar('ifsc_code', { length: 15 }),
  upi_id: varchar('upi_id', { length: 100 }),
  profile_picture: varchar('profile_picture', { length: 100 }),
  certificate: varchar('certificate', { length: 100 }),
  is_active: boolean('is_active').notNull(),
  created_user_id: uuid('created_user_id'),
});

export const screenplay = pgTable('screenplay', {
  id: uuid('id').primaryKey().defaultRandom(),
  movie_id: uuid('movie_id').notNull().references(() => movies_movie.id, { onDelete: 'cascade' }),
  author_id: uuid('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),

  title: varchar('title', { length: 255 }).notNull(),
  logline: text('logline'),
  genre: varchar('genre', { length: 100 }),

  content: text('content').notNull(),

  content_json: jsonb('content_json'),

  word_count: integer('word_count').default(0).notNull(),
  page_count: integer('page_count').default(0).notNull(),
  scene_count: integer('scene_count').default(0).notNull(),

  version: integer('version').default(1).notNull(),
  published_revision_id: uuid('published_revision_id'),

  imported_from: varchar('imported_from', { length: 255 }),
  import_filename: varchar('import_filename', { length: 255 }),
  import_format: varchar('import_format', { length: 50 }),

  is_shared: boolean('is_shared').default(false).notNull(),
  locked_by: uuid('locked_by').references(() => users.id),
  locked_at: timestamp('locked_at', { mode: 'string' }),

  content_hash: varchar('content_hash', { length: 128 }),

  created_at: timestamp('created_at', { mode: 'string' }).notNull(),
  updated_at: timestamp('updated_at', { mode: 'string' }).notNull(),
});

export const screenplay_revision = pgTable('screenplay_revision', {
  id: uuid('id').primaryKey().defaultRandom(),
  screenplay_id: uuid('screenplay_id').notNull().references(() => screenplay.id, { onDelete: 'cascade' }),
  author_id: uuid('author_id').notNull().references(() => users.id),
  version: integer('version').notNull(),
  note: text('note'),
  content: text('content').notNull(),
  content_json: jsonb('content_json').notNull(),
  color: text('color'),
  created_at: timestamp('created_at', { mode: 'string' }).notNull(),
  updated_at: timestamp('updated_at', { mode: 'string' }).notNull(),
});

export const censor_script = pgTable('censor_script', {
  id: uuid('id').primaryKey().defaultRandom(),

  screenplay_id: uuid('screenplay_id')
    .notNull()
    .references(() => screenplay.id, { onDelete: 'cascade' }),

  // Optional sequence field to maintain order
  line_number: integer('line_number').notNull(),

  tcr: varchar('tcr', { length: 255 }),
  description: text('description'),
  dialogue: text('dialogue'),
  subtitle: text('subtitle'),
  comment: text('comment'),

  created_at: timestamp('created_at', { mode: 'string', withTimezone: true })
    .notNull()
    .defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true })
    .notNull()
    .defaultNow(),
});


// ---------- BREAKDOWN (per-screenplay scene breakdown rows) ----------
export const breakdown = pgTable('breakdown', {
  id: uuid('id').primaryKey().defaultRandom(),
  // link to screenplay row
  screenplay_id: uuid('screenplay_id').notNull().references(() => screenplay.id, { onDelete: 'cascade' }),
  // sequential scene number / label within the screenplay
  scene_number: integer('scene_number').notNull(),
  scene_label: varchar('scene_label', { length: 64 }),
  // human-friendly description of the scene
  description: text('description'),
  // shoot location (references locations table)
  shoot_location_id: uuid('shoot_location_id').references(() => location.id),
  // pages (e.g. "2/8"), or free text range
  pages: varchar('pages', { length: 64 }),
  // number of elements discovered for this scene
  elements_count: integer('elements_count').default(0),
  // notes and any freeform text
  notes: text('notes'),
  // optional preview URL or attachment pointer
  preview_url: text('preview_url'),
  created_at: timestamp('created_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  screenplayIdx: index('breakdown_screenplay_idx').on(t.screenplay_id),
  screenplaySceneUnique: uniqueIndex('breakdown_screenplay_scene_unique').on(t.screenplay_id, t.scene_number),
}));

// cast table 
export const cast = pgTable('cast', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  age: integer('age'),
  gender: varchar('gender', { length: 50 }),
  contact_info: varchar('contact_info', { length: 255 }),
  user_id: uuid('user_id').references(() => users.id),
  created_at: timestamp('created_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
});

// location table
export const location = pgTable('location', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  google_map_url: varchar('google_map_url', { length: 500 }),
  created_at: timestamp('created_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
}); 

// Join table: breakdown <-> cast (many-to-many)
export const breakdown_casts = pgTable('breakdown_casts', {
  breakdown_id: uuid('breakdown_id').notNull().references(() => breakdown.id, { onDelete: 'cascade' }),
  cast_id: uuid('cast_id').notNull().references(() => cast.id, { onDelete: 'cascade' }),
  character_name: varchar('character_name', { length: 255 }),
}, (t) => ({
  pk: primaryKey({ columns: [t.breakdown_id, t.cast_id] }),
  breakdownIdx: index('breakdown_casts_breakdown_idx').on(t.breakdown_id),
  castIdx: index('breakdown_casts_cast_idx').on(t.cast_id),
}));

// ---------- ELEMENT CATEGORIES (sidebar groups) ----------
export const element_category = pgTable('element_category', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  default_color: varchar('default_color', { length: 24 }).default('#cccccc'),
  default_rate_cents: integer('default_rate_cents'),
  notes: text('notes'),
  created_by: uuid('created_by').references(() => users.id),
  created_at: timestamp('created_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  nameIdx: index('element_category_name_idx').on(t.name),
}));

// ---------- ELEMENT (items inside a category) ----------
export const element = pgTable('element', {
  id: uuid('id').primaryKey().defaultRandom(),
  category_id: uuid('category_id').notNull().references(() => element_category.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  icon: varchar('icon', { length: 255 }), // optional icon string/path
  default_color: varchar('default_color', { length: 24 }),
  default_qty: integer('default_qty').default(1),
  notes: text('notes'),
  created_by: uuid('created_by').references(() => users.id),
  created_at: timestamp('created_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  catIdx: index('element_category_idx').on(t.category_id),
  uniqueNamePerCat: uniqueIndex('element_unique_per_category').on(t.category_id, t.name),
}));

// ---------- TAG (optional — tags under an element) ----------
export const tag = pgTable('tag', {
  id: uuid('id').primaryKey().defaultRandom(),
  element_id: uuid('element_id').notNull().references(() => element.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  color: varchar('color', { length: 24 }), // hex
  short_code: varchar('short_code', { length: 32 }), // e.g., "PROP-COF"
  notes: text('notes'),
  created_by: uuid('created_by').references(() => users.id),
  created_at: timestamp('created_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  elemIdx: index('tag_element_idx').on(t.element_id),
  uniqueTagPerElement: uniqueIndex('tag_unique_per_element').on(t.element_id, t.name),
}));

// ---------- BREAKDOWN TAG INSTANCE (a tag placed in a scene/script) ----------
export const breakdown_tag = pgTable('breakdown_tag', {
  id: uuid('id').primaryKey().defaultRandom(),
  breakdown_id: uuid('breakdown_id').notNull().references(() => breakdown.id, { onDelete: 'cascade' }),
  element_id: uuid('element_id').notNull().references(() => element_category.id, { onDelete: 'cascade' }), // References element_category (the Elements in our 2-level system)
  tag_id: uuid('tag_id').references(() => element.id, { onDelete: 'set null' }), // References specific tag (element record) used
  created_by: uuid('created_by').references(() => users.id),
  anchor_start: integer('anchor_start'),
  anchor_end: integer('anchor_end'),
  context_text: text('context_text'),
  occurrence_index: integer('occurrence_index').default(1),
  rate_cents: integer('rate_cents'),
  notes: text('notes'),
  created_at: timestamp('created_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  breakdownIdx: index('breakdown_tag_breakdown_idx').on(t.breakdown_id),
  elementIdx: index('breakdown_tag_element_idx').on(t.element_id),
  tagIdx: index('breakdown_tag_tag_id_idx').on(t.tag_id),
}));

// ---------- SCENE NOTES (separate, per-user notes for a breakdown) ----------
export const breakdown_scene_note = pgTable('breakdown_scene_note', {
  id: uuid('id').primaryKey().defaultRandom(),
  breakdown_id: uuid('breakdown_id').notNull().references(() => breakdown.id, { onDelete: 'cascade' }),
  user_id: uuid('user_id').references(() => users.id),
  note: text('note').notNull(),
  created_at: timestamp('created_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string', withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  breakdownNoteIdx: index('breakdown_scene_note_breakdown_idx').on(t.breakdown_id),
}));

