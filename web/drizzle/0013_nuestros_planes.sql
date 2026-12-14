CREATE TABLE "couple_plans" (
	"couple_id" uuid NOT NULL,
	"plan_card_id" uuid NOT NULL,
	"scheduled_at" timestamp with time zone,
	"scheduled_by" uuid,
	"done_at" timestamp with time zone,
	"done_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "couple_plans_couple_id_plan_card_id_pk" PRIMARY KEY("couple_id","plan_card_id")
);
--> statement-breakpoint
CREATE TABLE "plan_spins" (
	"couple_id" uuid NOT NULL,
	"day" date NOT NULL,
	"count" smallint DEFAULT 0 NOT NULL,
	"pick_card_id" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plan_spins_couple_id_day_pk" PRIMARY KEY("couple_id","day")
);
--> statement-breakpoint
ALTER TABLE "couple_plans" ADD CONSTRAINT "couple_plans_couple_id_couples_id_fk" FOREIGN KEY ("couple_id") REFERENCES "public"."couples"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "couple_plans" ADD CONSTRAINT "couple_plans_plan_card_id_plan_cards_id_fk" FOREIGN KEY ("plan_card_id") REFERENCES "public"."plan_cards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "couple_plans" ADD CONSTRAINT "couple_plans_scheduled_by_users_id_fk" FOREIGN KEY ("scheduled_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "couple_plans" ADD CONSTRAINT "couple_plans_done_by_users_id_fk" FOREIGN KEY ("done_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_spins" ADD CONSTRAINT "plan_spins_couple_id_couples_id_fk" FOREIGN KEY ("couple_id") REFERENCES "public"."couples"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_spins" ADD CONSTRAINT "plan_spins_pick_card_id_plan_cards_id_fk" FOREIGN KEY ("pick_card_id") REFERENCES "public"."plan_cards"("id") ON DELETE no action ON UPDATE no action;