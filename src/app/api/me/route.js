import { getSessionEmail } from "@/lib/session";
import { NextResponse } from "next/server";

const SUPERADMIN_EMAIL = (process.env.SUPERADMIN_EMAIL || "").toLowerCase();

export async function GET() {
  const email = await getSessionEmail();
  if (!email) return NextResponse.json({ email: null }, { status: 401 });
  return NextResponse.json({ email, isSuperAdmin: email === SUPERADMIN_EMAIL });
}
