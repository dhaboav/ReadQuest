'use server';

import { getAuthors } from '@/db/crud/author';
import { getGenres } from '@/db/crud/genre';
import { getPublishers } from '@/db/crud/publisher';

export async function getBookFormOptions() {
  const [genres, authors, publishers] = await Promise.all([
    getGenres(),
    getAuthors(),
    getPublishers(),
  ]);

  return {
    genreOptions: genres.map(({ id, name }) => ({
      value: id,
      label: name,
    })),
    authorOptions: authors.map(({ id, name }) => ({
      value: id,
      label: name,
    })),
    publisherOptions: publishers.map(({ id, name }) => ({
      value: id,
      label: name,
    })),
  };
}
