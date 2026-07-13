"use client";

import { Menu, Sun, Moon, LogOut } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { useAuth } from "@/components/layout/AuthProvider";
import { useRouter } from "next/navigation";

export function Topbar({ onMenuClick, title }: { onMenuClick: () => void; title: string }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#05060f]/70 backdrop-blur-xl px-4 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={toggleTheme}
          className="rounded-full border border-slate-200 dark:border-white/10 p-2 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="hidden sm:flex items-center gap-2 rounded-full glass px-3 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <span className="text-sm font-medium">{user?.name || "..."}</span>
        </div>

        <button
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="rounded-full border border-slate-200 dark:border-white/10 p-2 text-slate-500 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10 transition"
          aria-label="Log out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
