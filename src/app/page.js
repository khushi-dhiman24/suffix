"use client";
import { useState } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendOtp = async () => {
    setLoading(true);
    setError("");
    const res = await fetch("/api/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    if (data.ok) {
      setOtpSent(true);
    } else {
      setError(data.msg || "Failed to send OTP. Please try again.");
    }
    setLoading(false);
  };

  const verifyOtp = async () => {
    setLoading(true);
    const res = await fetch("/api/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });

    const data = await res.json();
    if (data.success) {
      window.location.href = "/dashboard";
    } else {
      alert("Invalid OTP. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-200">
      <div className="bg-white w-full max-w-sm p-8 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Login</h2>

        <div className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              disabled={otpSent}
              className="w-full border-b border-gray-300 focus:outline-none focus:border-blue-500 py-2 bg-transparent disabled:opacity-50"
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
            />
          </div>

          {otpSent && (
            <div>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                maxLength={6}
                className="w-full border-b border-gray-300 focus:outline-none focus:border-blue-500 py-2 bg-transparent tracking-widest"
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>
          )}

          {error && (
            <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          {!otpSent ? (
            <button
              onClick={sendOtp}
              disabled={loading || !email}
              className="w-full bg-blue-600 text-white py-2 rounded-md tracking-widest hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          ) : (
            <div className="space-y-2">
              <button
                onClick={verifyOtp}
                disabled={loading || otp.length === 0}
                className="w-full bg-blue-600 text-white py-2 rounded-md tracking-widest hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
              <button
                onClick={() => { setOtpSent(false); setOtp(""); }}
                className="w-full text-sm text-gray-500 hover:text-blue-600 transition"
              >
                Change email
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
