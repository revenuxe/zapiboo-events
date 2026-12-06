import { z } from "zod";
import { adminApiSession } from "@/lib/admin-api";
import { eventStatuses, isEventDate } from "@/lib/event-enquiries";
const uuid = z.string().uuid();
const deleteSchema = z.object({ version: z.number().int().positive() }).strict();
type Context = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: Context) {
  const session = await adminApiSession();
  if (session.response) return session.response;
  const { id } = await params;
  if (!uuid.safeParse(id).success)
    return Response.json({ error: "Invalid enquiry." }, { status: 400 });
  let input;
  try {
    input = deleteSchema.safeParse(await request.json());
  } catch {
    return Response.json({ error: "Invalid deletion request." }, { status: 400 });
  }
  if (!input.success)
    return Response.json({ error: "Reload this enquiry before deleting it." }, { status: 400 });
  const { data: deleted, error } = await session.supabase
    .from("event_enquiries")
    .delete()
    .eq("id", id)
    .eq("version", input.data.version)
    .select("id")
    .maybeSingle();
  if (error)
    return Response.json({ error: "Could not delete this enquiry. Please retry." }, { status: 503 });
  if (!deleted)
    return Response.json(
      { error: "This enquiry changed or was deleted in another session. Reload its latest details before deleting." },
      { status: 409 },
    );
  return Response.json({ ok: true });
}
const schema = z
  .object({
    version: z.number().int().positive(),
    status: z.enum(eventStatuses).optional(),
    internalNotes: z.string().max(5000).optional(),
    eventDate: z.union([z.string().refine(isEventDate), z.null()]).optional(),
    followUpAt: z.string().datetime({ offset: true }).nullable().optional(),
    quotedAmount: z.number().min(0).max(9999999999).nullable().optional(),
    archived: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 1);
export async function GET(_request: Request, { params }: Context) {
  const session = await adminApiSession();
  if (session.response) return session.response;
  const { id } = await params;
  if (!uuid.safeParse(id).success)
    return Response.json({ error: "Invalid enquiry." }, { status: 400 });
  const [record, activity] = await Promise.all([
    session.supabase.from("event_enquiries").select("*").eq("id", id).maybeSingle(),
    session.supabase
      .from("event_enquiry_activity")
      .select("*")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);
  if (record.error || activity.error)
    return Response.json({ error: "Could not load this enquiry." }, { status: 503 });
  if (!record.data) return Response.json({ error: "Enquiry not found." }, { status: 404 });
  return Response.json(
    { enquiry: record.data, activity: activity.data },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function PATCH(request: Request, { params }: Context) {
  const session = await adminApiSession();
  if (session.response) return session.response;
  const { id } = await params;
  if (!uuid.safeParse(id).success)
    return Response.json({ error: "Invalid enquiry." }, { status: 400 });
  let input;
  try {
    input = schema.safeParse(await request.json());
  } catch {
    return Response.json({ error: "Invalid update." }, { status: 400 });
  }
  if (!input.success)
    return Response.json(
      { error: "Check the status, dates, quoted amount and notes." },
      { status: 400 },
    );
  const data = input.data;
  const changes = {
    ...(data.status !== undefined ? { status: data.status } : {}),
    ...(data.internalNotes !== undefined ? { internal_notes: data.internalNotes } : {}),
    ...(data.eventDate !== undefined ? { event_date: data.eventDate } : {}),
    ...(data.followUpAt !== undefined ? { follow_up_at: data.followUpAt } : {}),
    ...(data.quotedAmount !== undefined ? { quoted_amount: data.quotedAmount } : {}),
    ...(data.archived !== undefined
      ? { archived_at: data.archived ? new Date().toISOString() : null }
      : {}),
  };
  const { data: saved, error } = await session.supabase
    .from("event_enquiries")
    .update(changes)
    .eq("id", id)
    .eq("version", data.version)
    .select("*")
    .maybeSingle();
  if (error)
    return Response.json({ error: "Could not save changes. Please retry." }, { status: 503 });
  if (!saved)
    return Response.json(
      {
        error: "This enquiry changed in another session. Reload its latest details before saving.",
      },
      { status: 409 },
    );
  return Response.json({ enquiry: saved });
}
