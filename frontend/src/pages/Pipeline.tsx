import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Loader2, Search, Save, Plus } from "lucide-react";
import { isAxiosError } from "axios";
import { getPipeline, updatePipeline } from "../services/outreachService";
import type { PipelineItem } from "../types/outreach";

const stages = [
  { status: "drafted", label: "Drafted", dot: "bg-slate-400" },
  { status: "test_sent", label: "Test sent", dot: "bg-emerald-500" },
  { status: "failed", label: "Failed / unconfirmed", dot: "bg-red-500" },
  { status: "archived", label: "Archived", dot: "bg-gray-400" },
] as const;
const known = new Set<string>(stages.map(s => s.status));
function isDue(item: PipelineItem) {
  return item.status !== "archived" && !!item.follow_up_at &&
    new Date(item.follow_up_at).getTime() <= Date.now();
}
function localInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function PipelineCard({ item }: { item: PipelineItem }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [notes, setNotes] = useState(item.notes);
  const [followUp, setFollowUp] = useState(localInput(item.follow_up_at));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    if (saving || item.status === "archived") return;
    setSaving(true);
    setError("");
    try {
      await updatePipeline(item.id, {
        notes: notes.trim(),
        follow_up_at: followUp ? new Date(followUp).toISOString() : null,
      });
      await queryClient.invalidateQueries({ queryKey: ["outreach"] });
      setEditing(false);
    } catch (err) {
      const detail = isAxiosError(err) ? err.response?.data?.detail : undefined;
      setError(typeof detail === "string" ? detail : "Unable to save changes.");
    } finally { setSaving(false); }
  }
  return <article className="space-y-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
    <div className="flex justify-between gap-2"><Link to={`/discover/${item.founder_id}`} className="break-words text-sm font-semibold text-gray-900 hover:text-indigo-600">{item.founder_name}</Link><span className="shrink-0 text-xs text-gray-400">#{item.id}</span></div>
    <p className="text-xs text-gray-500">{item.startup_name}</p>
    <p className="break-words text-sm text-gray-700">{item.subject}</p>
    <p className="text-xs text-gray-500">{item.is_test ? "Test outreach · No founder contacted" : "Non-test record"}</p>
    {item.notes && !editing && <p className="whitespace-pre-wrap break-words rounded bg-gray-50 p-2 text-xs text-gray-600">{item.notes}</p>}
    <div className={`flex items-start gap-2 text-xs ${isDue(item) ? "text-amber-700" : "text-gray-500"}`}><Calendar size={14} className="shrink-0"/><span>{item.follow_up_at ? `${isDue(item) ? "Due: " : "Follow-up: "}${new Date(item.follow_up_at).toLocaleString()}` : "No follow-up scheduled"}</span></div>
    {editing && <form className="space-y-2" onSubmit={e => { e.preventDefault(); void save(); }}>
      <label className="block text-xs text-gray-600">Notes<textarea rows={3} maxLength={2000} value={notes} disabled={saving} onChange={e => setNotes(e.target.value)} className="mt-1 w-full rounded border p-2 text-sm"/></label>
      <label className="block text-xs text-gray-600">Personal follow-up reminder (local time)<input type="datetime-local" value={followUp} disabled={saving} onChange={e => setFollowUp(e.target.value)} className="mt-1 w-full rounded border p-2 text-xs"/></label>
      <button type="button" disabled={saving} onClick={() => setFollowUp("")} className="text-xs text-indigo-600">Clear reminder</button>
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      <div className="flex gap-2"><button disabled={saving} type="submit" className="inline-flex items-center gap-1 rounded bg-indigo-600 px-3 py-2 text-xs text-white disabled:opacity-50"><Save size={14}/>{saving ? "Saving..." : "Save"}</button><button disabled={saving} type="button" onClick={() => setEditing(false)} className="text-xs text-gray-500">Cancel</button></div>
    </form>}
    <div className="flex flex-wrap gap-2 border-t pt-3">
      {item.status === "drafted" && <Link to={`/compose/${item.founder_id}?draft=${item.id}`} className="rounded bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">Edit draft</Link>}
      <Link to="/messages" className="rounded border px-2 py-1 text-xs text-gray-600">Messages</Link>
      {item.status !== "archived" && !editing && <button type="button" onClick={() => { setNotes(item.notes); setFollowUp(localInput(item.follow_up_at)); setError(""); setEditing(true); }} className="rounded border px-2 py-1 text-xs text-gray-600">Notes / reminder</button>}
    </div>
  </article>;
}
export default function Pipeline() {
  const [search, setSearch] = useState("");
  const [dueOnly, setDueOnly] = useState(false);
  const { data: items = [], isLoading, isError, refetch } = useQuery({ queryKey: ["outreach", "pipeline"], queryFn: getPipeline, staleTime: 0, refetchInterval: 60000 });
  const filtered = items.filter(item => `${item.founder_name} ${item.startup_name} ${item.subject}`.toLowerCase().includes(search.trim().toLowerCase()) && (!dueOnly || isDue(item)));
  const stats = [["Total outreach", items.length], ["Drafts", items.filter(i => i.status === "drafted").length], ["Test sent", items.filter(i => i.status === "test_sent").length], ["Follow-ups due", items.filter(isDue).length]] as const;
  const columns = [...stages.map(s => ({ ...s, items: filtered.filter(i => i.status === s.status) })), { status: "other", label: "Other records", dot: "bg-slate-500", items: filtered.filter(i => !known.has(i.status)) }].filter(s => s.status !== "other" || s.items.length > 0);
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-gray-900">Outreach Pipeline</h1><p className="mt-1 text-sm text-gray-500">Track messages, notes and personal follow-up reminders.</p></div><Link to="/discover" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"><Plus size={16}/> New outreach</Link></div>
    {isLoading ? <div className="flex gap-2 rounded-xl border bg-white p-6 text-sm"><Loader2 size={18} className="animate-spin"/> Loading pipeline...</div> : isError ? <div className="rounded-xl border bg-white p-6 text-sm">Unable to load pipeline. <button type="button" onClick={() => void refetch()} className="text-indigo-600">Retry</button></div> : <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{stats.map(([label, count]) => <div key={label} className="rounded-xl border bg-white p-4"><p className="text-xs text-gray-500">{label}</p><p className="mt-2 text-2xl font-bold text-gray-900">{count}</p></div>)}</div>
      <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-white p-4"><div className="flex min-w-48 flex-1 items-center gap-2 rounded-lg border px-3"><Search size={16} className="text-gray-400"/><input aria-label="Search pipeline" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search founder, company or subject..." className="w-full py-2 text-sm outline-none"/></div><label className="flex items-center gap-2 text-sm text-gray-600"><input type="checkbox" checked={dueOnly} onChange={e => setDueOnly(e.target.checked)}/> Due follow-ups only</label></div>
      <p className="text-xs text-gray-500">Stages reflect actual stored message status. Reminders are shown here only; they do not send emails or notifications.</p>
      <div className="flex items-start gap-4 overflow-x-auto pb-4">{columns.map(column => <section key={column.status} className="min-w-64 flex-1 space-y-3 rounded-xl bg-gray-100 p-3"><h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700"><span className={`h-2 w-2 rounded-full ${column.dot}`}/>{column.label}<span className="ml-auto text-xs text-gray-500">{column.items.length}</span></h2>{column.items.length ? column.items.map(item => <PipelineCard key={item.id} item={item}/>) : <p className="rounded-lg border border-dashed p-4 text-center text-xs text-gray-500">No records</p>}</section>)}</div>
    </>}
  </div>;
}
