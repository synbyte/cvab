-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('webadmin', 'court_admin');
CREATE TYPE "AnnouncementKind" AS ENUM ('banner', 'modal');
CREATE TYPE "AnnouncementSeverity" AS ENUM ('info', 'warning', 'urgent');
CREATE TYPE "DocumentProgram" AS ENUM ('dc_dosa');
CREATE TYPE "AccessibilityStatus" AS ENUM ('pending', 'processed', 'needs_review', 'failed');
CREATE TYPE "SmsCampaignKind" AS ENUM ('custom', 'reminder');
CREATE TYPE "SmsCampaignStatus" AS ENUM ('draft', 'scheduled', 'sending', 'sent', 'cancelled');
CREATE TYPE "DocumentEventType" AS ENUM ('view', 'download');

-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "display_name" TEXT,
    "role" "StaffRole" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "announcements" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "kind" "AnnouncementKind" NOT NULL,
    "title" TEXT,
    "body" TEXT NOT NULL,
    "severity" "AnnouncementSeverity" NOT NULL DEFAULT 'info',
    "hero_path" TEXT,
    "hero_alt" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT false,
    "starts_at" TIMESTAMP(3),
    "ends_at" TIMESTAMP(3),
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "documents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" TEXT NOT NULL,
    "program" "DocumentProgram" NOT NULL DEFAULT 'dc_dosa',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "original_path" TEXT,
    "accessible_path" TEXT,
    "external_url" TEXT,
    "mime_type" TEXT,
    "accessibility_status" "AccessibilityStatus" NOT NULL DEFAULT 'pending',
    "accessibility_notes" TEXT,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "document_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "document_id" UUID NOT NULL,
    "event_type" "DocumentEventType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sms_subscribers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "phone_e164" TEXT NOT NULL,
    "verified_at" TIMESTAMP(3),
    "consent_at" TIMESTAMP(3),
    "consent_text" TEXT,
    "opted_out_at" TIMESTAMP(3),
    "opt_in_ip" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sms_subscribers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sms_campaigns" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "body" TEXT NOT NULL,
    "kind" "SmsCampaignKind" NOT NULL DEFAULT 'custom',
    "scheduled_at" TIMESTAMP(3),
    "sent_at" TIMESTAMP(3),
    "status" "SmsCampaignStatus" NOT NULL DEFAULT 'draft',
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sms_campaigns_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sms_deliveries" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "campaign_id" UUID NOT NULL,
    "subscriber_id" UUID NOT NULL,
    "twilio_sid" TEXT,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sms_deliveries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "sms_subscribers_phone_e164_key" ON "sms_subscribers"("phone_e164");
CREATE INDEX "document_events_document_id_idx" ON "document_events"("document_id");
CREATE INDEX "document_events_created_at_idx" ON "document_events"("created_at");
CREATE INDEX "sms_deliveries_campaign_id_idx" ON "sms_deliveries"("campaign_id");

ALTER TABLE "document_events" ADD CONSTRAINT "document_events_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "sms_deliveries" ADD CONSTRAINT "sms_deliveries_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "sms_campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "sms_deliveries" ADD CONSTRAINT "sms_deliveries_subscriber_id_fkey" FOREIGN KEY ("subscriber_id") REFERENCES "sms_subscribers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Helper: staff role from JWT app_metadata (not user_metadata)
CREATE OR REPLACE FUNCTION public.jwt_staff_role()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT auth.jwt() -> 'app_metadata' ->> 'role';
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce(public.jwt_staff_role() IN ('webadmin', 'court_admin'), false);
$$;

CREATE OR REPLACE FUNCTION public.is_webadmin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce(public.jwt_staff_role() = 'webadmin', false);
$$;

-- RLS
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "announcements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "documents" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "document_events" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sms_subscribers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sms_campaigns" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sms_deliveries" ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles_select_staff" ON "profiles" FOR SELECT TO authenticated
  USING (public.is_staff());
CREATE POLICY "profiles_update_self" ON "profiles" FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- announcements: staff full CRUD; no public direct read (server uses service role for public)
CREATE POLICY "announcements_staff_all" ON "announcements" FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- documents: staff full CRUD
CREATE POLICY "documents_staff_all" ON "documents" FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- document_events: staff read; inserts via service role from API
CREATE POLICY "document_events_staff_select" ON "document_events" FOR SELECT TO authenticated
  USING (public.is_staff());

-- sms_subscribers: staff read only
CREATE POLICY "sms_subscribers_staff_select" ON "sms_subscribers" FOR SELECT TO authenticated
  USING (public.is_staff());

-- sms campaigns & deliveries: staff
CREATE POLICY "sms_campaigns_staff_all" ON "sms_campaigns" FOR ALL TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());
CREATE POLICY "sms_deliveries_staff_select" ON "sms_deliveries" FOR SELECT TO authenticated
  USING (public.is_staff());

-- Storage bucket + policies: see prisma/storage_setup.sql (run after creating court-files bucket)