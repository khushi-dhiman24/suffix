<<<<<<< HEAD
import { db } from "@/lib/db";
import { setSessionCookie } from "@/lib/session";

export async function POST(req) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return Response.json(
        { success: false, message: "Email and OTP are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [rows] = await db.execute(
      `SELECT * FROM otp_tokens
       WHERE email = ? AND otp_code = ?
       AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)`,
      [normalizedEmail, otp]
    );

    if (rows.length === 0) {
      return Response.json(
        { success: false, message: "Invalid or expired OTP." },
        { status: 400 }
      );
    }

    // Delete OTP after success
    await db.execute(`DELETE FROM otp_tokens WHERE email = ?`, [
      normalizedEmail,
    ]);

    await setSessionCookie(normalizedEmail);

    return Response.json({ success: true });

  } catch (err) {
    console.error(err);
    return Response.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
=======
import { db } from "@/lib/db";
import { setSessionCookie } from "@/lib/session";

export async function POST(req) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return Response.json(
        { success: false, message: "Email and OTP are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [rows] = await db.execute(
      `SELECT * FROM otp_tokens
       WHERE email = ? AND otp_code = ?
       AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)`,
      [normalizedEmail, otp]
    );

    if (rows.length === 0) {
      return Response.json(
        { success: false, message: "Invalid or expired OTP." },
        { status: 400 }
      );
    }

    // Delete OTP after success
    await db.execute(`DELETE FROM otp_tokens WHERE email = ?`, [
      normalizedEmail,
    ]);

    await setSessionCookie(normalizedEmail);

    return Response.json({ success: true });

  } catch (err) {
    console.error(err);
    return Response.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
>>>>>>> ce5e6a8e5954e70ac94d4efbaff1c4e8276e6697
}