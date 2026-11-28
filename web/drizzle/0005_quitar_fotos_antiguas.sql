ALTER TABLE "memories" DROP COLUMN "photo_urls";--> statement-breakpoint
ALTER TABLE "memories" DROP COLUMN "size_bytes";--> statement-breakpoint
ALTER TABLE "memories" DROP COLUMN "moderation";--> statement-breakpoint
ALTER TABLE "messages" DROP COLUMN "photo_url";--> statement-breakpoint
DROP TYPE "public"."moderation_status";