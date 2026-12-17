'use server';

import { SQL } from 'drizzle-orm';
import * as v from 'valibot';

import { bookRepository } from '@/repositories/book-repository';
import { bookService } from '@/services/book-service';
import { actionError } from '@/utils/action-response';
import { bookSchema } from '@/validations/book-validation';

import { getAuthors } from './author-action';
import { getGenres } from './genre-action';
import { getPublishers } from './publisher-action';

async function getBookStats() {
  return bookRepository.getStats();
}

async function getBookRead() {
  return bookService.getReadProgress();
}

async function getBookAction(options?: { limit?: number; where?: SQL; order?: SQL }) {
  return bookRepository.findAll(options);
}

async function getBookFormOptions() {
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

async function createBookAction(data: unknown) {
  const result = v.safeParse(bookSchema, data);
  if (!result.success) return actionError('Invalid input');
  return bookService.create(result.output);
}

async function updateBookAction(id: number, data: unknown) {
  const result = v.safeParse(bookSchema, data);
  if (!result.success) return actionError('Invalid input');
  return bookService.update(id, result.output);
}

async function deleteBookAction(id: number) {
  return bookService.delete(id);
}

async function setFavoriteStatus(id: number, status: boolean) {
  return await bookRepository.setFavorite(id, status);
}

export {
  createBookAction,
  updateBookAction,
  deleteBookAction,
  getBookAction,
  getBookStats,
  getBookRead,
  getBookFormOptions,
  setFavoriteStatus,
};
