'use client';

import { Form, Field as FormischField, reset } from '@formisch/react';
import { BookPlusIcon, PencilIcon } from 'lucide-react';
import { useImperativeHandle } from 'react';

import { BookCover } from '@/components/library/book/book-cover';
import {
  ComboboxField,
  InputField,
  SelectField,
  TextareaField,
} from '@/components/shared/shared-form-fields';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

import { useBookForm } from './hooks';
import { BOOK_STATUS, BookFormDialogProps } from './types';

export function BookFormDialog({
  ref,
  initialData,
  showIcon = false,
  onSubmitAction,
}: BookFormDialogProps) {
  const {
    open,
    setOpen,
    handleOpenChange,
    isEditing,
    formActionTitle,
    formHtmlId,
    form,
    bookStatus,
    authorOptions,
    genreOptions,
    publisherOptions,
    isLoadingOptions,
    handleFormSubmit,
  } = useBookForm({
    initialData,
    onSubmitAction,
    onSuccess: () => setOpen(false),
  });

  useImperativeHandle(ref, () => ({
    openDialog: () => void handleOpenChange(true),
  }));

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {showIcon && (
        <DialogTrigger
          render={
            <Button
              variant={isEditing ? 'ghost' : 'default'}
              size={isEditing ? 'icon' : 'default'}
              className="rounded-sm"
            >
              {isEditing ? <PencilIcon /> : <BookPlusIcon />}
              {!isEditing && <span>{formActionTitle} Book</span>}
            </Button>
          }
        />
      )}

      <DialogContent
        showCloseButton={false}
        className="max-h-[85vh] overflow-y-auto md:max-w-2xl lg:max-w-4xl"
      >
        <DialogHeader>
          <DialogTitle>{formActionTitle} Book</DialogTitle>
          <DialogDescription>
            Provide the necessary details for this book. Make sure all required fields are filled
            out.
          </DialogDescription>
        </DialogHeader>

        {isLoadingOptions && (
          <div className="flex items-center justify-center gap-2 py-10">
            <Spinner />
            <span>Loading authors and genres...</span>
          </div>
        )}

        {!isLoadingOptions && (
          <Form id={formHtmlId} of={form} onSubmit={handleFormSubmit} className="my-4 space-y-2">
            <div className="grid gap-4 md:grid-cols-4">
              <FormischField of={form} path={['coverImg']}>
                {(field) => (
                  <Field data-invalid={field.errors !== null}>
                    <div className="aspect-2/3 max-h-100 shrink-0">
                      <BookCover image={field.input} />
                    </div>

                    <div className="space-y-2">
                      <FieldLabel htmlFor="cover_img">Book Cover</FieldLabel>

                      <Input
                        id="cover_img"
                        type="file"
                        accept="image/*"
                        aria-invalid={field.errors !== null}
                        onChange={(event) => {
                          const file = event.currentTarget.files?.[0] ?? null;
                          field.onChange(file);
                        }}
                      />

                      {field.errors && (
                        <FieldError
                          errors={field.errors.map((message) => ({
                            message,
                          }))}
                        />
                      )}
                    </div>
                  </Field>
                )}
              </FormischField>

              <div className="grid gap-4 md:col-span-3">
                <InputField of={form} path="title" label="Title" placeholder="Book Title" />

                <div className="grid gap-4 md:grid-cols-2">
                  <ComboboxField
                    of={form}
                    path="authorId"
                    label="Author"
                    items={authorOptions}
                    placeholder="Select an author"
                  />

                  <ComboboxField
                    of={form}
                    path="genreId"
                    label="Genre"
                    items={genreOptions}
                    placeholder="Select a genre"
                  />
                </div>

                <InputField of={form} path="isbn" label="ISBN" placeholder="978..." />
                <div className="grid gap-4 md:grid-cols-3">
                  <ComboboxField
                    of={form}
                    path="publisherId"
                    label="Publisher"
                    items={publisherOptions}
                    placeholder="Select a publisher"
                  />
                  <InputField of={form} path="publishedYear" label="Published" type="number" />
                  <InputField
                    of={form}
                    path="totalPages"
                    label="Pages"
                    placeholder="365"
                    type="number"
                  />
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  <InputField
                    of={form}
                    path="language"
                    label="Language"
                    placeholder="Book Language"
                  />
                  <SelectField of={form} path="bookStatus" label="Status" items={BOOK_STATUS} />
                  {bookStatus === 'reading' && (
                    <InputField
                      of={form}
                      path="currentPage"
                      label="Current Page"
                      type="number"
                      placeholder="Enter current page"
                    />
                  )}
                </div>

                <TextareaField
                  of={form}
                  path="description"
                  label="Description"
                  placeholder="What's it about?"
                  className="max-h-50 min-h-30 resize-none overflow-y-auto"
                />
              </div>
            </div>
          </Form>
        )}

        <DialogFooter>
          <DialogClose
            render={
              <Button
                disabled={form.isSubmitting}
                variant="outline"
                onClick={() => reset(form)}
                className="text-foreground/60 hover:text-foreground cursor-pointer rounded-md border border-white/10 px-6 text-sm font-medium transition-colors hover:bg-white/5"
              >
                Cancel
              </Button>
            }
          />

          <Button
            type="submit"
            form={formHtmlId}
            disabled={form.isSubmitting || isLoadingOptions}
            className="cursor-pointer rounded-md border px-6 text-sm font-medium transition-colors"
          >
            {form.isSubmitting && <Spinner data-icon="inline-start" />}
            {formActionTitle} Book
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
