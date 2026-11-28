"use client";

import { useSessionGuard } from "../../lib/auth-guard";

export default function ProfilePage() {
  const { session, checking } = useSessionGuard("/login");

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="rounded-3xl border border-white/10 px-6 py-4 text-white/70">
          Loading profile...
        </div>
      </main>
    );
  }

  const email = session?.user?.email;
  const metadata = session?.user?.user_metadata ?? {};

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black px-4 py-12">
      <section className="mx-auto max-w-3xl space-y-6 rounded-[32px] border border-white/10 bg-white/5 p-10 shadow-glass backdrop-blur-2xl">
        <p className="text-sm uppercase tracking-[0.4em] text-white/60">
          Profile
        </p>
        <h1 className="text-4xl font-semibold text-white">Account overview</h1>
        <p className="text-white/70">
          Manage your InternMatch AI account, preferences, and saved searches.
        </p>

        <div className="space-y-4">
          <ProfileField label="Email" value={email} />
          <ProfileField label="User ID" value={session?.user?.id} />
          <ProfileField label="Signup provider" value={session?.user?.app_metadata?.provider} />
          <ProfileField
            label="Metadata"
            value={
              Object.keys(metadata).length > 0
                ? JSON.stringify(metadata, null, 2)
                : "No additional metadata"
            }
            isMultiline
          />
        </div>
      </section>
    </main>
  );
}

function ProfileField({ label, value, isMultiline = false }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-white/50">{label}</p>
      {isMultiline ? (
        <pre className="mt-1 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-white/80">
          {value}
        </pre>
      ) : (
        <p className="mt-1 text-lg font-semibold text-white">{value}</p>
      )}
    </div>
  );
}

