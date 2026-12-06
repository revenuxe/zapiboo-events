"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import {
  ArrowUpRight,
  Archive,
  Check,
  Clock3,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { safeRedirect } from "@/lib/safe-redirect";
import {
  customerPhone,
  eventDate,
  eventStatuses,
  eventStatusLabels,
  eventTimestamp,
  followUpInput,
  type EventEnquiry,
  type EnquiryActivity,
} from "@/lib/event-enquiries";

export async function eventAdminFetch<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Could not load event data.");
  return data;
}

export function EventStatusChip({ status }: { status: EventEnquiry["status"] }) {
  return <span className={`event-status event-status-${status}`}>{eventStatusLabels[status]}</span>;
}

export function EventEnquiryDetail({
  id,
  onClose,
  onSaved,
}: {
  id: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { data, error, isLoading, mutate } = useSWR<{
    enquiry: EventEnquiry;
    activity: EnquiryActivity[];
  }>(id ? "/api/admin/enquiries/" + id : null, eventAdminFetch, { revalidateOnFocus: false });
  const record = data?.enquiry;
  const [status, setStatus] = useState<EventEnquiry["status"]>("new");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState("");
  const [followup, setFollowup] = useState("");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [archiveConfirm, setArchiveConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [conflict, setConflict] = useState(false);
  const mutation = useRef(false);
  useEffect(() => {
    if (!record) return;
    setStatus(record.status);
    setNotes(record.internal_notes);
    setDate(record.event_date || "");
    setFollowup(followUpInput(record.follow_up_at));
    setAmount(record.quoted_amount === null ? "" : String(record.quoted_amount));
    setSaveError("");
    setConflict(false);
    setArchiveConfirm(false);
    setDeleteConfirm(false);
    setSaved(false);
  }, [record]);
  const save = async (archive?: boolean) => {
    if (!record || mutation.current) return;
    mutation.current = true;
    setSaving(true);
    setSaveError("");
    setSaved(false);
    setConflict(false);
    try {
      const response = await fetch("/api/admin/enquiries/" + record.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          archive !== undefined
            ? { version: record.version, archived: archive }
            : {
                version: record.version,
                status,
                internalNotes: notes,
                eventDate: date || null,
                followUpAt: followup ? new Date(followup + ":00+05:30").toISOString() : null,
                quotedAmount: amount === "" ? null : Number(amount),
              },
        ),
      });
      const result = await response.json();
      if (!response.ok) {
        setConflict(response.status === 409);
        throw new Error(result.error || "Could not save changes.");
      }
      await mutate();
      onSaved();
      setSaved(true);
      if (archive !== undefined) onClose();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save changes.");
    } finally {
      mutation.current = false;
      setSaving(false);
    }
  };
  const deleteEnquiry = async () => {
    if (!record || !deleteConfirm || mutation.current) return;
    mutation.current = true;
    setSaving(true);
    setSaveError("");
    setSaved(false);
    setConflict(false);
    try {
      const response = await fetch("/api/admin/enquiries/" + record.id, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: record.version }),
      });
      const result = await response.json();
      if (!response.ok) {
        setConflict(response.status === 409);
        throw new Error(result.error || "Could not delete this enquiry.");
      }
      await mutate(undefined, { revalidate: false });
      onClose();
      onSaved();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not delete this enquiry.");
    } finally {
      mutation.current = false;
      setSaving(false);
    }
  };
  return (
    <Dialog
      open={!!id}
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent className="event-detail-dialog">
        <DialogHeader>
          <DialogTitle className="event-detail-title">
            {record?.name || "Event enquiry"}
          </DialogTitle>
          <DialogDescription className="event-detail-description">
            {record
              ? `${record.reference} · Received ${eventTimestamp(record.created_at)} IST`
              : "Customer plans, follow-ups and enquiry history."}
          </DialogDescription>
        </DialogHeader>
        {isLoading && (
          <div className="event-state">
            <Loader2 className="animate-spin" />
            Loading enquiry…
          </div>
        )}
        {error && (
          <div className="event-error" role="alert">
            {error.message}
            <button onClick={() => mutate()}>Try again</button>
          </div>
        )}
        {record && (
          <>
            <div className="event-detail-summary">
              <EventStatusChip status={record.status} />
              <span>{record.service_name}</span>
              {record.archived_at && <span className="event-muted-badge">Archived</span>}
            </div>
            <div className="event-contact-actions">
              <a href={"tel:" + record.phone.replace(/[^+\d]/g, "")}>
                <Phone size={15} />
                {record.phone}
              </a>
              <a
                href={`https://wa.me/${customerPhone(record.phone)}?text=${encodeURIComponent(`Hi ${record.name}, this is Zapiboo about your ${record.service_name.toLowerCase()} enquiry (${record.reference}).`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="size-4" monochrome />
                WhatsApp
              </a>
              {record.email && (
                <a href={"mailto:" + record.email}>
                  <Mail size={15} />
                  Email customer
                </a>
              )}
            </div>
            <div className="event-detail-grid">
              <section>
                <h3>Celebration details</h3>
                <dl className="event-facts">
                  <div>
                    <dt>Service</dt>
                    <dd>{record.service_name}</dd>
                  </div>
                  <div>
                    <dt>Selected option</dt>
                    <dd>{record.option_name || "Open to ideas"}</dd>
                  </div>
                  <div>
                    <dt>Neighbourhood</dt>
                    <dd>{record.area_name || "Not shared yet"}</dd>
                  </div>
                  <div>
                    <dt>Requested date</dt>
                    <dd>{eventDate(record.event_date)}</dd>
                  </div>
                  <div>
                    <dt>Customer’s budget</dt>
                    <dd>{record.budget || "Not decided yet"}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{record.email || "Not provided"}</dd>
                  </div>
                </dl>
              </section>
              <section>
                <h3>Customer’s ideas</h3>
                <p className="event-customer-message">
                  {record.message ||
                    "No additional message. Ask about their preferred theme, venue and guest count."}
                </p>
                <Link
                  className="event-source"
                  href={safeRedirect(record.source_path, "/contact")}
                  target="_blank"
                >
                  View source page <ArrowUpRight size={14} />
                </Link>
                <span className="event-source-path">{record.source_path}</span>
              </section>
            </div>
            <form
              className="event-operation-form"
              onSubmit={(event) => {
                event.preventDefault();
                void save();
              }}
            >
              <div className="event-section-title">
                <h3>Plan & follow up</h3>
                <span>Internal workspace · IST</span>
              </div>
              <div className="event-edit-grid">
                <label>
                  Status
                  <select
                    aria-label="Status"
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value as EventEnquiry["status"]);
                      setSaved(false);
                    }}
                    disabled={saving}
                  >
                    {eventStatuses.map((stage) => (
                      <option key={stage} value={stage}>
                        {eventStatusLabels[stage]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Event date
                  <input
                    type="date"
                    aria-label="Event date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    disabled={saving}
                  />
                </label>
                <label>
                  Follow-up date & time (IST)
                  <input
                    type="datetime-local"
                    aria-label="Follow-up date & time (IST)"
                    value={followup}
                    onChange={(event) => setFollowup(event.target.value)}
                    disabled={saving}
                  />
                </label>
                <label>
                  Quoted amount (₹)
                  <input
                    type="number"
                    aria-label="Quoted amount (₹)"
                    min="0"
                    max="9999999999"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="No quote yet"
                    disabled={saving}
                  />
                </label>
                <label className="event-full">
                  Internal notes
                  <textarea
                    aria-label="Internal notes"
                    value={notes}
                    onChange={(event) => {
                      setNotes(event.target.value);
                      setSaved(false);
                    }}
                    maxLength={5000}
                    rows={4}
                    placeholder="Ideas discussed, venue requirements, next steps…"
                    disabled={saving}
                  />
                  <small>Only administrators can view these notes.</small>
                </label>
              </div>
              {saveError && !deleteConfirm && (
                <p role="alert" className="event-error">
                  {saveError}
                  {conflict && (
                    <button type="button" onClick={() => mutate()}>
                      Reload latest details
                    </button>
                  )}
                </p>
              )}
              <div className="event-save-row">
                <span aria-live="polite">
                  {saved && (
                    <>
                      <Check size={15} /> Changes saved
                    </>
                  )}
                </span>
                <button type="submit" className="event-primary-button" disabled={saving}>
                  {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}Save
                  changes
                </button>
              </div>
            </form>
            <section className="event-activity">
              <h3>
                <Clock3 size={16} />
                Enquiry timeline
              </h3>
              {data.activity.map((item) => (
                <div className="event-activity-row" key={item.id}>
                  <span className="event-activity-dot" />
                  <div>
                    <strong>
                      {item.action === "received"
                        ? "Enquiry received"
                        : item.action === "archived"
                          ? "Enquiry archived"
                          : item.action === "restored"
                            ? "Enquiry restored"
                            : item.from_status !== item.to_status
                              ? `${eventStatusLabels[item.from_status as EventEnquiry["status"]] || item.from_status} → ${eventStatusLabels[item.to_status as EventEnquiry["status"]] || item.to_status}`
                              : "Planning details updated"}
                    </strong>
                    <p>
                      {item.changed_fields
                        .filter((field) => field !== "status")
                        .map(
                          (field) =>
                            ({
                              internal_notes: "Internal notes",
                              event_date: "Event date",
                              follow_up_at: "Follow-up",
                              quoted_amount: "Quoted amount",
                              archived_at: "Archive state",
                            })[field] || field,
                        )
                        .join(" · ")}
                    </p>
                    <time>{eventTimestamp(item.created_at)} IST</time>
                  </div>
                </div>
              ))}
            </section>
            <div className="event-archive-row">
              {record.archived_at ? (
                <button onClick={() => save(false)} disabled={saving}>
                  <RotateCcw size={15} />
                  Restore enquiry
                </button>
              ) : archiveConfirm ? (
                <>
                  <span>Archive this enquiry? You can restore it later.</span>
                  <button onClick={() => save(true)} disabled={saving}>
                    Yes, archive
                  </button>
                  <button onClick={() => setArchiveConfirm(false)} disabled={saving}>Keep enquiry</button>
                </>
              ) : (
                <button onClick={() => {
                  setArchiveConfirm(true);
                  setDeleteConfirm(false);
                }} disabled={saving}>
                  <Archive size={15} />
                  Archive enquiry
                </button>
              )}
            </div>
            <div className="event-delete-row">
              {deleteConfirm ? (
                <div role="group" aria-label="Delete enquiry confirmation">
                  <p>
                    Permanently delete <strong>{record.reference}</strong> for {record.name}?
                    This removes the enquiry and its timeline and cannot be undone.
                  </p>
                  {saveError && (
                    <p className="event-error" role="alert">
                      {saveError}
                      {conflict && <button onClick={() => mutate()} disabled={saving}>Reload latest details</button>}
                    </p>
                  )}
                  <div>
                    <button className="event-delete-button" onClick={deleteEnquiry} disabled={saving || conflict}>
                      {saving ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                      Yes, permanently delete
                    </button>
                    <button onClick={() => {
                      setDeleteConfirm(false);
                      setSaveError("");
                    }} disabled={saving}>Cancel delete</button>
                  </div>
                </div>
              ) : (
                <button className="event-delete-button" onClick={() => {
                  setDeleteConfirm(true);
                  setArchiveConfirm(false);
                  setSaveError("");
                  setConflict(false);
                }} disabled={saving}>
                  <Trash2 size={15} />Delete enquiry
                </button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
