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
  email: varchar("email", { length: 255 }).notNull(),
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