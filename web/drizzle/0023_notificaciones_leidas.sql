CREATE TABLE "notification_reads" (
	"user_id" uuid NOT NULL,
	"aviso_id" text NOT NULL,
	"read_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_reads_user_id_aviso_id_pk" PRIMARY KEY("user_id","aviso_id")
);
--> statement-breakpoint
ALTER TABLE "notification_reads" ADD CONSTRAINT "notification_reads_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notification_reads_read_idx" ON "notification_reads" USING btree ("read_at");