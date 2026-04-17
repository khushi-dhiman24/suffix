import { db } from "@/lib/db";
import { getSessionEmail } from "@/lib/session";
import { NextResponse } from "next/server";

const SUPERADMIN_EMAIL = (process.env.SUPERADMIN_EMAIL || "").toLowerCase();

async function requireSuperAdmin() {
  const email = await getSessionEmail();
  return email === SUPERADMIN_EMAIL ? email : null;
}

export async function DELETE(_req, { params }) {
  if (!await requireSuperAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  await db.execute("DELETE FROM whitelisted_emails WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req, { params }) {
  if (!await requireSuperAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const body = await req.json();

  if ("is_active" in body) {
    await db.execute("UPDATE whitelisted_emails SET is_active = ? WHERE id = ?", [body.is_active ? 1 : 0, id]);
  }

  if ("value" in body) {
    const normalized = body.value.trim().toLowerCase();
    const type = normalized.includes("@") ? "Email" : "Domain";
    await db.execute(
      "UPDATE whitelisted_emails SET email_or_domain = ?, type = ? WHERE id = ?",
      [normalized, type, id]
    );
  }

  return NextResponse.json({ ok: true });
}
