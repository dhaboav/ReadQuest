import { createColumnHelper } from '@tanstack/react-table';

import { MetadataFormDialog } from '@/components/library/metadata/metadata-form-dialog';
import type { EntityType, MetadataItemTotalBook } from '@/components/library/metadata/types';
import { DataTableFeatures } from '@/components/library/table-features';
import { DeleteDialog } from '@/components/shared/delete-dialog';
import { deleteAuthor, updateAuthor } from '@/db/crud/author';
import { deleteGenre, updateGenre } from '@/db/crud/genre';
import { deletePublisher, updatePublisher } from '@/db/crud/publisher';

const columnHelper = createColumnHelper<DataTableFeatures, MetadataItemTotalBook>();

const actionMap = {
  authors: {
    update: updateAuthor,
    delete: deleteAuthor,
  },
  genres: {
    update: updateGenre,
    delete: deleteGenre,
  },
  publishers: {
    update: updatePublisher,
    delete: deletePublisher,
  },
};

export function createColumns({ entityType }: { entityType: EntityType }) {
  const updateAction = actionMap[entityType].update;
  const deleteAction = actionMap[entityType].delete;
  return columnHelper.columns([
    columnHelper.accessor('name', {
      header: () => <div className="px-6">BOOKS</div>,
      cell: ({ getValue }) => <div className="px-6">{getValue()}</div>,
    }),
    columnHelper.accessor('totalBooks', {
      header: () => <div className="text-center">BOOKS</div>,
      enableGlobalFilter: false,
      cell: ({ getValue }) => <div className="text-center">{getValue()}</div>,
    }),
    columnHelper.display({
      id: 'actions',
      header: 'ACTIONS',
      enableGlobalFilter: false,
      cell: ({ row }) => {
        const { id, name } = row.original;
        return (
          <div className="flex items-center gap-2">
            <MetadataFormDialog
              initialData={{ name }}
              entityType={entityType}
              onSubmitAction={(values) => updateAction(id, values)}
            />

            <DeleteDialog
              showIcon={true}
              entityType={entityType}
              onDeleteAction={() => deleteAction(id)}
              queryKey={[entityType]}
            />
          </div>
        );
      },
    }),
  ]);
}
