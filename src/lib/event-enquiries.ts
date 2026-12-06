export const eventStatuses = [
  "new",
  "contacted",
  "quoted",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type EventStatus = (typeof eventStatuses)[number];
export const eventStatusLabels: Record<EventStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quote sent",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};
export type EventEnquiry = {
  id: string;
  reference: string;
  name: string;
  phone: string;
  phone_digits: string;
  email: string | null;
  service_id: string;
  service_name: string;
  option_name: string;
  area_name: string;
  event_date: string | null;
  budget: string;
  subject: string;
  message: string;
  source_path: string;
  flagged: boolean;
  status: EventStatus;
  internal_notes: string;
  follow_up_at: string | null;
  quoted_amount: number | null;
  archived_at: string | null;
  version: number;
  request_hash: string;
  created_at: string;
  updated_at: string;
};
export type EnquiryActivity = {
  id: string;
  enquiry_id: string;
  actor_id: string | null;
  action: "received" | "updated" | "archived" | "restored";
  from_status: string | null;
  to_status: string | null;
  changed_fields: string[];
  created_at: string;
};
export type EventOverview = {
  total: number;
  new: number;
  active: number;
  confirmed: number;
  completed: number;
  followUpsDue: number;
  upcoming: number;
  confirmedQuoteValue: number;
};
export type EventCustomer = {
  key: string;
  name: string;
  phone: string;
  email: string | null;
  area_name: string;
  enquiries: number;
  bookings: number;
  last_activity: string;
  services: string[];
};
export type EventEnquiryPage = {
  rows: EventEnquiry[];
  total: number;
  page: number;
  pageSize: number;
};
export const eventDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }).format(new Date(value.length === 10 ? value + "T12:00:00+05:30" : value))
    : "Date to be decided";
export const eventTimestamp = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
export const eventToday = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  return `${parts.find((p) => p.type === "year")!.value}-${parts.find((p) => p.type === "month")!.value}-${parts.find((p) => p.type === "day")!.value}`;
};
export function followUpInput(value: string | null) {
  if (!value) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}
export const customerPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? "91" + digits : digits;
};
export function isEventDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
