'use server';

import { SQL, count, eq, getTableColumns, sql, sum } from 'drizzle-orm';
import { InferInput, safeParse } from 'valibot';

import { db } from '@/db/drizzle';
import { author, book, genre, publisher } from '@/db/schema';
import { Book, bookInsertSchema, bookSchema, bookUpdateSchema } from '@/db/validators/book';
import { imageDelete, imageRenaming, imageSave } from '@/utils/image-service';

const { authorId, genreId, publisherId, ...bookColumns } = getTableColumns(book);

export async function getBookStats() {
  const [stats] = await db
    .select({
      totalBooks: count(),
      readingBooks: sum(sql<number>`CASE WHEN ${book.bookStatus} = 'reading' THEN 1 ELSE 0 END`),
      completedBooks: sum(
        sql<number>`CASE WHEN ${book.bookStatus} = 'completed' THEN 1 ELSE 0 END`,
      ),
      unreadBooks: sum(
        sql<number>`CASE WHEN ${book.bookStatus} = 'want' OR ${book.bookStatus} IS NULL THEN 1 ELSE 0 END`,
      ),
    })
    .from(book);

  return stats;
}

export async function getBookRead() {
  const [result] = await db
    .select({
      currentBooks: count(),
    })
    .from(book)
    .where(eq(book.bookStatus, 'completed'));

  return {
    currentBooks: result.currentBooks,
    targetBooks: Number(process.env.TARGET_BOOKS) || 15,
  };
}

export async function getBooks(options?: {
  limit?: number;
  where?: SQL;
  order?: SQL;
}): Promise<Book[]> {
  const { limit, where, order } = options ?? {};

  let query = db
    .select()
    .from(book)
    .innerJoin(genre, eq(genreId, genre.id))
    .innerJoin(author, eq(authorId, author.id))
    .innerJoin(publisher, eq(publisherId, publisher.id))
    .$dynamic();

  if (where) {
    query = query.where(where);
  }

  if (limit) {
    query = query.limit(limit);
  }

  if (order) {
    query = query.orderBy(order);
  }

  const result = await query;

  return result.map(({ book: { ...book }, ...relations }) => ({
    ...book,
    ...relations,
  }));
}

export async function getBookById(bookId: number) {
  const [result] = await db
    .select({
      ...bookColumns,
      authorName: author.name,
      genreName: genre.name,
      publisherName: publisher.name,
    })
    .from(book)
    .innerJoin(author, eq(authorId, author.id))
    .innerJoin(genre, eq(genreId, genre.id))
    .innerJoin(publisher, eq(publisherId, publisher.id))
    .where(eq(book.id, bookId));

  return { data: result ?? null };
}

export async function addBook(bookFormData: InferInput<typeof bookSchema>) {
  const image = bookFormData.coverImg;
  let filename: string | null = null;
  let savedFilename: string | null = null;

  // Generate filename
  if (image instanceof File && image.size > 0) {
    filename = imageRenaming(image);
  } else if (typeof image === 'string') {
    filename = image;
  }

  const parsed = safeParse(bookInsertSchema, {
    ...bookFormData,
    coverImg: filename,
  });
  if (!parsed.success) return { success: false, message: 'Please enter a valid input.' };

  try {
    // Saved file first
    if (image instanceof File && image.size > 0 && filename) {
      const result = await imageSave(image, filename);
      if (!result.success) return { success: false, message: result.message };
      savedFilename = filename;
    }

    await db.insert(book).values(parsed.output);
    return { success: true, message: 'Book added successfully.' };
  } catch (error) {
    // In case of error deleted saved img
    if (savedFilename) {
      const deleted = await imageDelete(savedFilename);
      if (!deleted) console.error('Image cleanup failed:', savedFilename);
    }

    console.error('Failed to add book:', error);
    return {
      success: false,
      message: 'Something went wrong. Please try again.',
    };
  }
}

export async function updateBook(id: number, bookFormData: InferInput<typeof bookSchema>) {
  const image = bookFormData.coverImg;
  let coverImg = image;
  let newFilename: string | null = null;

  /// Generate filename in case of book cover update
  if (image instanceof File && image.size > 0) {
    newFilename = imageRenaming(image);

    if (!newFilename) {
      return { success: false, message: 'Unsupported image type.' };
    }
    coverImg = newFilename;
  }

  const parsed = safeParse(bookUpdateSchema, {
    ...bookFormData,
    coverImg,
  });

  if (!parsed.success) {
    return { success: false, message: 'Please enter a valid input.' };
  }

  let savedFilename: string | null = null;

  try {
    const [existingBook] = await db
      .select({ coverImg: book.coverImg })
      .from(book)
      .where(eq(book.id, id))
      .limit(1);

    if (!existingBook) {
      return { success: false, message: 'Book not found.' };
    }

    // Saved newest book cover
    if (image instanceof File && image.size > 0 && newFilename) {
      const result = await imageSave(image, newFilename);

      if (!result.success) {
        return { success: false, message: result.message };
      }
      savedFilename = newFilename;
    }

    await db.update(book).set(parsed.output).where(eq(book.id, id));

    // Automatic deleted old one when db success
    if (savedFilename && existingBook.coverImg && existingBook.coverImg !== savedFilename) {
      const deleted = await imageDelete(existingBook.coverImg);

      if (!deleted) {
        console.error('Failed to delete old cover:', existingBook.coverImg);
      }
    }

    return { success: true, message: 'Book updated successfully.' };
  } catch (error) {
    // In case of error deleted saved img
    if (savedFilename) {
      const deleted = await imageDelete(savedFilename);
      if (!deleted) console.error('Failed to clean up new cover:', savedFilename);
    }
    console.error('Failed to update book:', error);
    return { success: false, message: 'Failed to update book.' };
  }
}

export async function deleteBook(id: number) {
  try {
    const [existingBook] = await db
      .select({ coverImg: book.coverImg })
      .from(book)
      .where(eq(book.id, id))
      .limit(1);

    if (!existingBook) {
      return { success: false, message: 'Book not found.' };
    }
    await db.delete(book).where(eq(book.id, id));

    // Delete book cover.
    if (existingBook.coverImg) {
      const deleted = await imageDelete(existingBook.coverImg);

      if (!deleted) {
        console.error('Failed to delete cover image:', existingBook.coverImg);
      }
    }
    return { success: true, message: 'Book deleted successfully.' };
  } catch (error) {
    console.error('Failed to delete book:', error);
    return { success: false, message: 'Failed to delete book.' };
  }
}
