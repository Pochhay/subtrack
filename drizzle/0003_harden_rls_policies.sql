-- Restrict PostgREST/anon key access to read-only for user-owned rows.
-- All mutations run server-side through Drizzle (which enforces auth and plan limits).
DROP POLICY IF EXISTS "profiles_owner" ON "profiles";
--> statement-breakpoint
CREATE POLICY "profiles_read_own" ON "profiles"
  FOR SELECT USING ((select auth.uid()) = id);
--> statement-breakpoint
DROP POLICY IF EXISTS "subscriptions_owner" ON "subscriptions";
--> statement-breakpoint
CREATE POLICY "subscriptions_read_own" ON "subscriptions"
  FOR SELECT USING ((select auth.uid()) = user_id);
--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "subscriptions_category_id_idx"
  ON "subscriptions" USING btree ("category_id");
