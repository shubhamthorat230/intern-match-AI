"use client";

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
  badge = "InternMatch AI"
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center text-white">
          <div className="mx-auto inline-flex items-center rounded-full border border-white/20 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-white/70">
            {badge}
          </div>
          <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
          <p className="mt-2 text-sm text-white/70">{subtitle}</p>
        </div>

        <div className="rounded-[32px] border border-white/15 bg-white/10 p-8 shadow-glass backdrop-blur-2xl">
          {children}
        </div>

        {footer ? (
          <div className="text-center text-sm text-white/70">{footer}</div>
        ) : null}
      </div>
    </main>
  );
}

