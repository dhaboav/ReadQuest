import { createColumnHelper } from '@tanstack/react-table';

import { deleteAuthorAction, updateAuthorAction } from '@/actions/author-action';
import { deleteGenreAction, updateGenreAction } from '@/actions/genre-action';
import { deletePublisherAction, updatePublisherAction } from '@/actions/publisher-action';
import { MetadataFormDialog } from '@/components/library/metadata/metadata-form-dialog';
import type { EntityType, MetadataItemTotalBook } from '@/components/library/metadata/types';
import { DataTableFeatures } from '@/components/library/table-features';
import { DeleteDialog } from '@/components/shared/delete-dialog';

const columnHelper = createColumnHelper<DataTableFeatures, MetadataItemTotalBook>();

const actionMap = {
  authors: {
    update: updateAuthorAction,
    delete: deleteAuthorAction,
  },
  genres: {
    update: updateGenreAction,
    delete: deleteGenreAction,
  },
  publishers: {
    update: updatePublisherAction,
    delete: deletePublisherAction,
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
