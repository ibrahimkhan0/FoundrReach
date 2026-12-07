import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { UserRound, Mail, ShieldCheck, Globe, RefreshCw, Settings as SettingsIcon } from 'lucide-react';
import { getProfile } from '../services/profileService';
import { getTestEmailConfig } from '../services/outreachService';

export default function Settings() {
  const profile = useQuery({ queryKey: ['profile'], queryFn: getProfile });
  const smtp = useQuery({ queryKey: ['test-email-config'], queryFn: getTestEmailConfig, enabled: Boolean(profile.data?.onboarding_completed), retry: false, staleTime: 0 });
  const card = 'space-y-4 rounded-xl border border-gray-200 bg-white p-5';
  const link = 'text-sm font-medium text-indigo-600 hover:underline';
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-gray-900">Settings</h1><p className="mt-1 text-sm text-gray-500">Manage your local FoundrReach workspace.</p></div>
        <button type="button" disabled={profile.isFetching || smtp.isFetching} onClick={async () => { const result = await profile.refetch(); if (result.data?.onboarding_completed) await smtp.refetch(); }} className="inline-flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm disabled:opacity-50"><RefreshCw size={16} className={profile.isFetching || smtp.isFetching ? 'animate-spin' : ''}/> Refresh status</button>
      </header>
      <section className={card}>
        <h2 className="flex items-center gap-2 font-semibold"><UserRound size={19} className="text-indigo-600"/> Profile</h2>
        {profile.isLoading ? <p className="text-sm text-gray-500">Loading profile...</p> : profile.isError ? <p role="alert" className="text-sm text-red-700">Unable to load profile. Refresh status to retry.</p> : profile.data?.onboarding_completed ? <><p className="font-medium">{profile.data.name}</p><p className="text-sm text-gray-500">{profile.data.headline || 'No headline provided'}</p><Link className={link} to="/profile">View or edit profile</Link></> : <Link className={link} to="/onboarding">Complete your profile</Link>}
      </section>
      <section className={card}>
        <h2 className="flex items-center gap-2 font-semibold"><Mail size={19} className="text-indigo-600"/> Test email configuration</h2>
        {!profile.data?.onboarding_completed ? <p className="text-sm text-gray-500">Complete your profile to check email configuration.</p> : smtp.isLoading ? <p className="text-sm text-gray-500">Checking configuration...</p> : smtp.isError ? <p role="alert" className="text-sm text-red-700">Could not retrieve email configuration.</p> : smtp.data?.enabled ? <><p className="text-sm font-medium text-emerald-700">SMTP configuration enabled</p><p className="break-all text-sm">Test recipient: {smtp.data.recipient}</p><p className="text-xs text-gray-500">Configuration checks do not verify SMTP authentication or delivery.</p></> : <p className="text-sm text-amber-700">{smtp.data?.message || 'SMTP is unavailable.'}</p>}
        <p className="text-sm text-gray-600">Test sending is restricted to the configured sender's own address. To change configuration, edit backend/.env locally and restart the backend. Never share your app password.</p>
        <Link className={link} to="/messages">View message history</Link>
      </section>
      <section className={card}>
        <h2 className="flex items-center gap-2 font-semibold"><Globe size={19} className="text-indigo-600"/> Email discovery</h2>
        <p className="text-sm text-gray-600">Automatic discovery is limited to reviewed website domains in backend/data/processed/approved_domains.json. Manual discovery accepts supplied public webpage content.</p>
        <p className="text-sm text-gray-600">DNS/MX checks validate mail infrastructure, not mailbox ownership or delivery. Review the original source before saving contacts.</p>
        <Link className={link} to="/discover">Discover founders</Link>
      </section>
      <section className={card}>
        <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck size={19} className="text-indigo-600"/> Privacy and storage</h2>
        <p className="text-sm text-gray-600">Resume PDFs are processed locally by the backend; extracted profile information, drafts and outreach history are stored in the configured database. SMTP submission sends test message content to your mail provider.</p>
        <p className="text-sm text-gray-600">Keep the database and environment file private. Do not publish a live demo containing personal information or SMTP credentials.</p>
      </section>
      <section className={card}>
        <h2 className="flex items-center gap-2 font-semibold"><SettingsIcon size={19} className="text-indigo-600"/> About FoundrReach</h2>
        <p className="text-sm font-medium">MVP · Local single-user demo</p>
        <p className="text-sm text-gray-600">This build does not implement account authentication or multi-user isolation. Run it locally rather than expose it publicly.</p>
      </section>
    </main>
  );
}
