ALTER TABLE "book" ADD COLUMN "publisher" text;--> statement-breakpoint
ALTER TABLE "book" ADD COLUMN "language" text;--> statement-breakpoint
ALTER TABLE "book" ALTER COLUMN "title" SET DATA TYPE varchar(255) USING "title"::varchar(255);