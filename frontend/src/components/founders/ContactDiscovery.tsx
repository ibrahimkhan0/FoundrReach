import { useState } from "react";

import {
  Search,
  Loader2,
  Info,
  ExternalLink,
} from "lucide-react";

import {
  discoverContacts,
} from "../../services/contactService";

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

        Paste content from an official public
        contact page to extract published
        professional email addresses.

      </p>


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

          No valid email addresses were found
          in the supplied content.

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