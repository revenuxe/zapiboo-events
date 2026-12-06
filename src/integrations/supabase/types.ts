import type { EventEnquiry, EnquiryActivity } from "@/lib/event-enquiries";
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};
type Profile = {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  whatsapp: string | null;
  address: string | null;
  locality: string | null;
  pincode: string | null;
  lat: number | null;
  lng: number | null;
  created_at: string;
  updated_at: string;
};
type Role = {
  id: string;
  user_id: string;
  role: "admin" | "moderator" | "user";
  created_at: string;
};
export type Database = {
  __InternalSupabase: { PostgrestVersion: "14.5" };
  public: {
    Tables: {
      event_enquiries: Table<
        EventEnquiry,
        never,
        Partial<
          Omit<EventEnquiry, "id" | "reference" | "request_hash" | "created_at" | "phone_digits">
        >
      >;
      event_enquiry_activity: Table<EnquiryActivity, never, never>;
      user_profiles: Table<Profile, Partial<Profile> & { user_id: string }>;
      user_roles: Table<Role, Partial<Role> & { user_id: string; role: Role["role"] }>;
    };
    Views: Record<string, never>;
    Functions: {
      submit_event_enquiry: { Args: { p_id: string; p_payload: Json }; Returns: Json };
      event_admin_overview: { Args: never; Returns: Json };
      event_admin_customers: {
        Args: { p_search?: string; p_limit?: number; p_offset?: number };
        Returns: Json;
      };
      event_enquiry_health: { Args: never; Returns: boolean };
      admin_exists: { Args: never; Returns: boolean };
      claim_first_admin: { Args: never; Returns: boolean };
      has_role: { Args: { _user_id: string; _role: Role["role"] }; Returns: boolean };
    };
    Enums: { app_role: Role["role"] };
    CompositeTypes: Record<string, never>;
  };
};
