import { db } from "@/lib/db";
import { getSessionEmail } from "@/lib/session";
import { NextResponse } from "next/server";

const SUPERADMIN_EMAIL = (process.env.SUPERADMIN_EMAIL || "").toLowerCase();

async function requireSuperAdmin() {
  const email = await getSessionEmail();
  return email === SUPERADMIN_EMAIL ? email : null;
}

export async function GET() {
  if (!await requireSuperAdmin()) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const [rows] = await db.execute(
    "SELECT * FROM whitelisted_emails ORDER BY created_at DESC"
  );
  return NextResponse.json({ entries: rows });
}

export async function POST(req) {
  const addedBy = await requireSuperAdmin();
  if (!addedBy) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { value } = await req.json();
  if (!value) return NextResponse.json({ error: "Value required" }, { status: 400 });

  const normalized = value.trim().toLowerCase();
  const type = normalized.includes("@") ? "Email" : "Domain";

  await db.execute(
    "INSERT INTO whitelisted_emails (email_or_domain, type, added_by, created_at) VALUES (?, ?, ?, NOW())",
    [normalized, type, addedBy]
  );

  return NextResponse.json({ ok: true });
}
