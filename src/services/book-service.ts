import * as v from 'valibot';

import { bookRepository } from '@/repositories/book-repository';
import { actionError, actionSuccess } from '@/utils/action-response';
import { imageDelete, imageRenaming, imageSave } from '@/utils/image-service';
import { bookInsertSchema, bookSchema, bookUpdateSchema } from '@/validations/book-validation';

export const bookService = {
  async getReadProgress() {
    const currentBooks = await bookRepository.getCompletedCount();
    return {
      currentBooks,
      targetBooks: Number(process.env.TARGET_BOOKS) || 15,
    };
  },

  async create(data: v.InferOutput<typeof bookSchema>) {
    const image = data.coverImg;
    let filename: string | null = null;
    let savedFilename: string | null = null;

    try {
      // Generate filename.
      if (image instanceof File && image.size > 0) {
        filename = imageRenaming(image);
        if (!filename) return actionError('Unsupported image type.');
      } else if (typeof image === 'string') {
        filename = image;
      }

      // Validate database data.
      const parsed = v.safeParse(bookInsertSchema, {
        ...data,
        coverImg: filename,
      });
      if (!parsed.success) return actionError('Please enter valid input.');

      // Save image.
      if (image instanceof File && image.size > 0 && filename) {
        const result = await imageSave(image, filename);
        if (!result.success) return actionError(result.message);
        savedFilename = filename;
      }
      await bookRepository.create(parsed.output);
      return actionSuccess('Book added successfully.');
    } catch {
      // Clean up image if database insertion fails.
      if (savedFilename) await imageDelete(savedFilename);
      return actionError('Something went wrong. Please try again.');
    }
  },

  async update(id: number, data: v.InferOutput<typeof bookSchema>) {
    const image = data.coverImg;

    let coverImg = image;
    let savedFilename: string | null = null;

    try {
      const existingBook = await bookRepository.findById(id);
      if (!existingBook) return actionError('Book not found.');

      // Generate new filename
      if (image instanceof File && image.size > 0) {
        const filename = imageRenaming(image);
        if (!filename) return actionError('Unsupported image type.');
        coverImg = filename;

        // Save new image
        const result = await imageSave(image, filename);
        if (!result.success) return actionError(result.message);
        savedFilename = filename;
      }

      const parsed = v.safeParse(bookUpdateSchema, {
        ...data,
        coverImg,
      });
      if (!parsed.success) throw new Error('Invalid book update data.');

      const book = await bookRepository.update(id, parsed.output);
      if (!book) throw new Error('Failed to update book.');

      // Delete old image
      if (savedFilename && existingBook.coverImg && existingBook.coverImg !== savedFilename) {
        const deleted = await imageDelete(existingBook.coverImg);
        if (!deleted) console.error('Failed to delete old cover.');
      }

      return actionSuccess('Book updated successfully.');
    } catch {
      // Cleanup new image if update fails
      if (savedFilename) await imageDelete(savedFilename);
      return actionError('Failed to update book.');
    }
  },

  async delete(id: number) {
    try {
      const book = await bookRepository.findById(id);
      if (!book) return actionError('Book not found.');

      const deletedBook = await bookRepository.delete(id);
      if (!deletedBook) return actionError('Failed to delete book.');

      if (book.coverImg) await imageDelete(book.coverImg);
      return actionSuccess('Book deleted successfully.');
    } catch {
      return actionError('Failed to delete book.');
    }
  },
};
