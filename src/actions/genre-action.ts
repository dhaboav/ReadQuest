'use server';

import * as v from 'valibot';

import { genreRepository } from '@/repositories/genre-repository';
import { actionError, actionSuccess } from '@/utils/action-response';
import { genreInsertSchema, genreUpdateSchema } from '@/validations/genre-validation';

async function getGenres() {
  return genreRepository.read();
}

async function createGenreAction(data: unknown) {
  const result = v.safeParse(genreInsertSchema, data);
  if (!result.success) return actionError('Invalid Input');

  try {
    const genre = await genreRepository.create(result.output);
    if (!genre) return actionError('Failed to add genre');
    return actionSuccess('Genre added successfully');
  } catch {
    return actionError('Something went wrong. Please try again.');
  }
}

async function updateGenreAction(id: number, data: unknown) {
  const result = v.safeParse(genreUpdateSchema, data);
  if (!result.success) return actionError('Invalid Input');

  try {
    const genre = await genreRepository.update(id, result.output);
    if (!genre) return actionError('Genre not found');
    return actionSuccess('Genre updated successfully');
  } catch (error) {
    console.error('Database error:', error);
    return actionError('Failed to update genre');
  }
}

async function deleteGenreAction(id: number) {
  try {
    const Genre = await genreRepository.delete(id);
    if (!Genre) return actionError('Genre not found');
    return actionSuccess('Genre deleted successfully');
  } catch {
    return actionError('Failed to delete genre.');
  }
}

export { getGenres, createGenreAction, updateGenreAction, deleteGenreAction };
