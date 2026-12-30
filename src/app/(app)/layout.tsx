import Link from "next/link";
import { logout } from "@/actions/auth";
import { AppNav } from "@/components/app-nav";
import { IconLogo } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
          <div className="flex items-center gap-3 sm:gap-8">
            <Link
              href="/dashboard"
              className="flex shrink-0 items-center gap-2 text-sm font-medium tracking-tight"
            >
              <IconLogo size={20} className="text-foreground" />
              <span className="hidden sm:inline">SubTrack</span>
            </Link>
            <AppNav />
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="hidden text-xs text-muted-foreground lg:inline">
              {user.email}
            </span>
            <ThemeToggle />
            <form action={logout}>
              <button
                type="submit"
                className="cursor-pointer rounded-[6px] px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
