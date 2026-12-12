import { defineRelations } from 'drizzle-orm';
import { integer, pgTable, snakeCase, text, timestamp, varchar } from 'drizzle-orm/pg-core';

// Helper func
const timestamps = {
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp({ withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
};

// Table Definition
export const book = snakeCase.table('book', {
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
  language: text(),
  bookStatus: text(),
  currentPage: integer(),
  description: text(),
  ...timestamps,
});

export const author = pgTable('author', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
});

export const genre = pgTable('genre', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull().unique(),
});

export const publisher = pgTable('publisher', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull().unique(),
});

// Relationship
export const relations = defineRelations({ book, author, genre, publisher }, (r) => ({
  book: {
    author: r.one.author({
      from: r.book.authorId,
      to: r.author.id,
    }),
    genre: r.one.genre({
      from: r.book.genreId,
      to: r.genre.id,
    }),
    publisher: r.one.publisher({
      from: r.book.publisherId,
      to: r.publisher.id,
    }),
  },
  authors: { books: r.many.book() },
  genres: { books: r.many.book() },
  publisher: { books: r.many.book() },
}));
