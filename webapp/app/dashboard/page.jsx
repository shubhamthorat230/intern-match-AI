"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { fetchInternships } from "../../lib/api";
import { useSessionGuard } from "../../lib/auth-guard";
import { supabase } from "../../lib/supabaseClient";

const navLinks = [
  { href: "/recommendation", label: "Recommendations" },
  { href: "/profile", label: "Profile" },
  { href: "/about", label: "About" }
];

export default function DashboardPage() {
  const router = useRouter();
  const { session, checking } = useSessionGuard("/login");
  const [spotlight, setSpotlight] = useState([]);

  useEffect(() => {
    async function loadSpotlight() {
      try {
        const internships = await fetchInternships(6);
        setSpotlight(internships);
      } catch (error) {
        toast.error(error.message);
      }
    }
    if (!checking) loadSpotlight();
  }, [checking]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="rounded-2xl border border-white/10 px-6 py-4 text-white/70">
          Verifying session...
        </div>
      </main>
    );
  }

  const email = session?.user?.email ?? "intern";

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-black px-4 py-12">
      <section className="mx-auto max-w-6xl space-y-8 rounded-[32px] border border-white/10 bg-white/10 p-10 shadow-glass backdrop-blur-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-white/60">
              Dashboard
            </p>
            <h1 className="mt-4 text-4xl font-semibold text-white">
              Welcome, {email}
            </h1>
            <p className="mt-2 text-white/70">
              Explore recommendations, manage your profile, and keep learning about the internship landscape.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-2xl border border-white/20 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
          >
            Logout
          </button>
        </div>

        <nav className="flex flex-wrap gap-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-2xl border border-white/15 px-5 py-2 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Live sources" value="5+" hint="Remotive, Adzuna, Custom, Gemini, GSoC" />
          <StatCard title="Dataset internships" value="489" hint="Local CSV entries" />
          <StatCard title="Avg. match score" value="92%" hint="Based on past searches" />
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between text-white">
            <h2 className="text-2xl font-semibold">Spotlight internships</h2>
            <Link href="/recommendation" className="text-sm text-white/70 underline">
              Run full recommendation →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {spotlight.map((match) => (
              <div key={match.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white/80">
                <p className="text-sm uppercase tracking-[0.3em] text-white/60">{match.source}</p>
                <h3 className="mt-2 text-xl font-semibold text-white">{match.company}</h3>
                <p>{match.position}</p>
                <p className="text-sm text-white/60">{match.location}</p>
              </div>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

function StatCard({ title, value, hint }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-white">
      <p className="text-sm uppercase tracking-[0.3em] text-white/60">{title}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="text-sm text-white/70">{hint}</p>
    </div>
  );
}

