import { connectDB } from "../../../lib/db";
import { NextResponse } from "next/server";

export async function POST(request) {
  const { email, password } = await request.json();

  const db = await connectDB();

  const [rows] = await db.execute(
    "SELECT * FROM admins WHERE email = ? AND password = ?",
    [email, password]
  );

  if (rows.length > 0) {
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false });
}