import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ArrowRight, Building2, Calendar, FileText, Mail, Search,
  Send, Target, UserRound, Users, RefreshCw,
} from "lucide-react";
import api from "../services/api";
import { getStartups } from "../services/startupService";
import { getFounders } from "../services/founderService";
import { getProfile } from "../services/profileService";
import { getPipeline } from "../services/outreachService";
import type { PipelineItem } from "../types/outreach";

// Accept the nested founder response as well as a flattened founder response.
// Validate the fields used by the dashboard rather than silently showing zeros.
type Match = { id: number; name: string; company: string; score: number };
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Unexpected matching response.");
  }
  return value as Record<string, unknown>;
}
function parseMatch(value: unknown): Match {
  const row = record(value);
  const founder = row.founder ? record(row.founder) : row;
  const startup = founder.startup ? record(founder.startup) : row.startup ? record(row.startup) : {};
  const id = founder.id ?? row.founder_id;
  const name = founder.name ?? row.founder_name;
  const score = row.match_score ?? founder.match_score;
  const company = startup.name ?? row.startup_name ?? "Company unavailable";
  if (typeof id !== "number" || typeof name !== "string" || typeof score !== "number" || !Number.isFinite(score)) {
    throw new Error("Unexpected founder match fields.");
  }
  return { id, name, company: String(company), score };
}
async function getDashboardMatches(): Promise<Match[]> {
  const result: Match[] = [];
  const limit = 100;
  let skip = 0;
  while (true) {
    const response = await api.get<unknown>("/matches", { params: { limit, skip } });
    const data = record(response.data);
    if (!Array.isArray(data.items) || typeof data.total !== "number" || !Number.isFinite(data.total) || data.total < 0) {
      throw new Error("Unexpected matching list format.");
    }
    result.push(...data.items.map(parseMatch));
    skip += data.items.length;
    if (skip >= data.total) break;
    if (!data.items.length) throw new Error("Incomplete matching results.");
  }
  return result.sort((a, b) => b.score - a.score);
}
function timestamp(value: string) {
  // Backend SQLite timestamps without offsets represent UTC.
  return new Date(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : `${value}Z`).getTime();
}
function formatDate(value: string) {
  const date = new Date(timestamp(value));
  return Number.isNaN(date.getTime()) ? "Time unavailable" : date.toLocaleString();
}
function isDue(item: PipelineItem) {
  return item.status !== "archived" && !!item.follow_up_at && timestamp(item.follow_up_at) <= Date.now();
}
const eventLabels: Record<string, string> = {
  draft_created: "Email draft saved", draft_updated: "Email draft updated",
  test_send_started: "Test submission started", test_sent: "Test email accepted by SMTP",
  test_send_failed: "Test submission failed or unconfirmed", draft_archived: "Draft archived",
  pipeline_updated: "Notes or follow-up updated",
};
export default function Dashboard() {
  const profile = useQuery({ queryKey: ["profile"], queryFn: getProfile, staleTime: 0 });
  const startups = useQuery({ queryKey: ["dashboard", "startups"], queryFn: () => getStartups({ limit: 1 }), staleTime: 0 });
  const founders = useQuery({ queryKey: ["dashboard", "founders"], queryFn: () => getFounders({ limit: 1 }), staleTime: 0 });
  const ready = Boolean(profile.data?.onboarding_completed);
  const matches = useQuery({ queryKey: ["matches", "dashboard"], queryFn: getDashboardMatches, enabled: ready, staleTime: 0, retry: false });
  const pipeline = useQuery({ queryKey: ["outreach", "pipeline"], queryFn: getPipeline, enabled: ready, staleTime: 0, refetchInterval: 60000 });
  const items = pipeline.data ?? [];
  const positive = (matches.data ?? []).filter(item => item.score > 0);
  const outreachCount = (predicate: (item: PipelineItem) => boolean) => !ready || pipeline.isError || !pipeline.data ? undefined : items.filter(predicate).length;
  const stats = [
    { label: "Startups", value: startups.isError ? undefined : startups.data?.total, icon: Building2, to: "/startups" },
    { label: "Founders", value: founders.isError ? undefined : founders.data?.total, icon: Users, to: "/discover" },
    { label: "Saved drafts", value: outreachCount(i => i.status === "drafted"), icon: FileText, to: "/messages" },
    { label: "Test emails sent", value: outreachCount(i => i.status === "test_sent" && i.is_test), icon: Send, to: "/messages" },
    { label: "Positive-score matches", value: ready && !matches.isError && matches.data ? positive.length : undefined, icon: Target, to: "/discover" },
    { label: "Follow-ups due", value: outreachCount(isDue), icon: Calendar, to: "/pipeline" },
  ];
  const activity = items.flatMap(item => item.events.map(event => ({ ...event, company: item.startup_name, founder: item.founder_name, messageId: item.id })))
    .sort((a, b) => timestamp(b.created_at) - timestamp(a.created_at) || b.id - a.id).slice(0, 6);
  const shortcuts = [
    { label: "Discover founders", to: "/discover", icon: Search },
    { label: "Manage messages", to: "/messages", icon: Mail },
    { label: "View pipeline", to: "/pipeline", icon: Calendar },
    { label: "Update profile", to: "/profile", icon: UserRound },
  ];
  const fetching = profile.isFetching || startups.isFetching || founders.isFetching || matches.isFetching || pipeline.isFetching;
  async function refresh() {
    await Promise.all([profile.refetch(), startups.refetch(), founders.refetch(), ...(ready ? [matches.refetch(), pipeline.refetch()] : [])]);
  }
  return <div className="mx-auto max-w-7xl space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold text-gray-900">Welcome back!</h1><p className="mt-1 text-sm text-gray-500">Your founder discovery and outreach overview.</p></div>
      <button type="button" disabled={fetching} onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm text-gray-600 disabled:opacity-50"><RefreshCw size={16} className={fetching ? "animate-spin" : ""}/> Refresh</button>
    </div>
    {profile.isError ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">Unable to load your profile. Refresh to try again.</p> : profile.isLoading ? <p className="text-sm text-gray-500">Loading profile...</p> : !ready ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4"><div><p className="font-medium text-indigo-900">Complete your profile</p><p className="mt-1 text-sm text-indigo-700">Unlock personalised matches and outreach tools.</p></div><Link to="/onboarding" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Complete profile</Link></div> : <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-800">Profile setup complete · Test mode: no actual founders are contacted.</div>}
    {(startups.isError || founders.isError || (ready && pipeline.isError)) && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">Some dashboard statistics could not be loaded. Refresh to retry. Unavailable values are shown as —.</p>}
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">{stats.map(({ label, value, icon: Icon, to }) => <Link key={label} to={to} className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-indigo-300"><div className="flex items-center justify-between gap-2"><p className="text-sm text-gray-500">{label}</p><span className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><Icon size={18}/></span></div><p className="mt-3 text-3xl font-bold text-gray-900">{value ?? "—"}</p></Link>)}</div>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-gray-200 bg-white p-5"><div className="flex items-center justify-between gap-2"><h2 className="font-semibold text-gray-900">Recommended founders</h2><Link to="/discover" className="inline-flex items-center gap-1 text-sm text-indigo-600">View all <ArrowRight size={14}/></Link></div><p className="mt-1 text-xs text-gray-500">Ranked by confirmed match points, not probability or hiring intent.</p>
        {!ready ? <p className="mt-5 text-sm text-gray-500">Complete your profile to see recommendations.</p> : matches.isLoading ? <p className="mt-5 text-sm text-gray-500">Loading matches...</p> : matches.isError ? <div role="alert" className="mt-5 text-sm text-red-700">Unable to load matching results. <button type="button" onClick={() => void matches.refetch()} className="text-indigo-600 underline">Retry</button></div> : positive.length === 0 ? <p className="mt-5 text-sm text-gray-500">No positive-score matches yet. Review your profile preferences.</p> : <div className="mt-4 divide-y divide-gray-100">{positive.slice(0, 5).map(match => <Link key={match.id} to={`/discover/${match.id}`} className="flex items-center gap-3 py-3 hover:text-indigo-600"><span className="rounded-full bg-indigo-50 p-2 text-indigo-600"><UserRound size={20}/></span><div className="min-w-0 flex-1"><p className="break-words text-sm font-medium">{match.name}</p><p className="text-xs text-gray-500">{match.company}</p></div><div className="w-24 shrink-0"><p className="text-right text-xs font-medium text-indigo-700">{match.score}/100</p><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-indigo-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.max(0, Math.min(100, match.score))}%` }}/></div></div></Link>)}</div>}
      </section>
      <section className="rounded-xl border border-gray-200 bg-white p-5"><div className="flex items-center justify-between gap-2"><h2 className="font-semibold text-gray-900">Recent outreach activity</h2><Link to="/messages" className="inline-flex items-center gap-1 text-sm text-indigo-600">Messages <ArrowRight size={14}/></Link></div>
        {!ready ? <p className="mt-5 text-sm text-gray-500">Complete your profile to start outreach.</p> : pipeline.isLoading ? <p className="mt-5 text-sm text-gray-500">Loading activity...</p> : pipeline.isError ? <p className="mt-5 text-sm text-red-700">Activity unavailable.</p> : activity.length === 0 ? <p className="mt-5 text-sm text-gray-500">No activity yet. Discover a founder and create an email draft.</p> : <div className="mt-4 divide-y divide-gray-100">{activity.map(event => <div key={`${event.messageId}-${event.id}`} className="flex items-start gap-3 py-3"><span className="rounded-lg bg-gray-100 p-2 text-gray-500"><Mail size={16}/></span><div className="min-w-0 flex-1"><p className="text-sm font-medium text-gray-800">{eventLabels[event.event_type] ?? event.event_type.replace(/_/g, " ")}</p><p className="break-words text-xs text-gray-500">{event.founder} · {event.company}</p><p className="mt-1 text-xs text-gray-400">{formatDate(event.created_at)}</p></div></div>)}</div>}
      </section>
    </div>
    <section><h2 className="mb-3 font-semibold text-gray-900">Quick actions</h2><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{shortcuts.map(({ label, to, icon: Icon }) => <Link key={to} to={to} className="flex items-center gap-2 rounded-xl border bg-white p-4 text-sm font-medium text-gray-700 hover:border-indigo-300 hover:text-indigo-600"><Icon size={18} className="shrink-0 text-indigo-600"/>{label}</Link>)}</div></section>
  </div>;
}
