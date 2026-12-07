import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, Mail, Search, Loader2, Plus, Pencil, ChevronDown } from "lucide-react";
import { getMessages, archiveMessage } from "../services/outreachService";
import type { OutreachMessage } from "../types/outreach";
import { isAxiosError } from "axios";

const filters = [
  ["all", "All messages"], ["drafted", "Drafts"],
  ["test_sent", "Test sent"], ["failed", "Failed / unconfirmed"],
  ["archived", "Archived"],
] as const;

function statusLabel(status: string) {
  return filters.find(([value]) => value === status)?.[1] ?? status;
}
function formatDate(value: string | null) {
  if (!value) return "—";
  // Older SQLite timestamps are UTC but may omit the timezone.
  const date = new Date(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function Messages() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [archiving, setArchiving] = useState<number | null>(null);
  const [error, setError] = useState("");
  const { data: messages = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["outreach", "messages"],
    queryFn: getMessages,
    staleTime: 0,
  });
  const filtered = messages.filter((m) => {
    const text = `${m.founder_name} ${m.startup_name} ${m.subject}`.toLowerCase();
    return (filter === "all" || m.status === filter) && text.includes(search.trim().toLowerCase());
  });
  const stats = [
    ["Total messages", messages.length],
    ["Drafts", messages.filter(m => m.status === "drafted").length],
    ["Test sent", messages.filter(m => m.status === "test_sent").length],
    ["Failed / unconfirmed", messages.filter(m => m.status === "failed").length],
  ] as const;

  async function handleArchive(message: OutreachMessage) {
    if (archiving !== null || message.status !== "drafted") return;
    if (!window.confirm("Archive this draft? It will no longer be editable or sendable.")) return;
    setArchiving(message.id);
    setError("");
    try {
      await archiveMessage(message.id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["outreach"] }),
        queryClient.invalidateQueries({ queryKey: ["drafts"] }),
      ]);
    } catch (err) {
      const detail = isAxiosError(err) ? err.response?.data?.detail : undefined;
      setError(typeof detail === "string" ? detail : "Unable to archive the draft.");
    } finally { setArchiving(null); }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-gray-900">Messages</h1><p className="mt-1 text-sm text-gray-500">Manage drafts and test email history.</p></div>
        <Link to="/discover" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white"><Plus size={16}/> New outreach</Link>
      </div>
      {isLoading ? <div className="flex items-center gap-2 rounded-xl border bg-white p-6 text-sm"><Loader2 size={18} className="animate-spin"/> Loading messages...</div> : isError ? <div className="rounded-xl border bg-white p-6 text-sm">Unable to load messages. <button type="button" onClick={() => void refetch()} className="text-indigo-600">Retry</button></div> : <>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([label,value]) => <div key={label} className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-xs text-gray-500">{label}</p><p className="mt-2 text-2xl font-bold text-gray-900">{value}</p></div>)}</div>
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3"><Search size={17} className="text-gray-400"/><input aria-label="Search messages" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search founder, company or subject..." className="w-full py-3 text-sm outline-none"/></div>
          <div className="flex flex-wrap gap-2">{filters.map(([value,label]) => <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-lg px-3 py-2 text-xs font-medium ${filter === value ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600"}`}>{label}</button>)}</div>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {filtered.length === 0 ? <div className="py-10 text-center text-sm text-gray-500"><Mail className="mx-auto mb-3 text-gray-400"/> No matching messages.</div> : <div className="divide-y divide-gray-100">{filtered.map(m => <article key={m.id} className="py-4">
            <button type="button" aria-expanded={expanded === m.id} onClick={() => setExpanded(expanded === m.id ? null : m.id)} className="flex w-full items-start gap-3 text-left">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-600">{m.founder_name.charAt(0)}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-gray-900">{m.founder_name} <span className="font-normal text-gray-500">· {m.startup_name}</span></span><span className="mt-1 block break-words text-sm text-gray-700">{m.subject}</span><span className={`mt-1 block text-xs ${m.status === "test_sent" ? "text-emerald-700" : m.status === "failed" ? "text-amber-700" : "text-gray-500"}`}>{statusLabel(m.status)} · {formatDate(m.updated_at)}</span></span>
              <ChevronDown size={17} className={`shrink-0 text-gray-400 ${expanded === m.id ? "rotate-180" : ""}`}/>
            </button>
            {expanded === m.id && <div className="mt-4 space-y-4 rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Intended founder: {m.founder_name}. {m.is_test ? "Test outreach only." : "Historical outreach record."}</p>
              {m.recipient_email && <p className="break-all text-xs text-gray-600">Actual test recipient: {m.recipient_email}</p>}
              {m.sent_at && <p className="text-xs text-gray-600">Submitted: {formatDate(m.sent_at)}</p>}
              <div className="whitespace-pre-wrap break-words rounded-lg border bg-white p-4 text-sm leading-relaxed text-gray-700">{m.body}</div>
              <div><h3 className="mb-2 text-sm font-semibold">Activity</h3>{m.events.length === 0 ? <p className="text-xs text-gray-500">No activity recorded.</p> : m.events.map(event => <div key={event.id} className="border-l-2 border-indigo-200 py-2 pl-3"><p className="text-xs font-medium text-gray-700">{event.description || event.event_type}</p><p className="text-xs text-gray-500">{formatDate(event.created_at)}</p></div>)}</div>
              {m.status === "drafted" && <div className="flex flex-wrap gap-2"><Link to={`/compose/${m.founder_id}?draft=${m.id}`} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white"><Pencil size={14}/> Edit draft</Link><button type="button" disabled={archiving !== null} onClick={() => void handleArchive(m)} className="inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-xs font-medium text-gray-600 disabled:opacity-50"><Archive size={14}/>{archiving === m.id ? "Archiving..." : "Archive"}</button></div>}
            </div>}
          </article>)}</div>}
        </section>
      </>}
    </div>
  );
}
