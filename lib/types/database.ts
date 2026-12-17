export type Announcement = {
  id: string;
  kind: "banner" | "modal";
  title: string | null;
  body: string;
  severity: "info" | "warning" | "urgent";
  hero_path: string | null;
  hero_alt: string | null;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type DocumentRow = {
  id: string;
  title: string;
  program: "dc_dosa";
  sort_order: number;
  original_path: string | null;
  accessible_path: string | null;
  external_url: string | null;
  mime_type: string | null;
  accessibility_status: "pending" | "processed" | "needs_review" | "failed";
  accessibility_notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type SmsSubscriber = {
  id: string;
  phone_e164: string;
  verified_at: string | null;
  consent_at: string | null;
  consent_text: string | null;
  opted_out_at: string | null;
  opt_in_ip: string | null;
  created_at: string;
  updated_at: string;
};

export type SmsCampaign = {
  id: string;
  body: string;
  kind: "custom" | "reminder";
  scheduled_at: string | null;
  sent_at: string | null;
  status: "draft" | "scheduled" | "sending" | "sent" | "cancelled";
  created_by: string | null;
  created_at: string;
  updated_at: string;
};