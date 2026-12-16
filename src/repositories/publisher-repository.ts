import { count, eq, getTableColumns } from 'drizzle-orm';
import * as v from 'valibot';

import { db } from '@/db/drizzle';
import { book, publisher as publishers } from '@/db/schema';
import { publisherInsertSchema, publisherUpdateSchema } from '@/validations/publisher-validation';

export const publisherRepository = {
  async create(data: v.InferOutput<typeof publisherInsertSchema>) {
    const [publisher] = await db.insert(publishers).values(data).returning();
    return publisher ?? null;
  },

  async read() {
    return db
      .select({
        ...getTableColumns(publishers),
        totalBooks: count(book.id),
      })
      .from(publishers)
      .leftJoin(book, eq(book.publisherId, publishers.id))
      .groupBy(publishers.id);
  },

  async update(id: number, data: v.InferOutput<typeof publisherUpdateSchema>) {
    const [publisher] = await db
      .update(publishers)
      .set(data)
      .where(eq(publishers.id, id))
      .returning();
    return publisher ?? null;
  },

  async delete(id: number) {
    const [publisher] = await db.delete(publishers).where(eq(publishers.id, id)).returning();
    return publisher ?? null;
  },
};
