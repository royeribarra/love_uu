CREATE TYPE "public"."user_sex" AS ENUM('mujer', 'hombre', 'nd');--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "sex" "user_sex";