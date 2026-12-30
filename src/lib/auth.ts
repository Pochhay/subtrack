import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { profiles, type Profile } from "@/db/schema";
import { createClient } from "@/lib/supabase/server";

/** Session user or redirect to login. Use in protected pages/actions. */
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }
  return user;
}

/** Profile row for the user, created lazily if the signup trigger missed it. */
export async function getOrCreateProfile(userId: string, email: string): Promise<Profile> {
  const existing = await db.query.profiles.findFirst({
    where: eq(profiles.id, userId),
  });
  if (existing) return existing;

  const [created] = await db
    .insert(profiles)
    .values({ id: userId, email })
    .onConflictDoNothing()
    .returning();

  if (created) return created;
  // Row appeared between the select and insert
  return (await db.query.profiles.findFirst({
    where: eq(profiles.id, userId),
  }))!;
}

export async function requireProfile() {
  const user = await requireUser();
  const profile = await getOrCreateProfile(user.id, user.email ?? "");
  return { user, profile };
}
