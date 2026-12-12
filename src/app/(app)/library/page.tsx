import { BookCopyIcon, RssIcon, TagsIcon, UsersIcon } from 'lucide-react';
import { Metadata } from 'next';
import { Suspense } from 'react';

import { BookContent } from '@/components/library/book/book-content';
import { LibrarySkeleton } from '@/components/library/library-skeleton';
import { AuthorContent } from '@/components/library/metadata/author-content';
import { GenreContent } from '@/components/library/metadata/genre-content ';
import { PublisherContent } from '@/components/library/metadata/publisher-content';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const metadata: Metadata = { title: 'ReadQuest · Library' };

export default function LibraryPage() {
  return (
    <main className="mx-auto my-6 max-w-7xl">
      <Tabs defaultValue="book">
        <TabsList variant="line">
          <TabsTrigger value="book">
            <BookCopyIcon />
            Book
          </TabsTrigger>
          <TabsTrigger value="author">
            <UsersIcon />
            Author
          </TabsTrigger>
          <TabsTrigger value="genre">
            <TagsIcon />
            Genre
          </TabsTrigger>
          <TabsTrigger value="publisher">
            <RssIcon />
            Publisher
          </TabsTrigger>
        </TabsList>

        <TabsContent value="book" className="flex flex-col gap-6 pt-5">
          <Suspense fallback={<LibrarySkeleton isTable={false} />}>
            <BookContent />
          </Suspense>
        </TabsContent>

        <TabsContent value="author" className="flex flex-col gap-6 pt-5">
          <Suspense fallback={<LibrarySkeleton />}>
            <AuthorContent />
          </Suspense>
        </TabsContent>

        <TabsContent value="genre" className="flex flex-col gap-6 pt-5">
          <Suspense fallback={<LibrarySkeleton />}>
            <GenreContent />
          </Suspense>
        </TabsContent>
        <TabsContent value="publisher" className="flex flex-col gap-6 pt-5">
          <Suspense fallback={<LibrarySkeleton />}>
            <PublisherContent />
          </Suspense>
        </TabsContent>
      </Tabs>
    </main>
  );
}
