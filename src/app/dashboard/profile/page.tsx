"use client";

import { useAuth } from "@/components/layout/AuthProvider";
import { Card, Button } from "@/components/ui/primitives";
import { Mail, User, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-2xl font-bold text-white">
          {user?.name?.[0]?.toUpperCase() || "U"}
        </div>
        <div>
          <h2 className="text-lg font-bold">{user?.name}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold">Account details</h3>
        <div className="space-y-4">
          <Field icon={User} label="Full name" value={user?.name || ""} />
          <Field icon={Mail} label="Email" value={user?.email || ""} />
        </div>
        <Button
          className="mt-6"
          variant="secondary"
          onClick={() => toast.info("Profile editing can be wired to PATCH /api/auth/me in production.")}
        >
          Edit profile
        </Button>
      </Card>

      <Card className="flex items-start gap-3">
        <ShieldCheck className="mt-1 h-5 w-5 flex-shrink-0 text-indigo-500" />
        <div>
          <h3 className="font-semibold">Responsible use commitment</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            By using TruthLens AI, you agree to use generated content solely for
            education and research, and never to present it as real news.
          </p>
        </div>
      </Card>
    </div>
  );
}

function Field({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
        <Icon className="h-3.5 w-3.5" /> {label}
      </label>
      <input value={value} readOnly className="input-field opacity-70" />
    </div>
  );
}
