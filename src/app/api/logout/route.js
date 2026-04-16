import { deleteSessionCookie } from "@/lib/session";
import { NextResponse } from "next/server";

export async function POST(req) {
  await deleteSessionCookie();
  const base = new URL(req.url).origin;
  return NextResponse.redirect(new URL("/", base));
}
