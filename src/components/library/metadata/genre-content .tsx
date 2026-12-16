import { createGenreAction, getGenres } from '@/actions/genre-action';
import { MetadataFormDialog } from '@/components/library/metadata/metadata-form-dialog';
import { MetadataTable } from '@/components/library/metadata/table/metadata-table';
import { PageHeader } from '@/components/shared/page-header';

export async function GenreContent() {
  const genres = await getGenres();
  return (
    <>
      <PageHeader
        title="Genres"
        description="Manage your genre list."
        action={<MetadataFormDialog entityType="genres" onSubmitAction={createGenreAction} />}
      />
      <MetadataTable entityType="genres" initialData={genres} />
    </>
  );
}
