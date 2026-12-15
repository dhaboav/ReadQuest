'use server';

import { SQL } from 'drizzle-orm';
import * as v from 'valibot';

import { bookRepository } from '@/repositories/book-repository';
import { bookService } from '@/services/book-service';
import { bookSchema } from '@/validations/book-validation';

async function getBookStats() {
  return bookRepository.getStats();
}

async function getBookRead() {
  return bookService.getReadProgress();
}

async function getBookAction(options?: { limit?: number; where?: SQL; order?: SQL }) {
  return bookRepository.findAll(options);
}

async function createBookAction(data: unknown) {
  const result = v.safeParse(bookSchema, data);
  if (!result.success) {
    return {
      success: false,
      message: 'Please enter valid input.',
    };
  }
  return bookService.create(result.output);
}

async function updateBookAction(id: number, data: unknown) {
  const result = v.safeParse(bookSchema, data);
  if (!result.success) {
    return {
      success: false,
      message: 'Please enter valid input.',
    };
  }
  return bookService.update(id, result.output);
}

async function deleteBookAction(id: number) {
  return bookService.delete(id);
}

export {
  createBookAction,
  updateBookAction,
  deleteBookAction,
  getBookAction,
  getBookStats,
  getBookRead,
};
