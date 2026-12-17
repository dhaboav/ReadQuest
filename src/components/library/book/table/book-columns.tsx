import { createColumnHelper } from '@tanstack/react-table';

import { DataTableFeatures } from '@/components/library/table-features';
import { Book } from '@/validations/book-validation';

const columnHelper = createColumnHelper<DataTableFeatures, Book>();
export const columns = columnHelper.columns([
  columnHelper.accessor('title', {
    id: 'title',
  }),
  columnHelper.accessor('author.name', {
    id: 'author.name',
  }),
  columnHelper.accessor('genre.name', {
    id: 'genre.name',
  }),
  columnHelper.accessor('isbn', {
    id: 'isbn',
  }),
  columnHelper.accessor('publisher.name', {
    id: 'publisher.name',
  }),
  columnHelper.accessor('bookStatus', {
    id: 'bookStatus',
  }),
  columnHelper.accessor('isFavorite', {
    id: 'isFavorite',
    filterFn: (row, columnId, filterValue) => row.getValue<boolean>(columnId) === filterValue,
  }),
  columnHelper.accessor('createdAt', {
    id: 'createdAt',
    sortFn: 'datetime',
  }),
]);
