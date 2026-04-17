"use client";

import { useState, useEffect, useRef } from "react";
import { Globe, Mail, Plus, Trash2, Users, Pencil, Check, X } from "lucide-react";

export default function WhitelistPage() {
  const [entries, setEntries] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const editInputRef = useRef(null);

  useEffect(() => { fetchEntries(); }, []);
  useEffect(() => { if (editingId) editInputRef.current?.focus(); }, [editingId]);

  const fetchEntries = async () => {
    const res = await fetch("/api/whitelist");
    if (res.ok) {
      const data = await res.json();
      setEntries(data.entries || []);
    }
  };

  const addEntry = async () => {
    if (!input.trim()) return;
    setLoading(true);
    const res = await fetch("/api/whitelist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: input.trim() }),
    });
    if (res.ok) { setInput(""); await fetchEntries(); }
    setLoading(false);
  };

  const deleteEntry = async (id) => {
    await fetch(`/api/whitelist/${id}`, { method: "DELETE" });
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const toggleActive = async (entry) => {
    const next = entry.is_active ? 0 : 1;
    setEntries((prev) => prev.map((e) => e.id === entry.id ? { ...e, is_active: next } : e));
    await fetch(`/api/whitelist/${entry.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: next }),
    });
  };

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setEditValue(entry.email_or_domain);
  };

  const cancelEdit = () => { setEditingId(null); setEditValue(""); };

  const saveEdit = async (id) => {
    if (!editValue.trim()) return cancelEdit();
    const res = await fetch(`/api/whitelist/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: editValue.trim() }),
    });
    if (res.ok) { cancelEdit(); await fetchEntries(); }
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-GB", {
      day: "2-digit", month: "short", year: "numeric",
    });

  return (
    <div className="p-10 max-w-4xl">

      {/* Page header */}
      <div className="mb-8">
        <span className="inline-block text-[11px] font-semibold text-amber-600 bg-amber-50 border border-amber-100 rounded-full px-3 py-0.5 mb-3">
          Admin
        </span>
        <h1 className="text-[22px] font-bold text-gray-900 leading-tight">Email Whitelist</h1>
        <p className="text-sm text-gray-400 mt-1">
          Only whitelisted emails or domains can request OTP login
        </p>
      </div>

      {/* Add Entry */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 mb-5">
        <p className="text-[13px] font-semibold text-gray-700 flex items-center gap-1.5 mb-1">
          <Plus size={13} className="text-blue-500" strokeWidth={2.5} />
          Add Entry
        </p>
        <p className="text-xs text-gray-400 mb-3">
          Enter a full email (user@domain.com) or a domain (domain.com) to whitelist all emails from that domain.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addEntry()}
            placeholder="enter email or domain"
            className="flex-1 text-sm border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 placeholder-gray-300 transition"
          />
          <button
            onClick={addEntry}
            disabled={loading || !input.trim()}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={14} strokeWidth={2.5} />
            Add
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center mb-3">
              <Users size={18} className="text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-400">No entries yet</p>
            <p className="text-xs text-gray-300 mt-0.5">Add an email or domain above to get started</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-3.5">
                  Email / Domain
                </th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-3.5">
                  Type
                </th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-3.5">
                  Added By
                </th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-3.5">
                  Date
                </th>
                <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-5 py-3.5">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {entries.map((entry) => (
                <tr
                  key={entry.id}
                  className={`transition-colors group ${entry.is_active ? "hover:bg-gray-50/50" : "bg-gray-50/40 hover:bg-gray-50"}`}
                >
                  {/* Email / Domain — inline edit */}
                  <td className="px-5 py-3.5">
                    {editingId === entry.id ? (
                      <input
                        ref={editInputRef}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(entry.id);
                          if (e.key === "Escape") cancelEdit();
                        }}
                        className="w-full text-sm border border-blue-300 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    ) : (
                      <span className={`font-medium ${entry.is_active ? "text-gray-800" : "text-gray-400 line-through"}`}>
                        {entry.email_or_domain}
                      </span>
                    )}
                  </td>

                  {/* Type badge */}
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-500 bg-gray-100 rounded-full px-2.5 py-1">
                      {entry.type === "Domain"
                        ? <Globe size={10} strokeWidth={2} />
                        : <Mail size={10} strokeWidth={2} />}
                      {entry.type}
                    </span>
                  </td>

                  <td className="px-5 py-3.5 text-gray-500 text-[13px]">{entry.added_by}</td>
                  <td className="px-5 py-3.5 text-gray-400 text-[13px]">{formatDate(entry.created_at)}</td>

                  {/* Actions */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">

                      {editingId === entry.id ? (
                        <>
                          {/* Save */}
                          <button
                            onClick={() => saveEdit(entry.id)}
                            title="Save"
                            className="w-7 h-7 flex items-center justify-center rounded-md bg-green-50 text-green-500 hover:bg-green-100 transition"
                          >
                            <Check size={13} strokeWidth={2.5} />
                          </button>
                          {/* Cancel */}
                          <button
                            onClick={cancelEdit}
                            title="Cancel"
                            className="w-7 h-7 flex items-center justify-center rounded-md bg-gray-100 text-gray-400 hover:bg-gray-200 transition"
                          >
                            <X size={13} strokeWidth={2.5} />
                          </button>
                        </>
                      ) : (
                        <>
                          {/* Edit */}
                          <button
                            onClick={() => startEdit(entry)}
                            title="Edit"
                            className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:bg-blue-50 hover:text-blue-500 transition"
                          >
                            <Pencil size={13} strokeWidth={2} />
                          </button>

                          {/* Active / Inactive toggle */}
                          <button
                            onClick={() => toggleActive(entry)}
                            title={entry.is_active ? "Deactivate" : "Activate"}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                              entry.is_active ? "bg-green-400" : "bg-gray-200"
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                entry.is_active ? "translate-x-4" : "translate-x-0.5"
                              }`}
                            />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => deleteEntry(entry.id)}
                            title="Delete"
                            className="w-7 h-7 flex items-center justify-center rounded-md text-gray-300 hover:bg-red-50 hover:text-red-400 transition"
                          >
                            <Trash2 size={13} strokeWidth={2} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
