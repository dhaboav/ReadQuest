import { cn } from 'cn';
import { EllipsisVerticalIcon, EyeIcon, PencilIcon, StarIcon, TrashIcon } from 'lucide-react';
import { useRef, useState } from 'react';

import { deleteBookAction, updateBookAction } from '@/actions/book-action';
import { BookCover } from '@/components/library/book/book-cover';
import { BookDetail, BookDetailRef } from '@/components/library/book/book-detail';
import { BookFormDialog } from '@/components/library/book/form/book-form-dialog';
import { BookFormDialogRef } from '@/components/library/book/form/types';
import { DeleteDialog } from '@/components/shared/delete-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Book } from '@/validations/book-validation';

import { useFavoriteBook } from '../use-favorite-book';

const statusStyles = {
  reading: 'bg-blue-500/10 text-blue-500',
  completed: 'bg-green-500/10 text-green-500',
  want: 'bg-yellow-500/10 text-yellow-500',
} as const;

type BookStatus = keyof typeof statusStyles;

export function BookCard({ book }: { book: Book }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { setFavorite, isPending } = useFavoriteBook();
  const detailDialogRef = useRef<BookDetailRef>(null);
  const editDialogRef = useRef<BookFormDialogRef>(null);

  const pagesPercentage =
    book.totalPages > 0 ? Math.round(((book.currentPage ?? 0) / book.totalPages) * 100) : 0;

  return (
    <>
      <BookFormDialog
        ref={editDialogRef}
        initialData={{
          ...book,
          authorId: book.author.id,
          genreId: book.genre.id,
          publisherId: book.publisher.id,
        }}
        onSubmitAction={(values) => updateBookAction(book.id, values)}
      />
      <BookDetail ref={detailDialogRef} book={book} />
      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        entityType="Book"
        onDeleteAction={() => deleteBookAction(book.id)}
        queryKey={['books']}
      />

      <article className="border-ring hover:border-primary flex flex-col justify-between rounded-lg border p-3">
        <div className="bg-surface relative aspect-2/3 w-full overflow-hidden rounded-lg">
          <BookCover image={book.coverImg} />
          {book.bookStatus && (
            <Badge
              className={cn(
                'bg-surface! absolute top-2 left-2 rounded-full px-2 py-0.5 text-xs font-medium',
                statusStyles[book.bookStatus as BookStatus],
              )}
            >
              {book.bookStatus}
            </Badge>
          )}
          <div className="absolute top-2 right-2">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label="More Options"
                    className="border-ring bg-surface/60 text-foreground hover:bg-surface/80 hover:text-primary backdrop-blur-md"
                  >
                    <EllipsisVerticalIcon />
                  </Button>
                }
              />

              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  disabled={isPending}
                  onClick={() =>
                    setFavorite({
                      id: book.id,
                      status: !book.isFavorite,
                    })
                  }
                >
                  <StarIcon className={cn('stroke-favorite', book.isFavorite && 'fill-favorite')} />
                  {book.isFavorite ? 'Unfavorite' : 'Favorite'}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => detailDialogRef.current?.openDialog()}>
                  <EyeIcon />
                  Detail
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editDialogRef.current?.openDialog()}>
                  <PencilIcon />
                  Update
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                  <TrashIcon />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {book.isFavorite && (
            <StarIcon className="fill-favorite stroke-favorite absolute right-2 bottom-2" />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-3 pt-2">
          <div className="space-y-1">
            <h2 className="line-clamp-2 text-base leading-snug font-bold tracking-tight">
              {book.title}
            </h2>

            <p className="text-muted-foreground line-clamp-1 text-sm">{book.author.name}</p>
          </div>

          <Badge className="text-foreground bg-input rounded-md px-2.5 py-0.5 text-xs font-medium">
            {book.genre.name}
          </Badge>

          <div className="mt-auto space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground font-medium">
                {book.currentPage ?? 0} / {book.totalPages} Pgs
              </span>

              <span className="text-primary font-semibold">{pagesPercentage}%</span>
            </div>

            <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="bg-primary h-full rounded-full transition-all duration-300"
                style={{ width: `${pagesPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
