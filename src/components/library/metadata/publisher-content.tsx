import { createPublisherAction, getPublishers } from '@/actions/publisher-action';
import { MetadataFormDialog } from '@/components/library/metadata/metadata-form-dialog';
import { MetadataTable } from '@/components/library/metadata/table/metadata-table';
import { PageHeader } from '@/components/shared/page-header';

export async function PublisherContent() {
  const publishers = await getPublishers();
  return (
    <>
      <PageHeader
        title="Publisher"
        description="Manage your publisher list."
        action={
          <MetadataFormDialog entityType="publishers" onSubmitAction={createPublisherAction} />
        }
      />
      <MetadataTable entityType="publishers" initialData={publishers} />
    </>
  );
}
