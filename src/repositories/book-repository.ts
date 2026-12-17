import { SQL, count, eq, getTableColumns, sql, sum } from 'drizzle-orm';

import { db } from '@/db/drizzle';
import { author, book as books, genre, publisher } from '@/db/schema';
import { CreateBookDTO, UpdateBookDTO } from '@/validations/book-validation';

export const bookRepository = {
  async findById(id: number) {
    const [book] = await db.select().from(books).where(eq(books.id, id)).limit(1);
    return book ?? null;
  },

  async findCoverById(id: number) {
    const [book] = await db
      .select({ coverImg: books.coverImg })
      .from(books)
      .where(eq(books.id, id))
      .limit(1);

    return book ?? null;
  },

  async findAll(options?: { limit?: number; where?: SQL; order?: SQL }) {
    const { limit, where, order } = options ?? {};

    let query = db
      .select()
      .from(books)
      .innerJoin(genre, eq(genreId, genre.id))
      .innerJoin(author, eq(authorId, author.id))
      .innerJoin(publisher, eq(publisherId, publisher.id))
      .$dynamic();

    if (where) query = query.where(where);
    if (limit) query = query.limit(limit);
    if (order) query = query.orderBy(order);

    const result = await query;

    return result.map(({ book, ...relations }) => ({
      ...book,
      ...relations,
    }));
  },

  async create(data: CreateBookDTO) {
    const [book] = await db.insert(books).values(data).returning();
    return book ?? null;
  },

  async update(id: number, data: UpdateBookDTO) {
    const [book] = await db.update(books).set(data).where(eq(books.id, id)).returning();
    return book ?? null;
  },

  async delete(id: number) {
    const [book] = await db.delete(books).where(eq(books.id, id)).returning();
    return book ?? null;
  },

  async getStats() {
    const [result] = await db
      .select({
        totalBooks: count(),
        readingBooks: sum(sql<number>`CASE WHEN ${books.bookStatus} = 'reading' THEN 1 ELSE 0 END`),
        completedBooks: sum(
          sql<number>`CASE WHEN ${books.bookStatus} = 'completed' THEN 1 ELSE 0 END`,
        ),
        unreadBooks: sum(
          sql<number>`CASE WHEN ${books.bookStatus} = 'want' OR ${books.bookStatus} IS NULL THEN 1 ELSE 0 END`,
        ),
      })
      .from(books);

    return result;
  },

  async getCompletedCount() {
    const [result] = await db
      .select({ currentBooks: count() })
      .from(books)
      .where(eq(books.bookStatus, 'completed'));

    return result.currentBooks;
  },

  async setFavorite(id: number, status: boolean): Promise<boolean> {
    const result = await db
      .update(books)
      .set({ isFavorite: status })
      .where(eq(books.id, id))
      .returning({ id: books.id });

    return result.length > 0;
  },
};

// Helper
const { authorId, genreId, publisherId } = getTableColumns(books);
