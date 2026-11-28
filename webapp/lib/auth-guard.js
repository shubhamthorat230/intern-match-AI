"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export function useSessionGuard(redirectTo = "/login") {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const initSession = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session && redirectTo) {
        router.replace(redirectTo);
      } else if (isMounted) {
        setSession(session);
      }
      setChecking(false);
    };

    initSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && redirectTo) {
        router.replace(redirectTo);
      }
      if (isMounted) {
        setSession(session);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [redirectTo, router]);

  return { session, checking };
}

