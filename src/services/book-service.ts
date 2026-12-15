import * as v from 'valibot';

import { bookRepository } from '@/repositories/book-repository';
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

        if (!filename) {
          return { success: false, message: 'Unsupported image type.' };
        }
      } else if (typeof image === 'string') {
        filename = image;
      }

      // Validate database data.
      const parsed = v.safeParse(bookInsertSchema, {
        ...data,
        coverImg: filename,
      });

      if (!parsed.success) {
        return { success: false, message: 'Please enter valid input.' };
      }

      // Save image.
      if (image instanceof File && image.size > 0 && filename) {
        const result = await imageSave(image, filename);

        if (!result.success) {
          return { success: false, message: result.message };
        }

        savedFilename = filename;
      }

      await bookRepository.create(parsed.output);
      return { success: true, message: 'Book added successfully.' };
    } catch (error) {
      // Clean up image if database insertion fails.
      if (savedFilename) {
        await imageDelete(savedFilename);
      }

      console.error('Failed to add book:', error);

      return {
        success: false,
        message: 'Something went wrong. Please try again.',
      };
    }
  },

  async update(id: number, data: v.InferOutput<typeof bookSchema>) {
    const image = data.coverImg;

    let coverImg = image;
    let savedFilename: string | null = null;

    try {
      const existingBook = await bookRepository.findById(id);
      if (!existingBook) {
        return { success: false, message: 'Book not found.' };
      }

      // Generate new filename
      if (image instanceof File && image.size > 0) {
        const filename = imageRenaming(image);

        if (!filename) {
          return {
            success: false,
            message: 'Unsupported image type.',
          };
        }

        coverImg = filename;

        // Save new image
        const result = await imageSave(image, filename);

        if (!result.success) {
          return { success: false, message: result.message };
        }

        savedFilename = filename;
      }

      const parsed = v.safeParse(bookUpdateSchema, {
        ...data,
        coverImg,
      });

      if (!parsed.success) {
        throw new Error('Invalid book update data.');
      }

      const book = await bookRepository.update(id, parsed.output);

      if (!book) {
        throw new Error('Failed to update book.');
      }

      // Delete old image
      if (savedFilename && existingBook.coverImg && existingBook.coverImg !== savedFilename) {
        const deleted = await imageDelete(existingBook.coverImg);

        if (!deleted) {
          console.error('Failed to delete old cover.');
        }
      }

      return {
        success: true,
        message: 'Book updated successfully.',
      };
    } catch (error) {
      // Cleanup new image if update fails
      if (savedFilename) {
        await imageDelete(savedFilename);
      }

      console.error('Failed to update book:', error);

      return {
        success: false,
        message: 'Failed to update book.',
      };
    }
  },

  async delete(id: number) {
    try {
      const book = await bookRepository.findById(id);

      if (!book) {
        return { success: false, message: 'Book not found.' };
      }

      const deletedBook = await bookRepository.delete(id);

      if (!deletedBook) {
        return { success: false, message: 'Failed to delete book.' };
      }

      if (book.coverImg) {
        await imageDelete(book.coverImg);
      }

      return { success: true, message: 'Book deleted successfully.' };
    } catch (error) {
      console.error('Failed to delete book:', error);
      return { success: false, message: 'Failed to delete book.' };
    }
  },
};
