import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-orm/valibot';
import * as v from 'valibot';

import { publisher } from '@/db/schema';

// Schemas
const publisherSelectSchema = createSelectSchema(publisher);
export const publisherInsertSchema = createInsertSchema(publisher, {
  name: (schema) => v.pipe(schema, v.minLength(4, 'Name must be at least 4 characters.')),
});
export const publisherUpdateSchema = createUpdateSchema(publisher, {
  name: (schema) => v.pipe(schema, v.minLength(4, 'Name must be at least 4 characters.')),
});

export const publisherWithTotalBooksSchema = v.object({
  ...publisherSelectSchema.entries,
  totalBooks: v.number(),
});

// DB
export type PublisherInsert = v.InferInput<typeof publisherInsertSchema>;
export type PublisherUpdate = v.InferInput<typeof publisherUpdateSchema>;

// Types
export type Publisher = typeof publisher.$inferSelect;
export type PublisherWithBook = v.InferOutput<typeof publisherWithTotalBooksSchema>;
