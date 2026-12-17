import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setFavoriteStatus } from '@/actions/book-action';
import { Book } from '@/validations/book-validation';

export function useFavoriteBook() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: boolean }) => setFavoriteStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['books'] });
      const previousBooks = queryClient.getQueryData<Book[]>(['books']);
      queryClient.setQueryData<Book[]>(['books'], (old) =>
        old?.map((book) => (book.id === id ? { ...book, isFavorite: status } : book)),
      );

      return { previousBooks };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousBooks) queryClient.setQueryData(['books'], context.previousBooks);
    },
  });

  return {
    setFavorite: mutation.mutate,
    isPending: mutation.isPending,
  };
}
