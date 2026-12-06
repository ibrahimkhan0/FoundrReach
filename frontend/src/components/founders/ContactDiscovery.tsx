import { useState } from "react";

import {
  Search,
  Loader2,
  Info,
  ExternalLink,
  Globe,
} from "lucide-react";

import {
  discoverContacts,
  discoverWebsiteContacts,
} from "../../services/contactService";

import { isAxiosError } from "axios";

import type {
  DiscoveredContact,
} from "../../types/contact";


interface ContactDiscoveryProps {

  founderId: number;

  onSelect: (
    email: string,
    source: string
  ) => void;
}


const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";


export default function ContactDiscovery({
  founderId,
  onSelect,
}: ContactDiscoveryProps) {

  const [source, setSource] =
    useState("");

  const [text, setText] =
    useState("");

  const [results, setResults] =
    useState<DiscoveredContact[]>([]);

  const [busy, setBusy] =
    useState(false);

  const [searched, setSearched] =
    useState(false);

  const [error, setError] =
    useState("");

const [mode, setMode] = useState<
  "automatic" | "manual"
>("automatic");

const [scannedPages, setScannedPages] =
  useState<string[]>([]);

const [skippedPages, setSkippedPages] =
  useState<
    { url: string; reason: string }[]
  >([]);


async function handleWebsiteDiscovery() {

  if (busy) return;

  setBusy(true);

  setError("");

  setResults([]);

  setSearched(false);

  setScannedPages([]);

  setSkippedPages([]);

  try {

    const response =
      await discoverWebsiteContacts(
        founderId
      );

    setResults(response.items);

    setScannedPages(
      response.scanned_pages
    );

    setSkippedPages(
      response.skipped_pages
    );

    setSearched(true);

  } catch (err) {

    const detail = isAxiosError(err)
      ? err.response?.data?.detail
      : undefined;

    setError(
      typeof detail === "string"
        ? detail
        : "Automatic discovery failed. Please try manual discovery."
    );

  } finally {

    setBusy(false);

  }
}

  async function handleDiscover() {

    if (
      busy ||
      !source.trim() ||
      !text.trim()
    ) return;

    setBusy(true);

    setError("");

    setResults([]);

    setSearched(false);

    setScannedPages([]);

    setSkippedPages([]);

    try {

      const response =
        await discoverContacts(
          founderId,
          {
            source_url: source.trim(),
            text: text.trim(),
          }
        );

      setResults(response.items);

      setSearched(true);

    } catch {

      setError(
        "Unable to discover contacts. Check your input and backend connection."
      );

    } finally {

      setBusy(false);

    }
  }


  return (

    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4">

      <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800">

        <Search
          size={17}
          className="text-indigo-600"
        />

        Discover professional contacts

      </h3>


      <p className="text-xs leading-relaxed text-gray-500">
  Discover published professional contacts from
  approved company websites or manually supplied
  public content.
</p>

<div className="grid grid-cols-2 gap-2">

  <button
    type="button"
    disabled={busy}
    onClick={() => {
      setMode("automatic");
      setError("");
      setResults([]);
      setSearched(false);
      setScannedPages([]);
      setSkippedPages([]);
    }}
    className={`rounded-lg px-3 py-2 text-xs font-medium ${
      mode === "automatic"
        ? "bg-indigo-600 text-white"
        : "bg-gray-100 text-gray-600"
    }`}
  >
    Automatic
  </button>

  <button
    type="button"
    disabled={busy}
    onClick={() => {
      setMode("manual");
      setError("");
      setResults([]);
      setSearched(false);
      setScannedPages([]);
      setSkippedPages([]);
    }}
    className={`rounded-lg px-3 py-2 text-xs font-medium ${
      mode === "manual"
        ? "bg-indigo-600 text-white"
        : "bg-gray-100 text-gray-600"
    }`}
  >
    Manual
  </button>

</div>

{mode === "automatic" && (

  <div className="space-y-3">

    <div className="rounded-lg bg-indigo-50 p-3">

      <p className="text-xs leading-relaxed text-indigo-700">
        FoundrReach will check permitted public
        pages of the company's approved website
        for published professional contacts.
      </p>

    </div>

    <button
      type="button"
      disabled={busy}
      onClick={handleWebsiteDiscovery}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-xs font-medium text-white disabled:opacity-50"
    >

      {busy ? (

        <Loader2
          size={15}
          className="animate-spin"
        />

      ) : (

        <Globe size={15} />

      )}

      {busy
        ? "Scanning website..."
        : "Discover from website"}

    </button>

  </div>

)}

{mode === "manual" && (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void handleDiscover();
        }}
        className="space-y-3"
      >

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
            placeholder="https://company.com/contact"
            className={`${inputClass} mt-1`}
          />

        </label>


        <label className="block text-xs font-medium text-gray-600">

          Public webpage content

          <textarea
            rows={6}
            required
            maxLength={30000}
            value={text}
            disabled={busy}
            onChange={(event) =>
              setText(event.target.value)
            }
            placeholder="Paste publicly available contact information here..."
            className={`${inputClass} mt-1 resize-y`}
          />

        </label>


        <button
          type="submit"
          disabled={
            busy ||
            !source.trim() ||
            !text.trim()
          }
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-xs font-medium text-white disabled:opacity-50"
        >

          {busy ? (

            <Loader2
              size={15}
              className="animate-spin"
            />

          ) : (

            <Search size={15} />

          )}

          {busy
            ? "Discovering contacts..."
            : "Discover emails"}

        </button>

      </form>
)}

{scannedPages.length > 0 && (

  <div className="space-y-2 rounded-lg bg-gray-50 p-3">

    <p className="text-xs font-semibold text-gray-700">
      Pages scanned: {scannedPages.length}
    </p>

    {scannedPages.map((page) => (

      <a
        key={page}
        href={page}
        target="_blank"
        rel="noopener noreferrer"
        className="block break-all text-xs text-indigo-600"
      >
        {page}
      </a>

    ))}

  </div>

)}

{skippedPages.length > 0 && (

  <details className="rounded-lg bg-gray-50 p-3">

    <summary className="cursor-pointer text-xs font-medium text-gray-600">
      Skipped pages: {skippedPages.length}
    </summary>

    <div className="mt-3 space-y-2">

      {skippedPages.map((page) => (

        <div
          key={page.url}
          className="text-xs text-gray-500"
        >

          <p className="break-all">
            {page.url}
          </p>

          <p>
            {page.reason}
          </p>

        </div>

      ))}

    </div>

  </details>

)}

      {error && (

        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-xs text-red-700"
        >
          {error}
        </p>

      )}


      {searched && !results.length && (

        <p className="rounded-lg bg-gray-50 p-3 text-xs text-gray-500">

          {mode === "automatic"
  ? "No published email addresses were found on the accessible pages. Try manual discovery."
  : "No valid email addresses were found in the supplied content."}

        </p>

      )}


      {results.length > 0 && (

        <div className="space-y-3">

          <h4 className="text-xs font-semibold text-gray-600">

            {results.length} contacts discovered

          </h4>


          {results.map((result) => (

            <div
              key={result.email}
              className="space-y-2 rounded-lg border border-gray-200 p-3"
            >

              <p className="break-all text-sm font-medium text-gray-800">

                {result.email}

              </p>


              <div className="flex flex-wrap gap-1">

                <span className="rounded bg-gray-100 px-2 py-1 text-[10px] text-gray-600">

                  {result.contact_type ===
                  "company_inbox"
                    ? "Company inbox"
                    : "Ownership unconfirmed"}

                </span>


                <span
                  className={`rounded px-2 py-1 text-[10px] ${
                    result.email_status ===
                    "domain_valid"
                      ? "bg-indigo-50 text-indigo-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >

                  {result.email_status.replace(
                    /_/g,
                    " "
                  )}

                </span>

              </div>


              <p className="text-xs text-gray-500">

                {result.company_domain_matches
                  ? "Matches company domain"
                  : "Different or unconfirmed company domain"}

              </p>


              <p className="text-xs leading-relaxed text-gray-500">

                {result.message}

              </p>


              <a
                href={result.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-indigo-600"
              >

                View source

                <ExternalLink size={12} />

              </a>


              {result.contact_type !==
                "company_inbox" &&
                result.email_status !==
                "invalid" && (

                  <button
                    type="button"
                    onClick={() => {

                      const confirmed =
                        window.confirm(
                          "Have you checked the original source and confirmed that this professional email belongs to the selected founder?"
                        );

                      if (!confirmed) return;

                      onSelect(
                        result.email,
                        result.source_url
                      );

                    }}
                    className="block w-full rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700"
                  >

                    Review and use contact

                  </button>

              )}

            </div>

          ))}

        </div>

      )}


      <div className="flex items-start gap-2 rounded-lg bg-gray-50 p-3">

        <Info
          size={15}
          className="mt-0.5 shrink-0 text-gray-400"
        />

        <p className="text-xs leading-relaxed text-gray-500">

          Discovery does not prove mailbox
          ownership or deliverability. Generic
          company inboxes are not saved as
          individual founder contacts.

        </p>

      </div>

    </div>

  );
}