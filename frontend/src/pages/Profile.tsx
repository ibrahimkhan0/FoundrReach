import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Pencil, UploadCloud, LoaderCircle, AlertCircle, CheckCircle2, FileText, ExternalLink, UserRound } from "lucide-react";
import ProfileEditor from "../components/onboarding/ProfileEditor";
import { getProfile } from "../services/profileService";

function Section({ title, items, chips = false }: { title: string; items: string[]; chips?: boolean }) {
  const values = (items ?? []).filter((item) => item.trim());
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 space-y-3">
      <h2 className="font-semibold text-gray-900">{title}</h2>
      {values.length === 0 ? <p className="text-sm text-gray-500">Not provided</p> : chips ? (
        <div className="flex flex-wrap gap-2">
          {values.map((item, i) => <span key={i} className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm text-indigo-700">{item}</span>)}
        </div>
      ) : (
        <ul className="space-y-2 text-sm text-gray-700">
          {values.map((item, i) => <li key={i} className="whitespace-pre-wrap break-words border-b border-gray-100 pb-2 last:border-0 last:pb-0">{item}</li>)}
        </ul>
      )}
    </section>
  );
}

function safeUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

export default function Profile() {
  const [mode, setMode] = useState<"view" | "edit" | "resume">("view");
  const { data: profile, isLoading, isError, refetch } = useQuery({ queryKey: ["profile"], queryFn: getProfile });

  if (isLoading) return <div className="flex min-h-80 items-center justify-center"><LoaderCircle size={32} className="animate-spin text-indigo-600" /></div>;
  if (isError) return <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700"><AlertCircle className="mx-auto" /><p className="mt-3">Could not load your profile.</p><button type="button" onClick={() => void refetch()} className="mt-3 font-medium">Try again</button></div>;
  if (!profile?.onboarding_completed) return <div className="rounded-xl border bg-white p-8 text-center"><UserRound className="mx-auto text-indigo-600" /><h1 className="mt-3 font-semibold">Complete your profile</h1><p className="mt-2 text-sm text-gray-500">Add your background and preferences to discover relevant founders.</p><Link to="/onboarding" className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Complete profile</Link></div>;

  if (mode !== "view") return <ProfileEditor key={`${profile.id}-${mode}`} initialProfile={profile} editing startWithResume={mode === "resume"} onCancel={() => setMode("view")} onSaved={() => setMode("view")} />;

  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("") || "?";
  const links = [{ label: "GitHub", url: profile.github_url }, { label: "LinkedIn", url: profile.linkedin_url }, { label: "Portfolio", url: profile.portfolio_url }];
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold text-gray-900">My Profile</h1><p className="mt-1 text-sm text-gray-500">Manage your background and career preferences.</p></div>
        <button type="button" onClick={() => setMode("edit")} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white"><Pencil size={16} /> Edit profile</button>
      </div>
      <section className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xl font-bold text-indigo-600">{initials}</div>
          <div className="min-w-0"><h2 className="break-words text-xl font-bold text-gray-900">{profile.name}</h2><p className="text-sm text-gray-600">{profile.headline || "Professional headline not provided"}</p><p className="text-sm text-gray-500">{[profile.location, profile.university].filter(Boolean).join(" · ")}</p><p className="mt-2 flex items-center gap-1 text-xs text-emerald-700"><CheckCircle2 size={15} /> Profile completed</p></div>
        </div>
        {profile.bio && <p className="whitespace-pre-wrap break-words text-sm text-gray-700">{profile.bio}</p>}
        <div className="flex flex-wrap gap-4 border-t border-gray-100 pt-4">
          {links.map(({ label, url }) => { const href = safeUrl(url); return href ? <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-indigo-600">{label}<ExternalLink size={13} /></a> : null; })}
        </div>
      </section>
      <Section title="Technical skills" items={profile.skills} chips />
      <div className="grid gap-4 md:grid-cols-2">
        <Section title="Education" items={[...new Set([profile.degree, profile.university, ...profile.education].filter(Boolean))]} />
        <Section title="Experience" items={profile.experience} />
      </div>
      <Section title="Projects" items={profile.projects} />
      <h2 className="text-lg font-semibold text-gray-900">Career preferences</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Section title="Preferred roles" items={profile.preferred_roles} chips />
        <Section title="Preferred industries" items={profile.preferred_industries} chips />
        <Section title="Preferred locations" items={profile.preferred_locations} chips />
        <Section title="Work modes" items={profile.preferred_work_modes} chips />
      </div>
      <Section title="Professional interests" items={profile.interests} chips />
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-start gap-3"><FileText size={24} className="shrink-0 text-indigo-600" /><div><h2 className="font-semibold">Resume</h2><p className="mt-1 text-sm text-gray-500">Upload a new PDF to update extracted information. The original PDF is not retained.</p></div></div>
        <button type="button" onClick={() => setMode("resume")} className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-4 py-2.5 text-sm font-medium text-indigo-600"><UploadCloud size={16} /> Replace resume</button>
      </section>
    </div>
  );
}
