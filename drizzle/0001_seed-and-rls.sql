-- Seed categories
INSERT INTO "categories" ("name", "color") VALUES
  ('Streaming', '#ef4444'),
  ('Music', '#8b5cf6'),
  ('Software', '#3b82f6'),
  ('Gaming', '#22c55e'),
  ('Fitness', '#f97316'),
  ('News', '#eab308'),
  ('Cloud', '#06b6d4'),
  ('Other', '#a1a1aa')
ON CONFLICT ("name") DO NOTHING;
--> statement-breakpoint

-- Auto-create a profile row when a Supabase Auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
--> statement-breakpoint
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
--> statement-breakpoint

-- RLS: defense in depth. App uses direct Postgres role (bypasses RLS),
-- but these policies protect against any future PostgREST/anon access.
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "subscriptions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "reminder_log" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "profiles_owner" ON "profiles"
  FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
--> statement-breakpoint
CREATE POLICY "subscriptions_owner" ON "subscriptions"
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
--> statement-breakpoint
CREATE POLICY "categories_read_all" ON "categories"
  FOR SELECT USING (true);
