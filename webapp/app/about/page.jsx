"use client";

import Link from "next/link";

const highlights = [
  { title: "5+ live data sources", detail: "Remotive, Adzuna, custom dataset, Gemini AI, and GSoC." },
  { title: "AI-first scoring", detail: "Weighted match algorithm mirrors the original Streamlit logic." },
  { title: "Protected routes", detail: "Supabase authentication keeps dashboards secure." }
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black px-4 py-12">
      <section className="mx-auto max-w-4xl space-y-8 rounded-[32px] border border-white/10 bg-white/5 p-10 shadow-glass backdrop-blur-2xl">
        <p className="text-sm uppercase tracking-[0.35em] text-white/60">InternMatch AI</p>
        <h1 className="text-4xl font-semibold text-white">About the platform</h1>
        <p className="text-white/70">
          InternMatch AI began as a Streamlit prototype that unified verified internship datasets,
          live APIs, and AI-powered scoring. This React + FastAPI rebuild keeps the same workflow you
          already trust—just with a production-ready architecture.
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm uppercase tracking-[0.25em] text-white/60">{item.title}</p>
              <p className="mt-2 text-white/80">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-white/70">
          <p className="text-sm uppercase tracking-[0.25em] text-white/60">Need help?</p>
          <p className="mt-2">
            Review the <Link href="/recommendation" className="text-white underline">recommendations dashboard</Link>{" "}
            or reach out via your usual support channels.
          </p>
        </div>
      </section>
    </main>
  );
}

