ALTER TABLE "credit_ledger" DROP CONSTRAINT "credit_ledger_store_transaction_id_unique";--> statement-breakpoint
ALTER TABLE "subscriptions" DROP CONSTRAINT "subscriptions_store_original_transaction_id_unique";--> statement-breakpoint
ALTER TABLE "credit_ledger" DROP COLUMN "store_transaction_id";--> statement-breakpoint
ALTER TABLE "subscriptions" DROP COLUMN "store";--> statement-breakpoint
ALTER TABLE "subscriptions" DROP COLUMN "store_original_transaction_id";--> statement-breakpoint
DROP TYPE "public"."payment_store";