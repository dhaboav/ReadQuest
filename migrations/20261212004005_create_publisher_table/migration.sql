CREATE TABLE "publisher" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "publisher_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL UNIQUE
);
--> statement-breakpoint
ALTER TABLE "book" ADD COLUMN "publisher_id" integer;--> statement-breakpoint
ALTER TABLE "book" DROP COLUMN "publisher";--> statement-breakpoint
ALTER TABLE "book" ADD CONSTRAINT "book_publisher_id_publisher_id_fkey" FOREIGN KEY ("publisher_id") REFERENCES "publisher"("id");