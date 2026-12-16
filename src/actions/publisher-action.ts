'use server';

import * as v from 'valibot';

import { publisherRepository } from '@/repositories/publisher-repository';
import { actionError, actionSuccess } from '@/utils/action-response';
import { publisherInsertSchema, publisherUpdateSchema } from '@/validations/publisher-validation';

async function getPublishers() {
  return publisherRepository.read();
}

async function createPublisherAction(data: unknown) {
  const result = v.safeParse(publisherInsertSchema, data);
  if (!result.success) return actionError('Invalid Input');

  try {
    const publisher = await publisherRepository.create(result.output);
    if (!publisher) return actionError('Failed to add publisher');
    return actionSuccess('Genre added successfully');
  } catch {
    return actionError('Something went wrong. Please try again.');
  }
}

async function updatePublisherAction(id: number, data: unknown) {
  const result = v.safeParse(publisherUpdateSchema, data);
  if (!result.success) return actionError('Invalid Input');

  try {
    const publisher = await publisherRepository.update(id, result.output);
    if (!publisher) return actionError('Publisher not found');
    return actionSuccess('Publisher updated successfully');
  } catch (error) {
    console.error('Database error:', error);
    return actionError('Failed to update publisher');
  }
}

async function deletePublisherAction(id: number) {
  try {
    const publisher = await publisherRepository.delete(id);
    if (!publisher) return actionError('Publisher not found');
    return actionSuccess('Publisher deleted successfully');
  } catch {
    return actionError('Failed to delete publisher.');
  }
}

export { getPublishers, createPublisherAction, updatePublisherAction, deletePublisherAction };
