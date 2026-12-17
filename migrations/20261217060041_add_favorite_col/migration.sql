ALTER TABLE "book" ADD COLUMN "is_favorite" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "book" ALTER COLUMN "language" SET NOT NULL;