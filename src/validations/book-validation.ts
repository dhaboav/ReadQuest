import { createInsertSchema, createUpdateSchema } from 'drizzle-orm/valibot';
import * as v from 'valibot';

import { author, book, genre, publisher } from '@/db/schema';

const CURRENT_YEAR = new Date().getFullYear();

// Schemas
const ImageSchema = v.pipe(
  v.file('Please select an image file.'),
  v.mimeType(['image/jpeg', 'image/png', 'image/avif'], 'Must be JPEG, PNG, or AVIF.'),
  v.maxSize(2097152, 'Max image size is 2 MB.'),
);

export const bookSchema = v.pipe(
  createInsertSchema(book, {
    title: (schema) => v.pipe(schema, v.minLength(4, 'Title must be at least 4 characters.')),
    isbn: (schema) => v.pipe(schema, v.length(13, 'ISBN must be exactly 13 characters long')),
    coverImg: (schema) => v.nullable(v.optional(v.union([schema, ImageSchema]))),
    authorId: (schema) => v.pipe(schema, v.toNumber()),
    genreId: (schema) => v.pipe(schema, v.toNumber()),
    totalPages: () =>
      v.pipe(
        v.unknown(),
        v.toNumber(),
        v.minValue(1, 'Must have at least 1 page.'),
        v.maxValue(10000, 'Page count cannot exceed 10,000.'),
      ),
    publisherId: (schema) => v.pipe(schema, v.toNumber()),
    publishedYear: () =>
      v.pipe(
        v.unknown(),
        v.toNumber(),
        v.minValue(2000, 'Year must be 2000 or later.'),
        v.maxValue(CURRENT_YEAR, "Year can't be more than present year."),
      ),
    currentPage: () =>
      v.pipe(v.unknown(), v.toNumber(), v.minValue(1, 'Must have at least 1 page.')),
    description: (schema) =>
      v.nullable(
        v.optional(
          v.union([
            v.literal(''),
            v.pipe(schema, v.minLength(20, 'Description must be at least 20 characters.')),
          ]),
        ),
      ),
  }),

  // Cross-field validation
  v.forward(
    v.check(
      (input) => input.currentPage == null || input.currentPage <= input.totalPages,
      'Current page cannot exceed total pages.',
    ),
    ['currentPage'],
  ),
);

// DB
export const bookInsertSchema = createInsertSchema(book);
export const bookUpdateSchema = createUpdateSchema(book);

export type CreateBookDTO = v.InferInput<typeof bookInsertSchema>;
export type UpdateBookDTO = v.InferInput<typeof bookUpdateSchema>;

// Types
export type Book = Omit<typeof book.$inferSelect, 'authorId' | 'genreId' | 'publisherId'> & {
  genre: typeof genre.$inferSelect;
  author: typeof author.$inferSelect;
  publisher: typeof publisher.$inferSelect;
};
