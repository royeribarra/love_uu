CREATE TABLE "love_language" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"picks" text[] NOT NULL,
	"top" text NOT NULL,
	"share" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "love_language" ADD CONSTRAINT "love_language_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;