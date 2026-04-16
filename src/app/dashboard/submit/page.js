"use client";

import { useState, useRef } from "react";
import { Search, Car, Loader2, ChevronDown, ChevronUp, AlertCircle, CheckCircle2 } from "lucide-react";

function ResultSection({ result }) {
  const [open, setOpen] = useState(true);

  const statusColor = result.ok
    ? "border-green-200 bg-green-50"
    : "border-red-200 bg-red-50";

  const badgeColor = result.ok
    ? "bg-green-100 text-green-700"
    : "bg-red-100 text-red-600";

  return (
    <div className={`rounded-xl border ${statusColor} overflow-hidden`}>
      {/* Header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2.5">
          {result.ok ? (
            <CheckCircle2 size={16} className="text-green-500 shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-red-400 shrink-0" />
          )}
          <span className="text-sm font-semibold text-gray-800">{result.label}</span>
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${badgeColor}`}>
            {result.status}
          </span>
        </div>
        {open ? (
          <ChevronUp size={15} className="text-gray-400" />
        ) : (
          <ChevronDown size={15} className="text-gray-400" />
        )}
      </button>

      {/* Body */}
      {open && (
        <div className="border-t border-inherit px-4 py-3">
          <pre className="text-[12px] text-gray-700 whitespace-pre-wrap break-all font-mono leading-relaxed">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default function SubmitPage() {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);
  const [lastQueried, setLastQueried] = useState("");
  const inputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const val = vehicleNumber.trim().toUpperCase();
    if (!val) {
      setError("Please enter a vehicle number.");
      return;
    }

    setError("");
    setResults(null);
    setLoading(true);

    try {
      const res = await fetch("/api/vehicle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleNumber: val }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.msg || "Something went wrong.");
      } else {
        setResults(data.results);
        setLastQueried(data.vehicleNumber);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Heading */}
      <div className="flex items-center gap-2.5 mb-6">
        <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
          <Car size={16} className="text-orange-500" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-gray-800">Vehicle Verification</h1>
          <p className="text-xs text-gray-400">Enter a vehicle number to fetch RC & challan details</p>
        </div>
      </div>

      {/* Search form */}
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={vehicleNumber}
            onChange={(e) => {
              setVehicleNumber(e.target.value.toUpperCase());
              setError("");
            }}
            placeholder="e.g. UP27BT8368"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-300 bg-white placeholder-gray-400 uppercase"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white text-sm font-medium rounded-lg transition flex items-center gap-2 shrink-0"
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Fetching…
            </>
          ) : (
            "Verify"
          )}
        </button>
      </form>

      {/* Inline error */}
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
          <AlertCircle size={14} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Results */}
      {results && (
        <div>
          <div className="flex items-center gap-3 mb-3">
            <p className="text-xs text-gray-400">
              Results for <span className="font-semibold text-gray-600">{lastQueried}</span>
            </p>
            {results[0]?.mock && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 border border-yellow-200">
                Mock data — add real credentials to .env.local
              </span>
            )}
          </div>
          <div className="space-y-3">
            {results.map((result) => (
              <ResultSection key={result.key} result={result} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
