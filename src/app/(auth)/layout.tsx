import Link from "next/link";
import { IconLogo } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col bg-surface">
      <header className="flex h-14 items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-sm font-medium tracking-tight">
          <IconLogo size={20} className="text-foreground" />
          <span>SubTrack</span>
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16 pt-6">
        <div className="rise w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
