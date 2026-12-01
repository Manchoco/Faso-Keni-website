"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { volunteers } from "@/lib/schema";

const STATUSES = ["nouveau", "contacte", "archive"] as const;

export async function setVolunteerStatus(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const status = String(form.get("status"));
  if (!Number.isInteger(id) || !STATUSES.includes(status as (typeof STATUSES)[number])) return;
  await db().update(volunteers).set({ status: status as (typeof STATUSES)[number] }).where(eq(volunteers.id, id));
  revalidatePath("/admin/benevoles");
}

export async function deleteVolunteer(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || form.get("confirm") !== "on") return;
  await db().delete(volunteers).where(eq(volunteers.id, id));
  revalidatePath("/admin/benevoles");
}
