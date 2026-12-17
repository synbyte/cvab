"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireStaff } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { getSiteUrl } from "@/lib/site-url";

export async function inviteCourtAdmin(email: string, displayName?: string) {
  await requireStaff("webadmin");
  const admin = createAdminClient();
  const siteUrl = getSiteUrl();

  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: displayName ? { display_name: displayName } : undefined,
    redirectTo: `${siteUrl}/auth/callback?next=/court-admin`,
  });

  if (error) return { error: error.message };

  if (data.user) {
    await admin.auth.admin.updateUserById(data.user.id, {
      app_metadata: { role: "court_admin" },
    });
    await admin.from("profiles").upsert({
      id: data.user.id,
      email,
      display_name: displayName ?? null,
      role: "court_admin",
      updated_at: new Date().toISOString(),
    });
  }

  revalidatePath("/webadmin/staff");
  return { success: true };
}

export async function sendStaffPasswordReset(email: string) {
  await requireStaff("webadmin");
  const admin = createAdminClient();
  const siteUrl = getSiteUrl();

  const { error } = await admin.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/login`,
  });
  if (error) return { error: error.message };
  return { success: true };
}

export async function setStaffDisabled(userId: string, ban: boolean) {
  await requireStaff("webadmin");
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: ban ? "876000h" : "none",
  });
  if (error) return { error: error.message };
  revalidatePath("/webadmin/staff");
  return { success: true };
}

export async function bootstrapFromForm(formData: FormData) {
  return bootstrapWebadmin(
    formData.get("email") as string,
    formData.get("password") as string,
    formData.get("secret") as string
  );
}

export async function inviteCourtAdminFromForm(formData: FormData) {
  const email = formData.get("email") as string;
  const name = formData.get("display_name") as string;
  return inviteCourtAdmin(email, name || undefined);
}

export async function sendStaffPasswordResetFromForm(formData: FormData) {
  return sendStaffPasswordReset(formData.get("email") as string);
}

export async function disableCourtAdminFromForm(formData: FormData) {
  return setStaffDisabled(formData.get("userId") as string, true);
}

export async function bootstrapWebadmin(
  email: string,
  password: string,
  secret: string
) {
  const expected = process.env.WEBADMIN_BOOTSTRAP_SECRET;
  if (!expected || secret !== expected) {
    return { error: "Invalid bootstrap secret" };
  }
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { role: "webadmin" },
  });
  if (error) return { error: error.message };
  if (data.user) {
    await admin.from("profiles").upsert({
      id: data.user.id,
      email,
      role: "webadmin",
      updated_at: new Date().toISOString(),
    });
  }
  return {
    success: true,
    message:
      "Set WEBADMIN_BOOTSTRAP_SECRET in env and remove bootstrap route access after first login.",
  };
}