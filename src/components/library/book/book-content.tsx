import { createBookAction, getBookAction } from '@/actions/book-action';
import { BookFormDialog } from '@/components/library/book/form/book-form-dialog';
import { BookTable } from '@/components/library/book/table/book-table';
import { PageHeader } from '@/components/shared/page-header';

export async function BookContent() {
  const books = await getBookAction();
  return (
    <>
      <PageHeader
        title="Books"
        description="Manage your book list."
        action={<BookFormDialog onSubmitAction={createBookAction} showIcon={true} />}
      />

      <BookTable initialData={books} />
    </>
  );
}
