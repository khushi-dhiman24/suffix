import { NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/session";

const SUPERADMIN_EMAIL = (process.env.SUPERADMIN_EMAIL || "").toLowerCase();

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("session")?.value;
  const email = await verifySessionToken(token);

  const isLoggedIn = !!email;
  const isDashboard = pathname.startsWith("/dashboard");
  const isLoginPage = pathname === "/";
  const isWhitelistPage = pathname.startsWith("/dashboard/whitelist");

  if (isDashboard && !isLoggedIn) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (isLoginPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isWhitelistPage && isLoggedIn && email !== SUPERADMIN_EMAIL) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
