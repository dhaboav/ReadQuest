'use client';

import { useQuery } from '@tanstack/react-query';
import { type SortingState, useTable } from '@tanstack/react-table';
import { cn } from 'cn';
import {
  ArrowUpDownIcon,
  BookOpenIcon,
  LayoutGridIcon,
  LayoutListIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  StarIcon,
  XIcon,
} from 'lucide-react';
import { useState } from 'react';

import { deleteBookAction, getBookAction, updateBookAction } from '@/actions/book-action';
import { BookCover } from '@/components/library/book/book-cover';
import { BookDetail } from '@/components/library/book/book-detail';
import { BookFormDialog } from '@/components/library/book/form/book-form-dialog';
import { BookCard } from '@/components/library/book/table/book-card';
import { columns } from '@/components/library/book/table/book-columns';
import { features } from '@/components/library/table-features';
import { DeleteDialog } from '@/components/shared/delete-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Book } from '@/validations/book-validation';

import { useFavoriteBook } from '../use-favorite-book';

const SortOptions = [
  { label: 'Name A-Z', columnId: 'title', isDesc: false },
  { label: 'Name Z-A', columnId: 'title', isDesc: true },
  { label: 'Newest', columnId: 'createdAt', isDesc: true },
  { label: 'Oldest', columnId: 'createdAt', isDesc: false },
] as const;

const BOOKSTATUS = [
  { label: 'All', value: null },
  { label: 'Favorites', value: 'favorite' },
  { label: 'Plan to Read', value: 'want' },
  { label: 'Reading', value: 'reading' },
  { label: 'Completed', value: 'completed' },
] as const;

const statusStyles = {
  reading: 'bg-blue-500/10 text-blue-500',
  completed: 'bg-green-500/10 text-green-500',
  want: 'bg-yellow-500/10 text-yellow-500',
} as const;

type BookStatus = keyof typeof statusStyles;

interface BookTableProps {
  initialData: Book[];
  className?: string;
}

export function BookTable({ initialData, className }: BookTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }]);

  const { data } = useQuery({
    queryKey: ['books'],
    queryFn: () => getBookAction(),
    initialData,
  });

  const table = useTable({
    features,
    columns,
    data,
    onSortingChange: setSorting,
    globalFilterFn: 'includesString',
    state: { sorting },
  });

  const rows = table.getRowModel().rows;
  const isEmpty = rows.length === 0;
  const statusColumn = table.getColumn('bookStatus');
  const favoriteColumn = table.getColumn('isFavorite');
  const selectedSort = SortOptions.find((option) =>
    sorting.some((s) => s.id === option.columnId && s.desc === option.isDesc),
  );

  return (
    <Tabs
      defaultValue="grid"
      className={cn('flex h-full min-h-0 flex-col gap-4 overflow-hidden rounded-lg', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="w-full md:w-sm">
          <InputGroup>
            <InputGroupInput
              value={table.state.globalFilter ?? ''}
              onChange={(e) => table.setGlobalFilter(e.target.value)}
              placeholder="Search..."
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">
              <InputGroupButton onClick={() => table.setGlobalFilter('')}>
                <XIcon className={cn('hidden', table.state.globalFilter && 'flex')} />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className="flex w-full flex-col gap-1 md:w-fit md:flex-row">
          <div className="flex w-full gap-1 md:flex-row">
            <Select
              items={BOOKSTATUS.map((option) => ({
                ...option,
                value: option.value ?? 'all',
              }))}
              value={
                favoriteColumn?.getFilterValue()
                  ? 'favorite'
                  : ((statusColumn?.getFilterValue() as string) ?? 'all')
              }
              onValueChange={(value) => {
                const isFavorite = value === 'favorite';
                statusColumn?.setFilterValue(value === 'all' || isFavorite ? undefined : value);
                favoriteColumn?.setFilterValue(isFavorite ? true : undefined);
              }}
            >
              <SelectTrigger className="w-full md:max-w-40">
                <SlidersHorizontalIcon />
                <SelectValue />
              </SelectTrigger>

              <SelectContent alignItemWithTrigger={false}>
                {BOOKSTATUS.map((option) => (
                  <SelectItem key={option.label} value={option.value ?? 'all'}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedSort?.label ?? null}
              onValueChange={(value) => {
                const option = SortOptions.find((item) => item.label === value);
                if (!option) return;

                table.setSorting([{ id: option.columnId, desc: option.isDesc }]);
              }}
            >
              <SelectTrigger className="w-full md:max-w-40">
                <ArrowUpDownIcon />
                <SelectValue />
              </SelectTrigger>

              <SelectContent align="end" alignItemWithTrigger={false}>
                {SortOptions.map((option) => (
                  <SelectItem key={option.label} value={option.label}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <TabsList className="w-full border bg-transparent p-0 md:w-fit">
            <TabsTrigger value="grid" className="p-2">
              <LayoutGridIcon />
            </TabsTrigger>

            <TabsTrigger value="list" className="p-2">
              <LayoutListIcon />
            </TabsTrigger>
          </TabsList>
        </div>
      </div>

      <TabsContent value="grid" className="mt-0">
        {isEmpty ? <BookEmptyState /> : <BookGrid books={rows.map((row) => row.original)} />}
      </TabsContent>

      <TabsContent value="list" className="mt-0">
        {isEmpty ? <BookEmptyState /> : <BookList books={rows.map((row) => row.original)} />}
      </TabsContent>
    </Tabs>
  );
}

// Helper Functions
function BookEmptyState() {
  return (
    <div className="p-12 text-center">
      <BookOpenIcon className="text-muted-foreground mx-auto mb-3" />
      <h3 className="font-semibold">No books found</h3>
      <p className="text-muted-foreground mt-1 text-sm">Try searching for another book.</p>
    </div>
  );
}

function BookGrid({ books }: { books: Book[] }) {
  return (
    <div className="mx-auto grid w-full grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-5">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

function BookList({ books }: { books: Book[] }) {
  return (
    <div className="border-border-strong rounded-sm border-2 p-2">
      <div className="custom-scrollbar max-h-[65vh] overflow-auto">
        <Table className="w-full lg:table-fixed">
          <colgroup>
            <col className="w-[35%]" />
            <col className="w-[20%]" />
            <col className="w-[10%]" />
            <col className="w-[20%]" />
            <col className="w-[15%]" />
          </colgroup>
          <TableHeader className="bg-input sticky top-0 z-10 text-xs">
            <TableRow className="hover:bg-transparent">
              <TableHead>BOOK</TableHead>
              <TableHead className="text-center">GENRE</TableHead>
              <TableHead className="text-center">STATUS</TableHead>
              <TableHead className="text-center">READING PROGRESS</TableHead>
              <TableHead className="text-center">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {books.map((book) => {
              const progress =
                book.totalPages > 0
                  ? Math.min(100, Math.round(((book.currentPage ?? 0) / book.totalPages) * 100))
                  : 0;

              return (
                <TableRow key={book.id}>
                  <TableCell className="min-w-0 overflow-hidden">
                    <div className="flex max-w-62 min-w-0 items-center gap-3">
                      <div className="h-16 w-11 shrink-0 rounded-md">
                        <BookCover image={book.coverImg} />
                      </div>

                      <div className="flex flex-1 flex-col gap-1">
                        <span className="font-semibold">{book.title}</span>
                        <span className="text-muted-foreground truncate text-sm">
                          {book.author.name ?? '-'}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">{book.genre.name ?? '-'}</TableCell>
                  <TableCell>
                    {book.bookStatus && (
                      <Badge
                        variant="outline"
                        className={cn(
                          'rounded-full px-2 py-0.5 text-xs font-medium',
                          statusStyles[book.bookStatus as BookStatus],
                        )}
                      >
                        {book.bookStatus}
                      </Badge>
                    )}
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">
                          {book.currentPage ?? 0}/{book.totalPages} pages
                        </span>
                        <span className="text-primary font-semibold">{progress}%</span>
                      </div>

                      <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                        <div
                          className="bg-primary h-full rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    <BookDetail showIcon={true} book={book} />
                    <BookFormDialog
                      showIcon={true}
                      initialData={{
                        ...book,
                        authorId: book.author.id,
                        genreId: book.genre.id,
                        publisherId: book.publisher.id,
                      }}
                      onSubmitAction={(values) => updateBookAction(book.id, values)}
                    />
                    <DeleteDialog
                      showIcon={true}
                      entityType="Book"
                      onDeleteAction={() => deleteBookAction(book.id)}
                      queryKey={['books']}
                    />

                    <FavoriteButton book={book} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function FavoriteButton({ book }: { book: Book }) {
  const { setFavorite, isPending } = useFavoriteBook();

  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={isPending}
      onClick={() =>
        setFavorite({
          id: book.id,
          status: !book.isFavorite,
        })
      }
    >
      <StarIcon className={cn('stroke-favorite', book.isFavorite && 'fill-favorite')} />
    </Button>
  );
}
