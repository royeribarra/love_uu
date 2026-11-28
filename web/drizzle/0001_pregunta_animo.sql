ALTER TABLE "moods" ALTER COLUMN "mood" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "pets" ADD COLUMN "total_days" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "plan_cards" ADD COLUMN "position" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "position" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "plan_cards" ADD CONSTRAINT "plan_cards_position_unique" UNIQUE("position");--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_position_unique" UNIQUE("position");