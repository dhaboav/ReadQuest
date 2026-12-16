import { defineRelations } from 'drizzle-orm';

import { author, book, genre, publisher } from './schema';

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
