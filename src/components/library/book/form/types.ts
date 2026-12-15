import { Ref } from 'react';
import { InferInput, InferOutput } from 'valibot';

import { bookSchema } from '@/validations/book-validation';

export interface BookFormDialogRef {
  openDialog: () => void;
}

export interface BookFormDialogProps {
  ref?: Ref<BookFormDialogRef>;
  initialData?: InferInput<typeof bookSchema>;
  showIcon?: boolean;
  onSubmitAction: (
    values: InferOutput<typeof bookSchema>,
  ) => Promise<{ success?: boolean; message?: string }>;
}

export const BOOK_STATUS = [
  { label: 'Select a status', value: null },
  { label: 'Plan to Read', value: 'want' },
  { label: 'Reading', value: 'reading' },
  { label: 'Completed', value: 'completed' },
];
