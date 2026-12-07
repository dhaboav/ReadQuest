import { Ref } from 'react';

import { BookFormInput, BookFormOutput } from '@/db/validators/book';

export interface BookFormDialogRef {
  openDialog: () => void;
}

export interface BookFormDialogProps {
  ref?: Ref<BookFormDialogRef>;
  initialData?: BookFormInput;
  showIcon?: boolean;
  onSubmitAction: (values: BookFormOutput) => Promise<{ success?: boolean; message?: string }>;
}

export const BOOK_STATUS = [
  { label: 'Select a status', value: null },
  { label: 'Plan to Read', value: 'want' },
  { label: 'Reading', value: 'reading' },
  { label: 'Completed', value: 'completed' },
];
