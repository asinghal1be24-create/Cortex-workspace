'use client';

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import posthog from "posthog-js";

export function useAuth() {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? "" });
        posthog.identify(session.user.id, { email: session.user.email });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? "" });
        posthog.identify(session.user.id, { email: session.user.email });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    user,
    session: user ? { user } : null,
    loading,
    getToken: async () => {
      const { data } = await supabase.auth.getSession();
      return data.session?.access_token || null;
    },
    signOut: async () => {
      await supabase.auth.signOut();
      posthog.reset();
    }
  };
}

