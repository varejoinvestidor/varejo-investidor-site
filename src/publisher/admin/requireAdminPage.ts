import { cache } from "react";
import { redirect } from "next/navigation";
import type { PublisherRole } from "../types";
import {
  canAccessPartnership,
  canAccessPartnershipRestricted,
  canManageTaxonomy,
  canManageUsers,
  canPublish,
  canViewSiteAnalytics,
} from "../permissions";
import { getPublisherSession, getPublisherPageSession } from "../supabase/server";

export async function requireStaffPage() {
  const { user, profile } = await getPublisherSession();
  if (!user || !profile) redirect("/admin/login?returnTo=/admin");
  return profile;
}

export async function requireAdminPage() {
  const profile = await requireStaffPage();
  if (profile.role !== "admin") redirect("/admin");
  return profile;
}

export async function requireTaxonomyAdminPage() {
  const profile = await requireStaffPage();
  if (!canManageTaxonomy(profile.role)) redirect("/admin");
  return profile;
}

export async function requirePublisherManagerPage() {
  const profile = await requireStaffPage();
  if (!canPublish(profile.role)) redirect("/admin");
  return profile;
}

/** Read-only Publisher page guard. Keep write actions and other areas on fresh auth. */
export async function requirePublisherManagerRenderPage() {
  const { user, profile } = await getPublisherPageSession();
  if (!user || !profile) redirect("/admin/login?returnTo=/admin");
  if (!canPublish(profile.role)) redirect("/admin");
  return profile;
}

export const requireSiteAnalyticsPage = cache(async function requireSiteAnalyticsPage() {
  const { user, profile } = await getPublisherPageSession();
  if (!user || !profile) redirect("/admin/login?returnTo=/admin");
  if (!canViewSiteAnalytics(profile.role)) redirect("/admin");
  return profile;
});

export async function requirePartnershipPage() {
  const profile = await requireStaffPage();
  if (!canAccessPartnership(profile.role)) redirect("/admin");
  return profile;
}

export async function requirePartnershipRestrictedPage() {
  const profile = await requireStaffPage();
  if (!canAccessPartnershipRestricted(profile.role)) redirect("/admin/partnership");
  return profile;
}

export async function requireUsersAdminPage() {
  const profile = await requireStaffPage();
  if (!canManageUsers(profile.role)) redirect("/admin");
  return profile;
}

export function roleMayEditSiteSettings(role: PublisherRole) {
  return role === "admin";
}
