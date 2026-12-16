import { count, eq, getTableColumns } from 'drizzle-orm';
import * as v from 'valibot';

import { db } from '@/db/drizzle';
import { author as authors, book } from '@/db/schema';
import { authorInsertSchema, authorUpdateSchema } from '@/validations/author-validation';

export const authorRepository = {
  async create(data: v.InferOutput<typeof authorInsertSchema>) {
    const [author] = await db.insert(authors).values(data).returning();
    return author ?? null;
  },

  async read() {
    return db
      .select({
        ...getTableColumns(authors),
        totalBooks: count(book.id),
      })
      .from(authors)
      .leftJoin(book, eq(book.authorId, authors.id))
      .groupBy(authors.id);
  },

  async update(id: number, data: v.InferOutput<typeof authorUpdateSchema>) {
    const [author] = await db.update(authors).set(data).where(eq(authors.id, id)).returning();
    return author ?? null;
  },

  async delete(id: number) {
    const [author] = await db.delete(authors).where(eq(authors.id, id)).returning();
    return author ?? null;
  },
};
