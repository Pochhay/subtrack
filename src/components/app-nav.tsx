"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChart, IconLayers, IconSettings } from "@/components/icons";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Overview", icon: IconChart },
  { href: "/subscriptions", label: "Subscriptions", icon: IconLayers },
  { href: "/settings", label: "Settings", icon: IconSettings },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1">
      {links.map((l) => {
        const active = pathname.startsWith(l.href);
        const Icon = l.icon;
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-label={l.label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex size-10 items-center justify-center rounded-[6px] text-sm font-medium transition-colors",
              "sm:h-8 sm:w-auto sm:gap-2 sm:px-3",
              active
                ? "bg-surface text-foreground"
                : "text-muted-foreground hover:bg-surface hover:text-foreground",
            )}
          >
            <Icon size={16} className="sm:hidden" />
            <span className="hidden sm:inline">{l.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
