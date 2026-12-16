import { createAuthorAction } from '@/actions/author-action';
import { MetadataFormDialog } from '@/components/library/metadata/metadata-form-dialog';
import { MetadataTable } from '@/components/library/metadata/table/metadata-table';
import { PageHeader } from '@/components/shared/page-header';
import { authorRepository } from '@/repositories/author-repository';

export async function AuthorContent() {
  const authors = await authorRepository.read();
  return (
    <>
      <PageHeader
        title="Authors"
        description="Manage your author list."
        action={<MetadataFormDialog entityType="authors" onSubmitAction={createAuthorAction} />}
      />
      <MetadataTable entityType="authors" initialData={authors} />
    </>
  );
}
