import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { celebrationPages } from "@/lib/celebration-pages";
import { isSpamLead } from "@/lib/spam-filter";
import { servicesPaused } from "@/lib/launch-status";
import { getSupabaseConfig } from "@/integrations/supabase/config";
import type { Database } from "@/integrations/supabase/types";
import { isEventDate } from "@/lib/event-enquiries";

const optionalText = (max: number) => z.string().trim().max(max).optional().default("");
const schema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .max(25)
    .regex(/^[+\d\s()-]+$/)
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }),
  email: z
    .union([z.string().trim().email().max(254), z.literal("")])
    .optional()
    .default(""),
  serviceId: z.string().max(100),
  areaName: optionalText(120),
  optionName: optionalText(200),
  subject: z.string().trim().min(1).max(200),
  date: z
    .union([z.string().refine(isEventDate), z.literal("")])
    .optional()
    .default(""),
  budget: optionalText(80),
  message: optionalText(2000),
  website: optionalText(200),
  requestId: z.string().uuid().optional(),
  sourcePath: z
    .string()
    .max(600)
    .refine(
      (value) =>
        value.startsWith("/") &&
        !value.startsWith("//") &&
        !value.includes("\\") &&
        ![...value].some(
          (character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127,
        ),
    )
    .optional()
    .default("/contact"),
});

export async function POST(request: Request) {
  if (servicesPaused)
    return Response.json(
      { error: "Enquiries are temporarily paused. Please try again later." },
      { status: 503 },
    );
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please check your enquiry details." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return Response.json(
      { error: "Please check your name, WhatsApp number and enquiry details." },
      { status: 400 },
    );
  const data = parsed.data;
  const service = celebrationPages.find((item) => item.id === data.serviceId);
  if (!service) return Response.json({ error: "Please choose a celebration." }, { status: 400 });
  if (data.website) return Response.json({ ok: true });
  const config = getSupabaseConfig();
  if (!config)
    return Response.json(
      { error: "We couldn’t send your enquiry. Please try again or chat with us on WhatsApp." },
      { status: 503 },
    );
  try {
    // Enquiries are public. An expired sign-in cookie must not prevent a guest
    // submission or add a session refresh round trip before saving it.
    const supabase = createClient<Database>(config.url, config.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(15_000) }),
      },
    });
    const { data: receipt, error } = await supabase.rpc("submit_event_enquiry", {
      p_id: data.requestId ?? crypto.randomUUID(),
      p_payload: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        service_id: service.id,
        service_name: service.name,
        option_name: data.optionName,
        area_name: data.areaName,
        event_date: data.date,
        budget: data.budget,
        subject: data.subject,
        message: data.message,
        source_path: data.sourcePath,
        flagged: isSpamLead({
          name: data.name,
          email: data.email,
          subject: data.subject,
          notes: data.message,
        }),
      },
    });
    if (error) {
      // Log the database code, never the customer's enquiry or contact details.
      console.error("Enquiry storage failed", { code: error.code });
      throw error;
    }
    return Response.json({ ok: true, ...(receipt as object) }, { status: 201 });
  } catch {
    return Response.json(
      { error: "We couldn’t send your enquiry. Please try again or chat with us on WhatsApp." },
      { status: 503 },
    );
  }
}
