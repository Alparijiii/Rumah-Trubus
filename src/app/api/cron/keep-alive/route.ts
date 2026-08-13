import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { successResponse, unauthorizedResponse, serverErrorResponse } from "@/lib/apiResponse";

export async function GET(req: Request) {
  try {
    // 🔒 SECURITY GUARD: Validate Cron Secret Token
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    // Check if Bearer token matches CRON_SECRET or header matches secret
    const token = authHeader ? authHeader.replace("Bearer ", "").trim() : null;

    if (cronSecret && token !== cronSecret) {
      return unauthorizedResponse("Unauthorized: Invalid Cron Secret");
    }

    // ⚡ PINGER: Execute lightweight query to keep Supabase DB active
    const supabase = await createSupabaseServer();
    const startTime = Date.now();

    const { data, error } = await supabase
      .from("categories")
      .select("id")
      .limit(1);

    const durationMs = Date.now() - startTime;

    if (error) {
      return serverErrorResponse(`Supabase Pinger Error: ${error.message}`);
    }

    return successResponse({
      status: "success",
      message: "Supabase instance pinged successfully. Connection is active.",
      timestamp: new Date().toISOString(),
      latencyMs: durationMs,
      dbQueryCheck: data ? "ok" : "empty",
    });
  } catch (err: any) {
    return serverErrorResponse(err.message || "Failed to execute keep-alive ping");
  }
}
