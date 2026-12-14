ALTER TABLE "couple_plans" ADD COLUMN "reminded_day_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "couple_plans" ADD COLUMN "reminded_hours_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "couple_plans_scheduled_idx" ON "couple_plans" USING btree ("scheduled_at");