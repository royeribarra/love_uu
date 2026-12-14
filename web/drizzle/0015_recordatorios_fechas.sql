CREATE TABLE "date_reminder_log" (
	"user_id" uuid NOT NULL,
	"event_date" date NOT NULL,
	"event_key" text NOT NULL,
	"lead" smallint NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "date_reminder_log_user_id_event_date_event_key_lead_pk" PRIMARY KEY("user_id","event_date","event_key","lead")
);
--> statement-breakpoint
CREATE TABLE "date_reminder_prefs" (
	"couple_id" uuid PRIMARY KEY NOT NULL,
	"five_days" boolean DEFAULT true NOT NULL,
	"one_day" boolean DEFAULT true NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "date_reminder_log" ADD CONSTRAINT "date_reminder_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "date_reminder_prefs" ADD CONSTRAINT "date_reminder_prefs_couple_id_couples_id_fk" FOREIGN KEY ("couple_id") REFERENCES "public"."couples"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "date_reminder_prefs" ADD CONSTRAINT "date_reminder_prefs_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;