import "server-only";
import { createSupabaseServerClient } from "@/integrations/supabase/server";

export async function adminApiSession() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user)
      return {
        response: Response.json({ error: "Please sign in to administration." }, { status: 401 }),
      } as const;
    const { data: role, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (roleError || !role)
      return {
        response: Response.json({ error: "Administrator access required." }, { status: 403 }),
      } as const;
    return { supabase, user } as const;
  } catch {
    return {
      response: Response.json(
        { error: "Administration is temporarily unavailable. Please try again." },
        { status: 503 },
      ),
    } as const;
  }
}
