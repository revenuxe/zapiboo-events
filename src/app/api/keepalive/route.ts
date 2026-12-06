import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/integrations/supabase/config";
import type { Database } from "@/integrations/supabase/types";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const { url, key } = supabaseConfig();
    const supabase = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.rpc("event_enquiry_health");
    if (error || !data) throw error;
    return Response.json(
      { ok: true, checkedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { ok: false, error: "Event database health check failed." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
