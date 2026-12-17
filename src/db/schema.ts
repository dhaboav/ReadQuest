import {
  boolean,
  integer,
  pgTable,
  snakeCase,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

// Helper func
const timestamps = {
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp({ withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
};

// Table Definition
const book = snakeCase.table('book', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  title: varchar({ length: 255 }).notNull(),
  isbn: varchar({ length: 13 }).notNull().unique(),
  coverImg: text(),
  authorId: integer()
    .references(() => author.id)
    .notNull(),
  genreId: integer()
    .references(() => genre.id)
    .notNull(),
  totalPages: integer().notNull(),
  publisherId: integer()
    .references(() => publisher.id)
    .notNull(),
  publishedYear: integer().notNull(),
  language: text().notNull(),
  bookStatus: text(),
  isFavorite: boolean().default(false).notNull(),
  currentPage: integer(),
  description: text(),
  ...timestamps,
});

const author = pgTable('author', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
});

const genre = pgTable('genre', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull().unique(),
});

const publisher = pgTable('publisher', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull().unique(),
});

export { book, genre, author, publisher };
