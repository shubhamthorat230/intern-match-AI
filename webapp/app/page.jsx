"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    const forwardUser = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!isMounted) return;

      router.replace(session ? "/dashboard" : "/login");
    };

    forwardUser();
    return () => {
      isMounted = false;
    };
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="rounded-3xl border border-white/10 px-6 py-4 text-white/70">
        Redirecting...
      </div>
    </main>
  );
}

