"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Inbox,
  Layers3,
  Loader2,
  LogOut,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { familyServices } from "@/lib/family-service-catalog";
import { celebrationPages } from "@/lib/celebration-pages";
import {
  eventDate,
  eventStatusLabels,
  eventStatuses,
  eventTimestamp,
  eventToday,
  type EventCustomer,
  type EventEnquiry,
  type EventEnquiryPage,
  type EventOverview,
} from "@/lib/event-enquiries";
import { EventEnquiryDetail, EventStatusChip, eventAdminFetch } from "./EventEnquiryDetail";

type View = "enquiries" | "calendar" | "customers" | "services";
const views = [
  { id: "enquiries", label: "Enquiry inbox", icon: Inbox },
  { id: "calendar", label: "Event calendar", icon: CalendarDays },
  { id: "customers", label: "Customers", icon: Users },
  { id: "services", label: "Service library", icon: Layers3 },
] as const;
type CustomerPage = { rows: EventCustomer[]; total: number; page: number; pageSize: number };
const labels: Record<View, { title: string; description: string }> = {
  enquiries: {
    title: "Every celebration starts here.",
    description: "Your enquiry inbox, from the first idea to the final celebration.",
  },
  calendar: {
    title: "Make room for special days.",
    description: "Upcoming event dates and the plans that need your attention.",
  },
  customers: {
    title: "The people behind the moments.",
    description: "Guest and signed-in customers, brought together from celebration enquiries.",
  },
  services: {
    title: "A world of celebrations.",
    description: "The occasions, experiences and thoughtful extras available on your website.",
  },
};

export function EventAdminWorkspace() {
  const router = useRouter();
  const { mutate: refreshAdminData } = useSWRConfig();
  const [view, setView] = useState<View>("enquiries");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [service, setService] = useState("all");
  const [page, setPage] = useState(1);
  const [archived, setArchived] = useState(false);
  const [due, setDue] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [authError, setAuthError] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);
  const {
    data: overview,
    error: overviewError,
    mutate: refreshOverview,
  } = useSWR<EventOverview>("/api/admin/enquiries?mode=overview", eventAdminFetch, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
  });
  const params = useMemo(
    () =>
      new URLSearchParams({
        mode: view === "calendar" ? "calendar" : view === "customers" ? "customers" : "enquiries",
        q: debouncedSearch,
        page: String(page),
        status,
        service,
        archived: String(archived),
        ...(due ? { due: "true" } : {}),
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      }),
    [view, debouncedSearch, page, status, service, archived, due, from, to],
  );
  const key = view === "services" ? null : "/api/admin/enquiries?" + params.toString();
  const {
    data,
    error,
    isLoading,
    isValidating,
    mutate: refreshRows,
  } = useSWR<EventEnquiryPage | CustomerPage>(key, eventAdminFetch, {
    refreshInterval: 15000,
    revalidateOnFocus: true,
    // Customer summaries and enquiries have different shapes. Reusing the
    // previous tab's rows can crash the dashboard while its request is pending.
    keepPreviousData: false,
  });
  const enquiries = (data as EventEnquiryPage)?.rows ?? [];
  const customers = (data as CustomerPage)?.rows ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / 25));
  useEffect(() => {
    if (data && page > Math.max(1, Math.ceil(data.total / 25)))
      setPage(Math.max(1, Math.ceil(data.total / 25)));
  }, [data, page]);
  const changeView = (next: View) => {
    setView(next);
    setPage(1);
    setSearch("");
    setDebouncedSearch("");
    setStatus("all");
    setService("all");
    setArchived(false);
    setDue(false);
    setFrom("");
    setTo("");
  };
  const refreshed = () => {
    // A change also affects cached inbox filters, calendar and customer totals.
    // Clear inactive views so switching tabs cannot bring back a deleted lead.
    void refreshAdminData(
      (key) => typeof key === "string" && key.startsWith("/api/admin/enquiries?"),
      undefined,
      { revalidate: true },
    );
  };
  const signOut = async () => {
    setSigningOut(true);
    setAuthError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setAuthError("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };
  const exportPage = () => {
    const cell = (value: unknown) => {
      let text = String(value ?? "");
      if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
      return '"' + text.replaceAll('"', '""') + '"';
    };
    const headings = [
      "Reference",
      "Customer",
      "WhatsApp",
      "Email",
      "Service",
      "Option",
      "Area",
      "Event date",
      "Budget",
      "Status",
      "Quote (INR)",
      "Follow-up",
      "Received",
      "Source",
    ];
    const csv = [
      headings,
      ...enquiries.map((row) => [
        row.reference,
        row.name,
        row.phone,
        row.email,
        row.service_name,
        row.option_name,
        row.area_name,
        row.event_date,
        row.budget,
        eventStatusLabels[row.status],
        row.quoted_amount,
        row.follow_up_at,
        row.created_at,
        row.source_path,
      ]),
    ]
      .map((row) => row.map(cell).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "zapiboo-event-enquiries-page-" + page + ".csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const metric = (filter: "all" | "new" | "confirmed" | "due") => {
    changeView("enquiries");
    if (filter === "due") setDue(true);
    else setStatus(filter);
  };
  return (
    <div className="event-admin">
      <aside className="event-admin-sidebar">
        <div className="event-admin-brand">
          <Logo imageClassName="h-10" />
          <span>EVENT OPERATIONS</span>
        </div>
        <nav aria-label="Event administration">
          {views.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? "is-active" : ""}
              onClick={() => changeView(item.id)}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
              {item.id === "enquiries" && !!overview?.new && <b>{overview.new}</b>}
            </button>
          ))}
        </nav>
        <div className="event-admin-sidebar-note">
          <span>
            <ShieldCheck size={16} />
            Private workspace
          </span>
          <p>Customer details and internal notes are visible to administrators only.</p>
        </div>
        <Link className="event-admin-website" href="/" target="_blank">
          View website <ArrowUpRight size={15} />
        </Link>
      </aside>
      <div className="event-admin-main">
        <header className="event-admin-topbar">
          <span>
            <span className="event-sync-dot" />
            Refreshes every 15 seconds
          </span>
          <div>
            <button className="event-quiet-button" onClick={refreshed} disabled={isValidating}>
              <RefreshCw size={16} className={isValidating ? "animate-spin" : ""} />
              Refresh
            </button>
            <button className="event-quiet-button" onClick={signOut} disabled={signingOut}>
              <LogOut size={16} />
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </header>
        {authError && (
          <p className="event-error" role="alert">
            {authError}
          </p>
        )}
        <div className="event-admin-heading">
          <div>
            <span className="event-admin-eyebrow">
              <Sparkles size={14} />
              ZAPIBOO EVENTS
            </span>
            <h1>{labels[view].title}</h1>
            <p>{labels[view].description}</p>
          </div>
          <span className="event-date-today">
            <CalendarDays size={15} />
            {eventDate(eventToday())}
          </span>
        </div>
        <div className="event-metrics">
          {[
            { label: "All enquiries", value: overview?.total, icon: Inbox, filter: "all" },
            { label: "Awaiting first reply", value: overview?.new, icon: Sparkles, filter: "new" },
            {
              label: "Confirmed celebrations",
              value: overview?.confirmed,
              icon: CheckCircle2,
              filter: "confirmed",
            },
            { label: "Follow-ups due", value: overview?.followUpsDue, icon: Clock3, filter: "due" },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => metric(item.filter as "all" | "new" | "confirmed" | "due")}
            >
              <span className="event-metric-label">
                {item.label}
                <item.icon size={17} />
              </span>
              <strong>{item.value ?? "—"}</strong>
              <span className="event-metric-link">
                Open enquiries <ArrowUpRight size={13} />
              </span>
            </button>
          ))}
        </div>
        {overviewError && (
          <p className="event-error" role="alert">
            Overview could not refresh. {overviewError.message}
            <button onClick={() => refreshOverview()}>Retry</button>
          </p>
        )}
        {view === "services" ? (
          <section className="event-service-library">
            <div className="event-section-title">
              <h2>Your celebration collection</h2>
              <span>
                {familyServices.length} main categories · {celebrationPages.length} service pages
              </span>
            </div>
            <div className="event-service-grid">
              {familyServices.map((item) => (
                <article key={item.id}>
                  <div>
                    <Image
                      src={item.image_url}
                      alt=""
                      width={90}
                      height={70}
                      sizes="90px"
                      quality={60}
                    />
                    <span>{item.types.length} options</span>
                  </div>
                  <h3>{item.name}</h3>
                  <p>{item.tagline}</p>
                  <ul>
                    {item.types.slice(0, 3).map((type) => (
                      <li key={type}>{type}</li>
                    ))}
                  </ul>
                  <Link href={"/bangalore/" + item.id} target="_blank">
                    Preview service <ArrowUpRight size={16} />
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="event-data-panel">
            <div className="event-section-title">
              <div>
                <h2>
                  {view === "calendar"
                    ? "Upcoming event plans"
                    : view === "customers"
                      ? "Your celebration customers"
                      : archived
                        ? "Archived enquiries"
                        : due
                          ? "Follow-ups needing attention"
                          : "Celebration enquiries"}
                </h2>
                <p>
                  {view === "calendar"
                    ? "Dates are planning requests until the enquiry is confirmed."
                    : view === "customers"
                      ? "Contacts are grouped by WhatsApp number, including guest submissions."
                      : "Every website enquiry arrives here with its selected service and source page."}
                </p>
              </div>
              {view !== "customers" && (
                <button
                  className="event-quiet-button"
                  onClick={exportPage}
                  disabled={!enquiries.length}
                >
                  <ArrowDownToLine size={15} />
                  Export page
                </button>
              )}
            </div>
            <div className="event-filters">
              <label className="event-search">
                <Search size={17} />
                <input
                  aria-label="Search event enquiries"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={
                    view === "customers"
                      ? "Search name, WhatsApp or email…"
                      : "Search customer, service, area or reference…"
                  }
                />
              </label>
              {view !== "customers" && (
                <>
                  <select
                    aria-label="Filter by enquiry status"
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="all">All statuses</option>
                    {eventStatuses.map((stage) => (
                      <option key={stage} value={stage}>
                        {eventStatusLabels[stage]}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter by celebration service"
                    value={service}
                    onChange={(event) => {
                      setService(event.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="all">All celebrations</option>
                    {celebrationPages.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
            {view !== "customers" && (
              <div className="event-filter-extras">
                <div>
                  <button
                    className={archived ? "is-active" : ""}
                    onClick={() => {
                      setArchived((value) => !value);
                      setPage(1);
                    }}
                  >
                    {archived ? "Showing archived" : "Show archived"}
                  </button>
                  <button
                    className={due ? "is-active" : ""}
                    onClick={() => {
                      setDue((value) => !value);
                      setPage(1);
                    }}
                  >
                    Follow-ups due
                  </button>
                </div>
                <div>
                  <label>
                    Event from
                    <input
                      aria-label="Event start date"
                      type="date"
                      value={from}
                      onChange={(event) => {
                        setFrom(event.target.value);
                        setPage(1);
                      }}
                    />
                  </label>
                  <label>
                    to
                    <input
                      aria-label="Event end date"
                      type="date"
                      value={to}
                      onChange={(event) => {
                        setTo(event.target.value);
                        setPage(1);
                      }}
                    />
                  </label>
                </div>
              </div>
            )}
            {error && (
              <div className="event-error" role="alert">
                {error.message}
                <button onClick={() => refreshRows()}>Try again</button>
              </div>
            )}
            {isLoading && !data ? (
              <div className="event-state">
                <Loader2 className="animate-spin" />
                Loading celebration enquiries…
              </div>
            ) : !error && total === 0 ? (
              <div className="event-state event-empty">
                <span>
                  <Inbox size={30} />
                </span>
                <h3>
                  {search || status !== "all" || service !== "all" || due || from || to
                    ? "No enquiries match these filters."
                    : view === "customers"
                      ? "Your customer list starts with the first enquiry."
                      : view === "calendar"
                        ? "No upcoming event dates yet."
                        : archived
                          ? "No archived enquiries."
                          : "Your next celebration starts here."}
                </h3>
                <p>
                  {view === "calendar"
                    ? "Add an event date inside an enquiry to include it in this view."
                    : "Website form submissions will appear automatically. Try refreshing or changing your filters."}
                </p>
                <button className="event-quiet-button" onClick={() => changeView(view)}>
                  Clear filters
                </button>
              </div>
            ) : view === "customers" ? (
              <div className="event-customer-grid">
                {customers.map((customer) => (
                  <article key={customer.key}>
                    <div className="event-customer-head">
                      <span>
                        {customer.name
                          .split(" ")
                          .slice(0, 2)
                          .map((name) => name[0])
                          .join("")}
                      </span>
                      <div>
                        <h3>{customer.name}</h3>
                        <p>{customer.area_name || "Bangalore"}</p>
                      </div>
                    </div>
                    <p>{customer.phone}</p>
                    {customer.email && <p>{customer.email}</p>}
                    <div className="event-customer-stats">
                      <span>
                        <b>{customer.enquiries}</b> enquiries
                      </span>
                      <span>
                        <b>{customer.bookings}</b> confirmed / completed
                      </span>
                    </div>
                    <span className="event-customer-last">
                      Last enquiry {eventDate(customer.last_activity)}
                    </span>
                    <button
                      onClick={() => {
                        changeView("enquiries");
                        setSearch(customer.key);
                      }}
                    >
                      View enquiries <ArrowUpRight size={15} />
                    </button>
                  </article>
                ))}
              </div>
            ) : view === "calendar" ? (
              <div className="event-calendar-list">
                {enquiries.map((row) => (
                  <button key={row.id} onClick={() => setSelected(row.id)}>
                    <span className="event-calendar-date">
                      <strong>{row.event_date?.slice(8)}</strong>
                      <span>
                        {row.event_date &&
                          new Intl.DateTimeFormat("en-IN", {
                            month: "short",
                            timeZone: "Asia/Kolkata",
                          }).format(new Date(row.event_date + "T12:00:00+05:30"))}
                      </span>
                    </span>
                    <span className="event-calendar-copy">
                      <strong>{row.service_name}</strong>
                      <span>
                        {row.name} · {row.area_name || "Area to be confirmed"}
                      </span>
                      <small>{row.option_name || row.reference}</small>
                    </span>
                    <EventStatusChip status={row.status} />
                    <ChevronRight size={18} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="event-enquiry-list">
                {enquiries.map((row) => (
                  <button
                    className="event-enquiry-row"
                    key={row.id}
                    onClick={() => setSelected(row.id)}
                    aria-label={`View enquiry ${row.reference}`}
                  >
                    <span className="event-enquiry-avatar">
                      {row.name
                        .split(" ")
                        .slice(0, 2)
                        .map((name) => name[0])
                        .join("")}
                    </span>
                    <span className="event-enquiry-person">
                      <strong>{row.name}</strong>
                      <small>{row.reference}</small>
                      <span>{row.phone}</span>
                    </span>
                    <span className="event-enquiry-occasion">
                      <strong>{row.service_name}</strong>
                      <span>{row.option_name || row.subject}</span>
                      <small>
                        <MapPin size={12} />
                        {row.area_name || "Bangalore · area not shared"}
                      </small>
                    </span>
                    <span className="event-enquiry-when">
                      <strong>{eventDate(row.event_date)}</strong>
                      <small>Received {eventTimestamp(row.created_at)} IST</small>
                      {row.follow_up_at && (
                        <span
                          className={
                            new Date(row.follow_up_at).getTime() <= Date.now() &&
                            row.status !== "completed" &&
                            row.status !== "cancelled"
                              ? "event-followup-overdue"
                              : ""
                          }
                        >
                          <Clock3 size={12} />
                          Follow-up {eventTimestamp(row.follow_up_at)}
                        </span>
                      )}
                    </span>
                    <EventStatusChip status={row.status} />
                    <ChevronRight className="event-row-arrow" size={18} />
                  </button>
                ))}
              </div>
            )}
            {!!data && total > 0 && (
              <div className="event-pagination">
                <span>
                  {(page - 1) * 25 + 1}–{Math.min(page * 25, total)} of {total}{" "}
                  {view === "customers" ? "customers" : "enquiries"}
                </span>
                <div>
                  <button
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={page === 1 || isValidating}
                    aria-label="Previous page"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <span>
                    Page {page} of {pages}
                  </span>
                  <button
                    onClick={() => setPage((value) => value + 1)}
                    disabled={page >= pages || isValidating}
                    aria-label="Next page"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
        <footer className="event-admin-footer">
          <span>
            <ShieldCheck size={13} />
            Zapiboo Events · Private administration
          </span>
          <span>All event times shown in India Standard Time.</span>
        </footer>
      </div>
      <EventEnquiryDetail id={selected} onClose={() => setSelected(null)} onSaved={refreshed} />
    </div>
  );
}
