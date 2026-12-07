import { useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  Mail,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import {
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getFounder,
} from "../services/founderService";
import {
  getProfile,
} from "../services/profileService";
import {
  generateEmail,
  saveDraft,
  updateDraft,
  getTestEmailConfig,
  sendTestEmail,
  getMessage,
} from "../services/outreachService";
import type {
  EmailPurpose,
  EmailTone,
  GeneratedEmail,
  SaveDraftInput,
  OutreachMessage,
} from "../types/outreach";
import { isAxiosError } from "axios";
const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const contextLabels: Record<
  string,
  string
> = {
  shared_education: "Shared education",
  industry_alignment: "Industry alignment",
  professional_background: "Professional background",
  candidate_skills: "Your technical skills",
  candidate_project: "Your project",
  user_provided_context: "Additional context",
};
export default function ComposeEmail() {
  const { id } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const rawDraft = params.get("draft");
  const draft = Number(rawDraft);
  if (rawDraft === null) return <EmailComposer key={id} />;
  if (!Number.isInteger(draft) || draft <= 0) {
    return <Link to="/messages">Invalid draft. Back to Messages</Link>;
  }
  return <ExistingDraft key={`${id}-${draft}`} founderId={Number(id)} draftId={draft} />;
}

function ExistingDraft({ founderId, draftId }: { founderId: number; draftId: number }) {
  const { data, isFetching, isError } = useQuery({
    queryKey: ["outreach", "message", draftId],
    queryFn: () => getMessage(draftId),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: false,
  });
  if (isFetching && !data) return <p className="p-5 text-sm">Loading draft...</p>;
  if (isError || !data || data.status !== "drafted" || data.founder_id !== founderId) {
    return <div className="rounded-xl border bg-white p-5">Draft unavailable or no longer editable. <Link className="text-indigo-600" to="/messages">Back to Messages</Link></div>;
  }
  return <EmailComposer initialDraft={data} />;
}

function EmailComposer({ initialDraft }: { initialDraft?: OutreachMessage }) {
  const { id } = useParams<{ id: string }>();
  const founderId = Number(id);
  const validId =
    Number.isInteger(founderId) &&
    founderId > 0;
  const queryClient = useQueryClient();
  const [purpose, setPurpose] =
    useState<EmailPurpose>(initialDraft?.purpose ?? "internship");
  const [tone, setTone] =
    useState<EmailTone>(initialDraft?.tone ?? "professional");
  const [additionalContext, setAdditionalContext] =
    useState("");
  const [subject, setSubject] =
    useState(initialDraft?.subject ?? "");
  const [body, setBody] =
    useState(initialDraft?.body ?? "");
  const [generated, setGenerated] =
    useState<GeneratedEmail | null>(null);
  const [draftId, setDraftId] =
    useState<number | null>(initialDraft?.id ?? null);
  const [variant, setVariant] =
    useState(0);
  const [generating, setGenerating] =
    useState(false);
  const [saving, setSaving] =
    useState(false);
  const [error, setError] =
    useState("");
  const [success, setSuccess] =
    useState("");
const [sending, setSending] =
  useState(false);
const [testSent, setTestSent] =
  useState(false);
const [sendBlocked, setSendBlocked] =
  useState(false);
const [savedSubject, setSavedSubject] =
  useState(initialDraft?.subject.trim() ?? "");
const [savedBody, setSavedBody] =
  useState(initialDraft?.body.trim() ?? "");
  const {
    data: founder,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [
      "founder",
      founderId,
    ],
    queryFn: () =>
      getFounder(founderId),
    enabled: validId,
  });
  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });
  const { data: testConfig, isLoading: testConfigLoading } = useQuery({
    queryKey: ["test-email-config"],
    queryFn: getTestEmailConfig,
    enabled: Boolean(profile?.onboarding_completed),
    retry: false,
  });
  const busy =
  generating || saving || sending;
const hasUnsavedChanges =
  subject.trim() !== savedSubject ||
  body.trim() !== savedBody;
  async function handleGenerate() {
    if (busy || testSent || sendBlocked) return;
    if (
      subject.trim() ||
      body.trim()
    ) {
      const confirmed = window.confirm(
        "Generating again will replace the text in the current editor. Continue?"
      );
      if (!confirmed) return;
    }
    setGenerating(true);
    setError("");
    setSuccess("");
    try {
      const result = await generateEmail({
        founder_id: founderId,
        purpose,
        tone,
        additional_context: additionalContext,
        variant,
      });
      setGenerated(result);
      setSubject(result.subject);
      setBody(result.body);
      setVariant((previous) => previous + 1);
      setSuccess(
        "Personalised email generated. Review it before saving."
      );
    } catch {
      setError(
        "Unable to generate email. Check your backend and try again."
      );
    } finally {
      setGenerating(false);
    }
  }
  async function handleSave() {
    if (busy || testSent || sendBlocked) return;
    if (
      !subject.trim() ||
      !body.trim()
    ) {
      setError(
        "Please enter both a subject and an email body."
      );
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const payload: SaveDraftInput = {
        founder_id: founderId,
        subject: subject.trim(),
        body: body.trim(),
        purpose:
          generated?.personalisation_context.purpose ??
          purpose,
        tone:
          generated?.personalisation_context.tone ??
          tone,
      };
      const result =
        draftId !== null
          ? await updateDraft(
              draftId,
              payload
            )
          : await saveDraft(payload);
      setDraftId(result.id);
      setSavedSubject(result.subject.trim());
      setSavedBody(result.body.trim());
      setSuccess(
        "Email draft saved successfully."
      );
      await queryClient.invalidateQueries({
        queryKey: ["drafts"],
      });
      await queryClient.invalidateQueries({ queryKey: ["outreach", "messages"] });
    } catch {
      setError(
        "Unable to save the draft. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }
  async function handleSendTest() {
  if (
    busy ||
    testSent ||
    sendBlocked ||
    draftId === null ||
    hasUnsavedChanges ||
    !testConfig?.enabled ||
    !testConfig.recipient
  ) return;
  const confirmed = window.confirm(
    `Send this test email to ${testConfig.recipient}? ` +
    "No actual founder will be contacted."
  );
  if (!confirmed) return;
  setSending(true);
  setError("");
  setSuccess("");
  try {
    const result =
      await sendTestEmail(draftId);
    setTestSent(true);
    setSuccess(
      `Test email submitted to ${result.recipient}. ` +
      "Please check your inbox."
    );
  } catch (err) {
    const detail = isAxiosError(err)
      ? err.response?.data?.detail
      : undefined;
    setSendBlocked(true);
    setError(
      typeof detail === "string"
        ? detail
        : "Test email submission could not be confirmed. " +
          "Check your inbox before trying again."
    );
  } finally {
    setSending(false);
    await queryClient.invalidateQueries({
      queryKey: ["drafts"],
    });
    await queryClient.invalidateQueries({
      queryKey: ["outreach", "messages"],
    });
  }
}
  async function handleCopy() {
    setError("");
    setSuccess("");
    try {
      await navigator.clipboard.writeText(
        `Subject: ${subject}\n\n${body}`
      );
      setSuccess(
        "Email copied to clipboard."
      );
    } catch {
      setError(
        "Could not copy the email. You can copy the text manually."
      );
    }
  }
  if (
    !validId ||
    isError
  ) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <p className="font-semibold">
          Founder unavailable
        </p>
        <Link
          to="/discover"
          className="mt-3 inline-block text-sm text-indigo-600"
        >
          Back to Discover
        </Link>
      </div>
    );
  }
  if (
    isLoading ||
    profileLoading
  ) {
    return (
      <div className="flex items-center justify-center gap-3 rounded-xl border bg-white p-10">
        <Loader2
          size={20}
          className="animate-spin text-indigo-600"
        />
        <p className="text-sm text-gray-500">
          Loading email composer...
        </p>
      </div>
    );
  }
  if (profileError || !founder) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <p className="text-sm text-gray-600">
          Unable to load the required profile data.
          Please refresh and try again.
        </p>
      </div>
    );
  }
  if (!profile?.onboarding_completed) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <h2 className="font-semibold">
          Complete your profile first
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Your background helps us generate
          relevant, personalised emails.
        </p>
        <Link
          to="/onboarding"
          className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
        >
          Complete profile
        </Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        to={`/discover/${founderId}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to founder profile
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Compose outreach email
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Create a personalised introduction using
          your profile and founder information.
        </p>
      </div>
      {/* Recipient */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <UserRound size={27} />
            </div>
            <div>
              <p className="text-xs text-gray-400">
                Intended founder
              </p>
              <h2 className="font-semibold text-gray-900">
                {founder.name}
              </h2>
              <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                <Building2 size={15} />
                {founder.startup.name}
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs text-gray-600">
            Test mode · No founder will be contacted
          </span>
        </div>
      </section>
      {/* Status messages */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Generation controls */}
        <div className="space-y-5">
          <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-semibold text-gray-900">
              <Sparkles
                size={19}
                className="text-indigo-600"
              />
              Personalisation
            </h2>
            <div>
              <label
                htmlFor="purpose"
                className="mb-2 block text-sm font-medium"
              >
                Purpose
              </label>
              <select
                id="purpose"
                value={purpose}
                disabled={busy || testSent || sendBlocked}
                onChange={(event) =>
                  setPurpose(
                    event.target.value as EmailPurpose
                  )
                }
                className={inputClass}
              >
                <option value="internship">
                  Internship opportunity
                </option>
                <option value="full_time">
                  Full-time opportunity
                </option>
                <option value="networking">
                  Professional networking
                </option>
              </select>
            </div>
            <div>
              <label
                htmlFor="tone"
                className="mb-2 block text-sm font-medium"
              >
                Email tone
              </label>
              <select
                id="tone"
                value={tone}
                disabled={busy || testSent || sendBlocked}
                onChange={(event) =>
                  setTone(
                    event.target.value as EmailTone
                  )
                }
                className={inputClass}
              >
                <option value="professional">
                  Professional
                </option>
                <option value="friendly">
                  Friendly
                </option>
                <option value="concise">
                  Concise
                </option>
              </select>
            </div>
            <div>
              <label
                htmlFor="additional-context"
                className="mb-2 block text-sm font-medium"
              >
                Additional context
              </label>
              <textarea
                id="additional-context"
                rows={5}
                maxLength={1500}
                disabled={busy || testSent || sendBlocked}
                value={additionalContext}
                onChange={(event) =>
                  setAdditionalContext(
                    event.target.value
                  )
                }
                placeholder="For example: I am available to join immediately and open to relocation."
                className={`${inputClass} resize-y`}
              />
              <p className="mt-1 text-xs text-gray-400">
                Optional information to include in
                your email. Added as written.
              </p>
              <p className="mt-1 text-right text-xs text-gray-400">
                {additionalContext.length}/1500
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={busy || testSent || sendBlocked}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {generating ? (
                <Loader2
                  size={17}
                  className="animate-spin"
                />
              ) : generated ? (
                <RefreshCw size={17} />
              ) : (
                <Sparkles size={17} />
              )}
              {generating
                ? "Generating..."
                : generated
                ? "Regenerate email"
                : "Generate email"}
            </button>
          </section>
          {/* Actual context used */}
          {generated && (
            <section className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-indigo-800">
                <Sparkles size={17} />
                Context used
              </h2>
              <div className="mt-4 space-y-4">
                {generated.personalisation_context.context_used.map(
                  (item, index) => (
                    <div key={`${item.type}-${index}`}>
                      <p className="text-xs font-semibold text-indigo-700">
                        {contextLabels[item.type] ||
                          item.type}
                      </p>
                      <p className="mt-1 break-words text-xs leading-relaxed text-gray-700">
                        {Array.isArray(item.value)
                          ? item.value.join(", ")
                          : item.value}
                      </p>
                    </div>
                  )
                )}
              </div>
            </section>
          )}
        </div>
        {/* Editable email */}
        <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-semibold text-gray-900">
              <Mail
                size={20}
                className="text-indigo-600"
              />
              Email editor
            </h2>
            {draftId !== null && (
              <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Draft #{draftId}
              </span>
            )}
          </div>
          <div>
            <label
              htmlFor="subject"
              className="mb-2 block text-sm font-medium"
            >
              Subject
            </label>
            <input
              id="subject"
              type="text"
              value={subject}
              maxLength={250}
              disabled={busy || testSent || sendBlocked}
              onChange={(event) => {
                setSubject(
                  event.target.value
                );
                setSuccess("");
              }}
              placeholder="Your email subject..."
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="email-body"
              className="mb-2 block text-sm font-medium"
            >
              Email body
            </label>
            <textarea
              id="email-body"
              rows={19}
              maxLength={10000}
              value={body}
              disabled={busy || testSent || sendBlocked}
              onChange={(event) => {
                setBody(
                  event.target.value
                );
                setSuccess("");
              }}
              placeholder="Generate a personalised email or write your own here..."
              className={`${inputClass} min-h-96 resize-y leading-relaxed`}
            />
            <p className="mt-2 text-right text-xs text-gray-400">
              {body.trim()
                ? body.trim().split(/\s+/).length
                : 0} words
            </p>
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-gray-50 p-3">
            <Info
              size={16}
              className="mt-0.5 shrink-0 text-gray-500"
            />
            <p className="text-xs leading-relaxed text-gray-500">
              Generated content is based on available
              profile information. Review all facts and
              wording before using the email. Saving
              a draft does not send it.
            </p>
          </div>
            <div className="space-y-3 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4">
  <div className="flex items-center gap-2">
    <ShieldCheck
      size={18}
      className="text-indigo-600"
    />
    <h3 className="text-sm font-semibold text-indigo-800">
      Safe test sending
    </h3>
  </div>
  {testConfig?.enabled ? (
    <>
      <p className="text-xs text-indigo-700">
        Test recipient
      </p>
      <p className="break-all text-sm font-medium text-gray-800">
        {testConfig.recipient}
      </p>
      <p className="text-xs leading-relaxed text-gray-500">
        All test emails are sent exclusively to
        this configured address. Actual founders
        will not receive any emails.
      </p>
    </>
  ) : (
    <p className="text-xs leading-relaxed text-gray-500">
      {testConfigLoading ? "Checking test email configuration..." : (testConfig?.message || "Test email configuration is unavailable.")}
    </p>
  )}
  {draftId === null && (
    <p className="text-xs text-amber-700">
      Save your email draft before sending a test.
    </p>
  )}
  {draftId !== null &&
    hasUnsavedChanges &&
    !testSent && (
      <p className="text-xs text-amber-700">
        You have unsaved changes. Update your
        draft before sending.
      </p>
  )}
  {testSent && (
    <p className="text-xs font-medium text-emerald-700">
      Test email successfully submitted.
    </p>
  )}
  {sendBlocked && (
    <p className="text-xs font-medium text-amber-700">
      Another send is blocked for this draft.
      Check your inbox and sending history.
    </p>
  )}
</div>
          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={handleCopy}
              disabled={
                busy ||
                !subject.trim() ||
                !body.trim()
              }
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <Copy size={16} />
              Copy email
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={
                busy ||
                testSent ||
                sendBlocked ||
                !subject.trim() ||
                !body.trim()
              }
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Save size={16} />
              )}
              {saving
                ? "Saving..."
                : draftId !== null
                ? "Update draft"
                : "Save draft"}
            </button>
            <button
              type="button"
              onClick={handleSendTest}
              disabled={
                busy ||
                testSent ||
                sendBlocked ||
                draftId === null ||
                hasUnsavedChanges ||
                !testConfig?.enabled ||
                !testConfig.recipient
              }
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : testSent ? (
                <CheckCircle2 size={16} />
              ) : (
                <Send size={16} />
              )}
              {sending ? "Sending test..." : testSent ? "Test submitted" : "Send test email"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
