"use client";

import { useState, useRef, useCallback } from "react";
import {
  Search, Car, Loader2, AlertCircle, CheckCircle2,
  ShieldAlert, ShieldCheck, FileText, User, Wrench, Receipt,
  ChevronDown, Copy, Check, Printer,
} from "lucide-react";

// ── Copy toast ────────────────────────────────────────────────────────────────

function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-gray-900 text-white text-xs font-medium px-3 py-2 rounded-lg shadow-lg pointer-events-none">
      <Check size={12} className="text-green-400" />
      {msg}
    </div>
  );
}

function useToast() {
  const [msg, setMsg] = useState(null);
  const timerRef = useRef(null);
  const show = useCallback((text) => {
    clearTimeout(timerRef.current);
    setMsg(text);
    timerRef.current = setTimeout(() => setMsg(null), 1500);
  }, []);
  return [msg, show];
}

// ── Copyable field ────────────────────────────────────────────────────────────

function Field({ label, value, onCopy }) {
  const [copied, setCopied] = useState(false);
  const empty = value === "" || value == null;

  function handleClick() {
    if (empty) return;
    navigator.clipboard.writeText(String(value));
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
    onCopy?.(`Copied ${label}`);
  }

  return (
    <div
      onClick={handleClick}
      className={`flex flex-col gap-0.5 rounded-md px-2 py-1.5 -mx-2 transition-colors ${empty ? "" : "cursor-pointer hover:bg-gray-50 active:bg-gray-100"}`}
    >
      <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{label}</dt>
      <dd className="flex items-center gap-1.5 text-sm text-gray-800 font-medium leading-snug group">
        <span>{empty ? "—" : String(value)}</span>
        {!empty && (
          copied
            ? <Check size={11} className="text-green-500 shrink-0" />
            : <Copy size={11} className="text-gray-300 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
        )}
      </dd>
    </div>
  );
}

// ── Collapsible section ───────────────────────────────────────────────────────

function Section({ icon: Icon, title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 mb-3 group text-left"
      >
        <Icon size={13} className="text-gray-400 shrink-0" />
        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex-1 group-hover:text-gray-600 transition-colors">
          {title}
        </span>
        <ChevronDown
          size={13}
          className={`text-gray-300 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="animate-in fade-in duration-150">{children}</div>}
    </section>
  );
}

function Divider() {
  return <hr className="border-gray-100" />;
}

// ── Challan card ──────────────────────────────────────────────────────────────

function ChallanCard({ challan, onCopy }) {
  const paid = challan.status?.toLowerCase() === "paid";
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 space-y-2">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <Field label="Challan No." value={challan.challanNo} onCopy={onCopy} />
        <div className="flex items-center gap-2 flex-wrap mt-3">
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${paid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
            {challan.status ?? "Unknown"}
          </span>
          {challan.amountChallan != null && (
            <span className="text-sm font-bold text-gray-900">₹{challan.amountChallan}</span>
          )}
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-x-2 gap-y-1">
        {challan.dateChallan && <Field label="Date" value={challan.dateChallan.split(" ")[0]} onCopy={onCopy} />}
        {challan.nameRTO && <Field label="RTO" value={challan.nameRTO} onCopy={onCopy} />}
        {challan.State && <Field label="State" value={challan.State} onCopy={onCopy} />}
        {challan.nameViolator && (
          <div className="col-span-3"><Field label="Violator" value={challan.nameViolator} onCopy={onCopy} /></div>
        )}
        {challan.locationChallan && (
          <div className="col-span-3"><Field label="Location" value={challan.locationChallan} onCopy={onCopy} /></div>
        )}
      </dl>
      {challan.detailsViolation?.length > 0 && (
        <div>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Violations</p>
          <ul className="space-y-1">
            {challan.detailsViolation.map((v, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" />
                {v.offence}
                {v.penalty != null && <span className="text-gray-400 ml-auto shrink-0">₹{v.penalty}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ── Unified vehicle report ────────────────────────────────────────────────────

function VehicleReport({ results, vehicleNumber, isMock }) {
  const [toastMsg, showToast] = useToast();

  const rc = results.find((r) => r.key === "Vehicle RC V6 (Real-Time)")?.data?.result?.data ?? null;
  const challans = (() => {
    const raw = results.find((r) => r.key === "Vehicle Challan Detailed")?.data?.result;
    return Array.isArray(raw) ? raw : [];
  })();

  const unpaidCount = challans.filter((c) => c.status?.toLowerCase() !== "paid").length;
  const blacklisted = rc?.blacklistStatus;
  const rcStatus = rc?.status ?? "—";

  return (
    <>
      <Toast msg={toastMsg} />
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">

        {/* ── Header ── */}
        <div className="bg-gray-50 border-b border-gray-200 px-5 py-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-0.5">Vehicle Report</p>
              <h2 className="text-2xl font-bold text-gray-900 tracking-wider">{vehicleNumber}</h2>
              {rc && (
                <p className="text-sm text-gray-500 mt-0.5">
                  {[rc.vehicleManufacturerName, rc.model, rc.vehicleColour, rc.type].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${rcStatus === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                {rcStatus}
              </span>
              {blacklisted === false || blacklisted === "" || blacklisted == null ? (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-green-700">
                  <ShieldCheck size={12} /> Clean
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-red-600">
                  <ShieldAlert size={12} /> Blacklisted
                </span>
              )}
              {unpaidCount > 0 && (
                <span className="text-[11px] font-semibold text-red-600">
                  {unpaidCount} unpaid challan{unpaidCount > 1 ? "s" : ""}
                </span>
              )}
              {isMock && (
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 border border-yellow-200">
                  Mock data
                </span>
              )}
            </div>
          </div>

          {/* Print button */}
          <div className="flex justify-end mt-3">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 transition-colors px-2 py-1 rounded hover:bg-gray-100"
            >
              <Printer size={12} />
              Print
            </button>
          </div>
        </div>

        <div className="px-5 py-4 space-y-5">

          {/* ── Registration ── */}
          {rc && (
            <Section icon={FileText} title="Registration">
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                <Field label="Reg. Number"   value={rc.regNo}           onCopy={showToast} />
                <Field label="Reg. Date"     value={rc.regDate}         onCopy={showToast} />
                <Field label="RC Expiry"     value={rc.rcExpiryDate}    onCopy={showToast} />
                <Field label="Authority"     value={rc.regAuthority}    onCopy={showToast} />
                <Field label="Tax Upto"      value={rc.vehicleTaxUpto}  onCopy={showToast} />
                <Field label="Owner Count"   value={rc.ownerCount}      onCopy={showToast} />
                <Field label="Body Type"     value={rc.bodyType}        onCopy={showToast} />
                <Field label="Category"      value={rc.vehicleCategory} onCopy={showToast} />
                <Field label="Class"         value={rc.class}           onCopy={showToast} />
                <Field label="Emission Norms" value={rc.normsType}      onCopy={showToast} />
                {rc.rcFinancer    && <Field label="Financer" value={rc.rcFinancer}    onCopy={showToast} />}
                {rc.mobileNumber  && <Field label="Mobile"   value={rc.mobileNumber}  onCopy={showToast} />}
              </dl>
            </Section>
          )}

          <Divider />

          {/* ── Owner ── */}
          {rc && (
            <Section icon={User} title="Owner">
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                <Field label="Name"   value={rc.owner}           onCopy={showToast} />
                {rc.ownerFatherName && <Field label="Father" value={rc.ownerFatherName} onCopy={showToast} />}
                <div className="col-span-2 sm:col-span-3">
                  <Field label="Present Address" value={rc.presentAddress} onCopy={showToast} />
                </div>
                {rc.permanentAddress !== rc.presentAddress && (
                  <div className="col-span-2 sm:col-span-3">
                    <Field label="Permanent Address" value={rc.permanentAddress} onCopy={showToast} />
                  </div>
                )}
              </dl>
            </Section>
          )}

          <Divider />

          {/* ── Insurance ── */}
          {rc && (
            <Section icon={ShieldCheck} title="Insurance">
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                <Field label="Company"     value={rc.vehicleInsuranceCompanyName}  onCopy={showToast} />
                <Field label="Valid Until" value={rc.vehicleInsuranceUpto}         onCopy={showToast} />
                <Field label="Policy No."  value={rc.vehicleInsurancePolicyNumber} onCopy={showToast} />
              </dl>
            </Section>
          )}

          <Divider />

          {/* ── Technical specs ── */}
          {rc && (
            <Section icon={Wrench} title="Technical Specs" defaultOpen={false}>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                <Field label="Chassis No."    value={rc.chassis}                                          onCopy={showToast} />
                <Field label="Engine No."     value={rc.engine}                                           onCopy={showToast} />
                <Field label="Mfg. Month/Year" value={rc.vehicleManufacturingMonthYear}                  onCopy={showToast} />
                <Field label="Cubic Capacity" value={rc.vehicleCubicCapacity ? `${rc.vehicleCubicCapacity} cc` : null} onCopy={showToast} />
                <Field label="Cylinders"      value={rc.vehicleCylindersNo}                              onCopy={showToast} />
                <Field label="Seat Capacity"  value={rc.vehicleSeatCapacity}                             onCopy={showToast} />
                <Field label="GVW"            value={rc.grossVehicleWeight ? `${rc.grossVehicleWeight} kg` : null} onCopy={showToast} />
                <Field label="Unladen Weight" value={rc.unladenWeight ? `${rc.unladenWeight} kg` : null} onCopy={showToast} />
                <Field label="Fuel Type"      value={rc.type}                                            onCopy={showToast} />
              </dl>
            </Section>
          )}

          <Divider />

          {/* ── Challans ── */}
          <Section icon={Receipt} title={`Challans${challans.length ? ` (${challans.length})` : ""}`}>
            {challans.length === 0 ? (
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <CheckCircle2 size={14} className="shrink-0" />
                No challans found.
              </div>
            ) : (
              <div className="space-y-2">
                {challans.map((c, i) => <ChallanCard key={i} challan={c} onCopy={showToast} />)}
              </div>
            )}
          </Section>

        </div>
      </div>
    </>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SubmitPage() {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);
  const [lastQueried, setLastQueried] = useState("");
  const [isMock, setIsMock] = useState(false);
  const inputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const val = vehicleNumber.trim().toUpperCase();
    if (!val) { setError("Please enter a vehicle number."); return; }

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
        setIsMock(!!data.mock);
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
            onChange={(e) => { setVehicleNumber(e.target.value.toUpperCase()); setError(""); }}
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
          {loading ? <><Loader2 size={14} className="animate-spin" />Fetching…</> : "Verify"}
        </button>
      </form>

      {/* Inline error */}
      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
          <AlertCircle size={14} className="shrink-0" />
          {error}
        </div>
      )}

      {results && (
        <VehicleReport
          results={results}
          vehicleNumber={lastQueried}
          isMock={isMock}
        />
      )}
    </div>
  );
}
