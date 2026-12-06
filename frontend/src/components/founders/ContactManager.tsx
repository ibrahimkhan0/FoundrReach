import { useState } from "react";

import {
  ExternalLink,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getContact,
  updateContact,
  verifyContact,
  removeContact,
} from "../../services/contactService";

import ContactDiscovery from "./ContactDiscovery";

const STATUS_LABELS: Record<
  string,
  string
> = {
  unknown: "Not discovered",
  unverified: "Unverified",
  domain_valid: "Mail domain available",
  verified: "Verified",
  catch_all: "Catch-all domain",
  invalid: "Invalid address",
};


const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";


export default function ContactManager({
  founderId,
}: {
  founderId: number;
}) {

  const queryClient = useQueryClient();

  const [editing, setEditing] =
    useState(false);

  const [email, setEmail] =
    useState("");

  const [source, setSource] =
    useState("");

  const [busy, setBusy] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

const [showDiscovery, setShowDiscovery] =
  useState(false);

  const {
    data: contact,
    isLoading,
    isError,
  } = useQuery({

    queryKey: ["contact", founderId],

    queryFn: () => getContact(founderId),

  });


  async function refreshQueries() {

    await Promise.all([

      queryClient.invalidateQueries({
        queryKey: ["contact", founderId],
      }),

      queryClient.invalidateQueries({
        queryKey: ["founder", founderId],
      }),

      queryClient.invalidateQueries({
        queryKey: ["founders"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["matches"],
      }),

    ]);
  }


  function startEditing() {

    setEmail(contact?.email ?? "");

    setSource(contact?.email_source ?? "");

    setMessage("");

    setError("");

    setEditing(true);
  }


  async function handleSave() {

    if (
      busy ||
      !email.trim() ||
      !source.trim()
    ) return;

    setBusy(true);

    setError("");

    setMessage("");

    try {

      const result = await updateContact(
        founderId,
        {
          email: email.trim(),
          source_url: source.trim(),
        }
      );

      setMessage(result.message);

      setEditing(false);

      await refreshQueries();

    } catch {

      setError(
        "Unable to save contact. Check the email and source URL."
      );

    } finally {

      setBusy(false);

    }
  }


  async function handleVerify() {

    if (busy) return;

    setBusy(true);

    setError("");

    setMessage("");

    try {

      const result =
        await verifyContact(founderId);

      setMessage(result.message);

      await refreshQueries();

    } catch {

      setError(
        "Verification failed. Please try again."
      );

    } finally {

      setBusy(false);

    }
  }


  async function handleRemove() {

    if (busy) return;

    if (!window.confirm(
      "Remove this contact information?"
    )) return;

    setBusy(true);

    setError("");

    setMessage("");

    try {

      await removeContact(founderId);

      setEditing(false);

      setMessage("Contact removed.");

      await refreshQueries();

    } catch {

      setError("Unable to remove contact.");

    } finally {

      setBusy(false);

    }
  }


  if (isLoading) {

    return (
      <div className="flex items-center gap-2 text-sm text-gray-500">

        <Loader2
          size={16}
          className="animate-spin"
        />

        Loading contact information...

      </div>
    );
  }


  if (isError || !contact) {

    return (
      <p className="text-sm text-gray-500">
        Contact information is unavailable.
      </p>
    );
  }


  const status =
    contact.email_status || "unknown";


  const statusColor =
    status === "domain_valid"
      ? "bg-indigo-50 text-indigo-700"
      : status === "invalid"
      ? "bg-red-50 text-red-700"
      : "bg-gray-100 text-gray-600";


  return (

    <div className="space-y-4">

      <div>

        <p className="text-xs text-gray-400">
          Professional email status
        </p>

        <span
          className={`mt-2 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium ${statusColor}`}
        >

          <ShieldCheck size={14} />

          {STATUS_LABELS[status] || status}

        </span>

      </div>


      {contact.email ? (

        <div className="space-y-3 rounded-lg bg-gray-50 p-3">

          <p className="break-all text-sm font-medium text-gray-800">
            {contact.email}
          </p>

          {contact.email_source &&
            /^https?:\/\//i.test(
              contact.email_source
            ) && (

              <a
                href={contact.email_source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs text-indigo-600"
              >

                View contact source

                <ExternalLink size={12} />

              </a>

          )}

          {contact.email_verified_at && (

            <p className="text-xs text-gray-400">

              Last checked:{" "}

              {new Date(
                contact.email_verified_at
              ).toLocaleString("en-IN")}

            </p>

          )}

        </div>

      ) : (

        <p className="text-sm leading-relaxed text-gray-500">
          No professional email has been documented
          for this founder.
        </p>

      )}


      {error && (

        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-xs text-red-700"
        >
          {error}
        </p>

      )}


      {message && (

        <p
          role="status"
          className="rounded-lg bg-indigo-50 p-3 text-xs text-indigo-700"
        >
          {message}
        </p>

      )}


      {editing ? (

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void handleSave();
          }}
          className="space-y-3 rounded-lg border border-gray-200 p-3"
        >

          <div className="flex items-center justify-between">

            <h3 className="text-sm font-semibold">
              Contact information
            </h3>

            <button
              type="button"
              disabled={busy}
              onClick={() => setEditing(false)}
              className="text-gray-400"
              aria-label="Close contact editor"
            >
              <X size={16} />
            </button>

          </div>


          <label className="block text-xs font-medium text-gray-600">

            Published professional email

            <input
              type="email"
              required
              maxLength={254}
              value={email}
              disabled={busy}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="Professional email"
              className={`${inputClass} mt-1`}
            />

          </label>


          <label className="block text-xs font-medium text-gray-600">

            Source URL

            <input
              type="url"
              required
              value={source}
              disabled={busy}
              onChange={(event) =>
                setSource(event.target.value)
              }
              placeholder="https://..."
              className={`${inputClass} mt-1`}
            />

          </label>


          <p className="text-xs leading-relaxed text-gray-400">
            Only enter professional contact details
            explicitly published for business use.
          </p>


          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
          >

            {busy && (
              <Loader2
                size={14}
                className="animate-spin"
              />
            )}

            Save and check domain

          </button>

        </form>

      ) : (

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            disabled={busy}
            onClick={startEditing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700"
          >

            <Plus size={14} />

            {contact.email
              ? "Edit contact"
              : "Add contact"}

          </button>


          {contact.email && (

            <>

              <button
                type="button"
                disabled={busy}
                onClick={handleVerify}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600"
              >

                <RefreshCw
                  size={14}
                  className={
                    busy ? "animate-spin" : ""
                  }
                />

                Recheck

              </button>


              <button
                type="button"
                disabled={busy}
                onClick={handleRemove}
                aria-label="Remove contact"
                className="rounded-lg border border-gray-200 p-2 text-red-500"
              >

                <Trash2 size={14} />

              </button>

            </>

          )}

        </div>

      )}

<button
  type="button"
  disabled={busy}
  onClick={() =>
    setShowDiscovery((previous) => !previous)
  }
  className="w-full rounded-lg border border-indigo-200 px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
>
  {showDiscovery
    ? "Hide email discovery"
    : "Discover emails"}
</button>

{showDiscovery && (
  <ContactDiscovery
    founderId={founderId}
    onSelect={(selectedEmail, selectedSource) => {

      setEmail(selectedEmail);

      setSource(selectedSource);

      setEditing(true);

      setShowDiscovery(false);

      setMessage("");

      setError("");

    }}
  />
)}

      <div className="flex items-start gap-2 rounded-lg bg-gray-50 p-3">

        <Info
          size={15}
          className="mt-0.5 shrink-0 text-gray-400"
        />

        <p className="text-xs leading-relaxed text-gray-500">
          Domain verification checks mail infrastructure,
          not individual mailbox existence. No test
          message is sent to this address.
        </p>

      </div>

    </div>

  );
}