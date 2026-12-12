import { SubmitHandler, getInput, reset, useForm } from '@formisch/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { InferInput } from 'valibot';

import { toast } from '@/components/ui/toast';
import { bookSchema } from '@/db/validators/book';

import { getBookFormOptions } from './actions';
import { BookFormDialogProps } from './types';

const CURRENT_YEAR = new Date().getFullYear();
interface OptionItem {
  value: number;
  label: string;
}

interface UseBookFormProps {
  initialData?: InferInput<typeof bookSchema>;
  onSubmitAction: BookFormDialogProps['onSubmitAction'];
  onSuccess: () => void;
}

export function useBookForm({ initialData, onSubmitAction, onSuccess }: UseBookFormProps) {
  const [authorOptions, setAuthorOptions] = useState<OptionItem[]>([]);
  const [genreOptions, setGenreOptions] = useState<OptionItem[]>([]);
  const [publisherOptions, setPublisherOptions] = useState<OptionItem[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [optionsLoaded, setOptionsLoaded] = useState(false);
  const [open, setOpen] = useState(false);

  const isEditing = Boolean(initialData);
  const formActionTitle = isEditing ? 'Update' : 'Add';
  const formHtmlId = `${formActionTitle.toLowerCase()}-book-form`;

  const form = useForm({
    schema: bookSchema,
    initialInput: {
      title: initialData?.title ?? '',
      isbn: initialData?.isbn ?? '',
      coverImg: initialData?.coverImg ? `/img-data/${initialData.coverImg}` : '',
      authorId: initialData?.authorId,
      genreId: initialData?.genreId,
      totalPages: initialData?.totalPages ?? 1,
      publisherId: initialData?.publisherId,
      publishedYear: initialData?.publishedYear ?? CURRENT_YEAR,
      language: initialData?.language ?? '',
      bookStatus: initialData?.bookStatus ?? null,
      currentPage: initialData?.currentPage ?? null,
      description: initialData?.description ?? '',
    },
  });

  const bookStatus = getInput(form, { path: ['bookStatus'] });

  async function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);

    if (!nextOpen || optionsLoaded || isLoadingOptions) return;

    setIsLoadingOptions(true);

    try {
      const options = await getBookFormOptions();

      setAuthorOptions(options.authorOptions);
      setGenreOptions(options.genreOptions);
      setPublisherOptions(options.publisherOptions);
      setOptionsLoaded(true);
    } catch (error) {
      console.error(error);

      toast.add({
        type: 'error',
        description: 'Failed to load authors, genres and publishers.',
      });
    } finally {
      setIsLoadingOptions(false);
    }
  }

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: onSubmitAction,
    onSuccess: (response) => {
      if (response.success) {
        queryClient.invalidateQueries({ queryKey: ['books'] });
      }
    },
  });

  const handleFormSubmit: SubmitHandler<typeof bookSchema> = async (values) => {
    try {
      const payload = {
        ...values,
        ...((values.bookStatus === 'completed' ||
          (values.currentPage != null && values.currentPage === values.totalPages)) && {
          bookStatus: 'completed',
          currentPage: values.totalPages,
        }),
      };

      const response = await mutation.mutateAsync(payload);
      toast.add({
        type: response.success ? 'success' : 'error',
        description:
          response.message || (response.success ? 'Success saving book.' : 'Failed saving book.'),
      });

      if (!response.success) return;

      onSuccess();

      if (isEditing) {
        reset(form, { initialInput: values });
      } else {
        reset(form);
      }
    } catch (error) {
      console.error(error);

      toast.add({
        type: 'error',
        description: 'An unexpected system error occurred.',
      });
    }
  };

  return {
    open,
    setOpen,
    handleOpenChange,
    isEditing,
    formActionTitle,
    formHtmlId,
    form,
    bookStatus,
    authorOptions,
    genreOptions,
    publisherOptions,
    isLoadingOptions,
    handleFormSubmit,
  };
}
