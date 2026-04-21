<<<<<<< HEAD
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendOTP } from "@/lib/email";

const SUPERADMIN_EMAIL = (process.env.SUPERADMIN_EMAIL || "").toLowerCase();
const OTP_TESTING_MODE = ["true", "1"].includes(
    (process.env.OTP_TESTING_MODE || "").toLowerCase()
);

export async function POST(req) {
    try {
        const body = await req.json();
        const email = (body.email || "").trim().toLowerCase();

        if (!email || !email.includes("@")) {
            return NextResponse.json(
                { ok: false, msg: "Invalid email" },
                { status: 400 }
            );
        }

        // console.log("Incoming body:", body);
        // console.log("Email:", email);

        const domain = email.split("@")[1];

        // Step 1: Superadmin check
        let isAllowed = email === SUPERADMIN_EMAIL;

        // Step 2: Whitelist check (email match OR domain match, active entries only)
        if (!isAllowed) {
            const [rows] = await db.execute(
                `SELECT COUNT(*) as cnt FROM whitelisted_emails
                 WHERE is_active = 1
                 AND (
                   (type = 'Email'  AND email_or_domain = ?)
                   OR
                   (type = 'Domain' AND email_or_domain = ?)
                 )`,
                [email, domain]
            );

            isAllowed = rows[0].cnt > 0;
        }

        if (!isAllowed) {
            return NextResponse.json(
                { ok: false, msg: "This email or domain is not authorized to log in." },
                { status: 403 }
            );
        }

        // Step 3: Generate OTP
        const otp = OTP_TESTING_MODE
            ? "0000"
            : Math.floor(1000 + Math.random() * 9000).toString();

        // Step 4: Delete old OTP (simple replacement)
        await db.execute(`DELETE FROM otp_tokens WHERE email = ?`, [email]);

        // Step 5: Insert new OTP
        try {
            await db.execute(
                `INSERT INTO otp_tokens (email, otp_code) VALUES (?, ?)`,
                [email, otp]
            );
            console.log("OTP saved in DB");
        } catch (err) {
            console.error("DB Insert Error", err);
        }

        // Step 6: Send Email
        if (!OTP_TESTING_MODE) {
            await sendOTP(email, otp);
        }

        return NextResponse.json({
            ok: true,
            msg: "OTP sent successfully",
        });

    } catch (err) {
        console.error(err);
        return NextResponse.json(
            { ok: false, msg: "Server error" },
            { status: 500 }
        );
    }
=======
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendOTP } from "@/lib/email";

const SUPERADMIN_EMAIL = (process.env.SUPERADMIN_EMAIL || "").toLowerCase();
const OTP_TESTING_MODE = ["true", "1"].includes(
    (process.env.OTP_TESTING_MODE || "").toLowerCase()
);

export async function POST(req) {
    try {
        const body = await req.json();
        const email = (body.email || "").trim().toLowerCase();

        if (!email || !email.includes("@")) {
            return NextResponse.json(
                { ok: false, msg: "Invalid email" },
                { status: 400 }
            );
        }

        // console.log("Incoming body:", body);
        // console.log("Email:", email);

        const domain = email.split("@")[1];

        // Step 1: Superadmin check
        let isAllowed = email === SUPERADMIN_EMAIL;

        // Step 2: Whitelist check (email match OR domain match, active entries only)
        if (!isAllowed) {
            const [rows] = await db.execute(
                `SELECT COUNT(*) as cnt FROM whitelisted_emails
                 WHERE is_active = 1
                 AND (
                   (type = 'Email'  AND email_or_domain = ?)
                   OR
                   (type = 'Domain' AND email_or_domain = ?)
                 )`,
                [email, domain]
            );

            isAllowed = rows[0].cnt > 0;
        }

        if (!isAllowed) {
            return NextResponse.json(
                { ok: false, msg: "This email or domain is not authorized to log in." },
                { status: 403 }
            );
        }

        // Step 3: Generate OTP
        const otp = OTP_TESTING_MODE
            ? "0000"
            : Math.floor(1000 + Math.random() * 9000).toString();

        // Step 4: Delete old OTP (simple replacement)
        await db.execute(`DELETE FROM otp_tokens WHERE email = ?`, [email]);

        // Step 5: Insert new OTP
        try {
            await db.execute(
                `INSERT INTO otp_tokens (email, otp_code) VALUES (?, ?)`,
                [email, otp]
            );
            console.log("OTP saved in DB");
        } catch (err) {
            console.error("DB Insert Error", err);
        }

        // Step 6: Send Email
        if (!OTP_TESTING_MODE) {
            await sendOTP(email, otp);
        }

        return NextResponse.json({
            ok: true,
            msg: "OTP sent successfully",
        });

    } catch (err) {
        console.error(err);
        return NextResponse.json(
            { ok: false, msg: "Server error" },
            { status: 500 }
        );
    }
>>>>>>> ce5e6a8e5954e70ac94d4efbaff1c4e8276e6697
}