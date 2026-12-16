import { count, eq, getTableColumns } from 'drizzle-orm';
import * as v from 'valibot';

import { db } from '@/db/drizzle';
import { book, genre as genres } from '@/db/schema';
import { genreInsertSchema, genreUpdateSchema } from '@/validations/genre-validation';

export const genreRepository = {
  async create(data: v.InferOutput<typeof genreInsertSchema>) {
    const [genre] = await db.insert(genres).values(data).returning();
    return genre ?? null;
  },

  async read() {
    return db
      .select({
        ...getTableColumns(genres),
        totalBooks: count(book.id),
      })
      .from(genres)
      .leftJoin(book, eq(book.genreId, genres.id))
      .groupBy(genres.id);
  },

  async update(id: number, data: v.InferOutput<typeof genreUpdateSchema>) {
    const [genre] = await db.update(genres).set(data).where(eq(genres.id, id)).returning();
    return genre ?? null;
  },

  async delete(id: number) {
    const [genre] = await db.delete(genres).where(eq(genres.id, id)).returning();
    return genre ?? null;
  },
};
