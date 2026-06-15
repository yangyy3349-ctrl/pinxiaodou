"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Boxes,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/utils";

const navigation = [
  { href: "/app/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/app/projects", icon: FolderKanban, label: "项目" },
  { href: "/app/inventory", icon: Boxes, label: "豆子库存" },
  { href: "/app/settings", icon: Settings, label: "设置" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-line bg-leaf-strong text-white lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:block">
          <Link href="/app/dashboard" className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-lg bg-sun text-leaf-strong">
              <Sparkles className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-lg font-black">拼小豆</span>
              <span className="block text-xs text-white/70">
                Pixel bead studio
              </span>
            </span>
          </Link>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-3 pb-4 lg:grid lg:px-4 lg:py-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-white/78 transition-colors hover:bg-white/12 hover:text-white",
                  active
                    ? "bg-white text-leaf-strong shadow-sm hover:bg-white hover:text-leaf-strong"
                    : "",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main
        id="main-content"
        className="min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-8"
      >
        {children}
      </main>
    </div>
  );
}
