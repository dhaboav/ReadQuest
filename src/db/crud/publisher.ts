'use server';

import { count, eq } from 'drizzle-orm';
import { InferInput, safeParse } from 'valibot';

import { db } from '@/db/drizzle';
import { book, publisher } from '@/db/schema';
import { publisherInsertSchema, publisherUpdateSchema } from '@/db/validators/publisher';

export async function getPublishers() {
  return await db
    .select({
      id: publisher.id,
      name: publisher.name,
      totalBooks: count(book.id),
    })
    .from(publisher)
    .leftJoin(book, eq(book.publisherId, publisher.id))
    .groupBy(publisher.id);
}

export async function addPublisher(data: InferInput<typeof publisherInsertSchema>) {
  const parsed = safeParse(publisherInsertSchema, data);
  if (!parsed.success) {
    return { success: false, message: 'Please enter a valid input.' };
  }

  try {
    await db.insert(publisher).values(parsed.output);

    return { success: true, message: 'Publisher added successfully.' };
  } catch (error) {
    console.error('Database error:', error);
    return { success: false, message: 'Something went wrong. Please try again.' };
  }
}

export async function updatePublisher(id: number, data: InferInput<typeof publisherUpdateSchema>) {
  const parsed = safeParse(publisherUpdateSchema, data);
  if (!parsed.success) {
    return { success: false, message: 'Please enter a valid input.' };
  }

  try {
    await db.update(publisher).set(parsed.output).where(eq(publisher.id, id));

    return { success: true, message: 'Publisher updated successfully.' };
  } catch (error) {
    console.error('Database error:', error);
    return { success: false, message: 'Failed to update publisher.' };
  }
}

export async function deletePublisher(id: number) {
  try {
    await db.delete(publisher).where(eq(publisher.id, id));
    return { success: true, message: 'Publisher deleted successfully.' };
  } catch {
    return { success: false, message: 'Failed to delete publisher.' };
  }
}
