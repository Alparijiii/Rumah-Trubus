// hooks/useRedirectLogin.ts
"use client";

import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function useRedirectLogin() {
  const router = useRouter();

  async function requireLogin() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) router.push("/login");
  }

  return { requireLogin };
}