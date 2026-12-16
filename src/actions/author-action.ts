'use server';

import * as v from 'valibot';

import { authorRepository } from '@/repositories/author-repository';
import { actionError, actionSuccess } from '@/utils/action-response';
import { authorInsertSchema, authorUpdateSchema } from '@/validations/author-validation';

async function getAuthors() {
  return authorRepository.read();
}

async function createAuthorAction(data: unknown) {
  const result = v.safeParse(authorInsertSchema, data);
  if (!result.success) return actionError('Invalid Input');

  try {
    const author = await authorRepository.create(result.output);
    if (!author) return actionError('Failed to add author');
    return actionSuccess('Author added successfully');
  } catch {
    return actionError('Something went wrong. Please try again.');
  }
}

async function updateAuthorAction(id: number, data: unknown) {
  const result = v.safeParse(authorUpdateSchema, data);
  if (!result.success) return actionError('Invalid Input');

  try {
    const author = await authorRepository.update(id, result.output);
    if (!author) return actionError('Author not found');
    return actionSuccess('Author updated successfully');
  } catch (error) {
    console.error('Database error:', error);
    return actionError('Failed to update author');
  }
}

async function deleteAuthorAction(id: number) {
  try {
    const author = await authorRepository.delete(id);
    if (!author) return actionError('Author not found');
    return actionSuccess('Author deleted successfully');
  } catch {
    return actionError('Failed to delete author.');
  }
}

export { getAuthors, createAuthorAction, updateAuthorAction, deleteAuthorAction };
