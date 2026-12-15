'use client';

import { BookOpenIcon, BookmarkIcon, CircleCheckBigIcon, EyeIcon } from 'lucide-react';
import { Ref, useImperativeHandle, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Book } from '@/validations/book-validation';

import { BookCover } from './book-cover';

const statusConfig = {
  completed: {
    label: 'Completed',
    icon: CircleCheckBigIcon,
  },
  reading: {
    label: 'Reading',
    icon: BookOpenIcon,
  },
  plan_to_read: {
    label: 'Plan to Read',
    icon: BookmarkIcon,
  },
};

export interface BookDetailRef {
  openDialog: () => void;
}

interface BookDetailProps {
  ref?: Ref<BookDetailRef>;
  book: Book;
  showIcon?: boolean;
}

export function BookDetail({ ref, book, showIcon = false }: BookDetailProps) {
  const [open, setOpen] = useState(false);

  const status = book.bookStatus
    ? statusConfig[book.bookStatus as keyof typeof statusConfig]
    : null;

  const pagesPercentage =
    book.totalPages > 0 ? Math.round(((book.currentPage ?? 0) / book.totalPages) * 100) : 0;

  useImperativeHandle(ref, () => ({
    openDialog: () => setOpen(true),
  }));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {showIcon && (
        <DialogTrigger
          render={
            <Button variant="ghost" size="icon" className="rounded-sm">
              <EyeIcon />
            </Button>
          }
        />
      )}

      <DialogContent className="max-h-[85vh] overflow-y-auto md:max-w-2xl lg:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Book Details</DialogTitle>
          <DialogDescription>View the book's information and details below.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <section className="grid min-w-0 gap-4 md:grid-cols-4 lg:grid-cols-6">
            <div className="aspect-2/3 max-h-100 shrink-0">
              <BookCover image={book.coverImg} />
            </div>

            <div className="min-w-0 space-y-4 md:col-span-3 lg:col-span-5">
              <header>
                {status && (
                  <Badge className="gap-1.5 px-3 py-1">
                    <status.icon className="size-3.5" />
                    {status.label}
                  </Badge>
                )}
                <h2 className="line-clamp-3 min-w-0 text-xl font-semibold tracking-[-0.02em] wrap-break-word md:line-clamp-2 md:text-4xl md:leading-11">
                  {book.title}
                </h2>
                <p className="mt-2 text-base font-medium md:mt-0 md:text-lg md:leading-6.5">
                  {book.author.name}
                </p>
                <Badge className="mt-4 rounded-sm">{book.genre.name}</Badge>
              </header>

              <Card className="gap-1.5 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium">Reading Progress</span>
                  <span className="text-muted-foreground font-semibold">
                    {book.currentPage} / {book.totalPages} pages • {pagesPercentage}%
                  </span>
                </div>

                <div className="bg-muted h-1 w-full overflow-hidden rounded-full">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-300"
                    style={{ width: `${pagesPercentage}%` }}
                  />
                </div>
              </Card>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl leading-7 font-semibold tracking-[-0.01em]">Book Metadata</h2>

            <Card className="bg-input grid grid-cols-2 p-4 md:grid-cols-3 lg:grid-cols-5">
              <BookMetadata label="Publisher" value={book.publisher?.name} />
              <BookMetadata label="Publication Year" value={book.publishedYear} />
              <BookMetadata label="ISBN" value={book.isbn} />
              <BookMetadata label="Page Count" value={book.totalPages} />
              <BookMetadata label="Language" value={book.language} />
            </Card>
          </section>

          {book.description && (
            <section className="space-y-4">
              <h2 className="text-xl leading-7 font-semibold tracking-[-0.01em]">Synopsis</h2>

              <Card className="bg-input max-h-60 overflow-y-auto p-4 text-justify whitespace-pre-line">
                {book.description}
              </Card>
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Helper Function
function BookMetadata({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div>
      <p>{label}</p>
      <p className="line-clamp-1">{value ?? '-'}</p>
    </div>
  );
}
