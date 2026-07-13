"use client";

import { useState } from "react";
import { Card, Button } from "@/components/ui/primitives";
import { useTheme } from "@/components/layout/ThemeProvider";
import { Sun, Moon, Bell, Globe, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("English");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card>
        <h3 className="mb-4 font-semibold">Appearance</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            Dark mode
          </div>
          <ToggleSwitch checked={theme === "dark"} onChange={toggleTheme} />
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold">Notifications</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Bell className="h-4 w-4" /> Email me about new features
          </div>
          <ToggleSwitch checked={notifications} onChange={() => setNotifications((v) => !v)} />
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold">Language</h3>
        <div className="flex items-center gap-2 text-sm mb-2">
          <Globe className="h-4 w-4" /> Interface language
        </div>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input-field">
          {["English", "Spanish", "French", "Hindi", "German"].map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <p className="mt-2 text-xs text-slate-400">
          Full i18n wiring (next-intl) is a straightforward extension of this scaffold — see README.
        </p>
      </Card>

      <Card className="border-rose-300/40">
        <h3 className="mb-2 font-semibold text-rose-600">Danger zone</h3>
        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Permanently delete your account and all history.</p>
        <Button
          variant="secondary"
          className="border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
          onClick={() => toast.error("Wire this to a confirm modal + DELETE /api/auth/me in production.")}
        >
          <Trash2 className="h-4 w-4" /> Delete account
        </Button>
      </Card>
    </div>
  );
}

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-indigo-600" : "bg-slate-300 dark:bg-white/20"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
    </button>
  );
}
