import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const supabase = await createSupabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // kalau sudah login, ga usah login lagi
  if (user && user.email_confirmed_at) {
    redirect("/kebun");
  }

  return <LoginForm />;
}