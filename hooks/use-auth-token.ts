"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

// Verwaltet den Zugriffsschlüssel von Supabase, um authentifizierte Anfragen an das Backend zu ermöglichen.
export function useAuthToken() {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    
    async function getSession() {
      const { data: { session } } = await supabase.auth.getSession();
      setToken(session?.access_token ?? null);
      setLoading(false);
    }

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setToken(session?.access_token ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return { token, loading };
}
