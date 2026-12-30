ALTER TABLE "profiles" ADD COLUMN "default_currency" char(3) DEFAULT 'USD' NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "reminders_enabled" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "reminder_days" integer DEFAULT 3 NOT NULL;--> statement-breakpoint
CREATE INDEX "profiles_stripe_customer_id_idx" ON "profiles" USING btree ("stripe_customer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "reminder_log_sub_renewal_uidx" ON "reminder_log" USING btree ("subscription_id","renewal_date");