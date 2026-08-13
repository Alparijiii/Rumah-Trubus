import { createSupabaseServer } from "@/lib/supabase/server";

export type AuthResult =
  | { error: string; status: number }
  | { supabase: Awaited<ReturnType<typeof createSupabaseServer>>; user: any; profile: any };

/**
 * Ensures user is authenticated.
 */
export async function requireAuth(): Promise<AuthResult> {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized", status: 401 };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  return { supabase, user, profile };
}

/**
 * Ensures authenticated user has 'OWNER' role.
 */
export async function requireOwner(): Promise<AuthResult> {
  const result = await requireAuth();

  if ("error" in result) {
    return result;
  }

  if (result.profile?.role !== "OWNER") {
    return { error: "Forbidden - Owner access required", status: 403 };
  }

  return result;
}

/**
 * Ensures authenticated user has 'BUYER' role.
 */
export async function requireBuyer(): Promise<AuthResult> {
  const result = await requireAuth();

  if ("error" in result) {
    return result;
  }

  if (result.profile?.role !== "BUYER") {
    return { error: "Forbidden - Buyer access required", status: 403 };
  }

  return result;
}
