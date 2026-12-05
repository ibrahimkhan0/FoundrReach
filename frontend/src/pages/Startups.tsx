
import { useState } from "react";

import {
  Building2,
  Search,
  MapPin,
  Globe,
  ExternalLink,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
  Users,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import {
  getStartups,
} from "../services/startupService";

export default function Startups() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const pageSize = 12;

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["startups", query, page],
    queryFn: () =>
      getStartups({
        q: query || undefined,
        skip: page * pageSize,
        limit: pageSize,
      }),
  });

  const startups = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Startup Directory
        </h1>

        <p className="mt-2 text-sm text-muted">
          Explore Indian startups and discover your
          next opportunity.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(search.trim());
          setPage(0);
        }}
        className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4"
      >
        <div className="flex min-w-48 flex-1 items-center gap-3 rounded-lg border border-gray-200 px-3 py-2.5">
          <Search size={18} className="text-gray-400" />

          <input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search startups or industries..."
            className="w-full text-sm outline-none"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white"
        >
          Search
        </button>
      </form>

      {!isLoading && !isError && (
        <p className="text-sm text-muted">
          {total} startups found
        </p>
      )}

      {isLoading && (
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle
            className="animate-spin text-primary"
            size={30}
          />
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto text-red-500" />

          <p className="mt-3 text-sm text-red-700">
            Could not load startups.
          </p>

          <button
            onClick={() => refetch()}
            className="mt-3 text-sm font-semibold text-primary"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading &&
        !isError &&
        startups.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <Building2
              className="mx-auto text-gray-400"
              size={36}
            />

            <h2 className="mt-4 font-semibold">
              No startups found
            </h2>

            <p className="mt-2 text-sm text-muted">
              Try a different search or import more
              startup records.
            </p>
          </div>
        )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

        {startups.map((startup) => (
          <article
            key={startup.id}
            className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-sm"
          >
            <div className="flex items-start gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-primary">
                {startup.name.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0">
                <h2 className="font-semibold">
                  {startup.name}
                </h2>

                <p className="mt-1 text-xs text-muted">
                  {startup.industry || "Industry unavailable"}
                </p>
              </div>

              {startup.website && (
                <a
                  href={startup.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${startup.name} website`}
                  className="ml-auto text-gray-400 hover:text-primary"
                >
                  <ExternalLink size={17} />
                </a>
              )}
            </div>

            <p className="mt-5 line-clamp-3 text-sm leading-relaxed text-gray-600">
              {startup.description ||
                "Company description unavailable."}
            </p>

            <div className="mt-5 space-y-2 text-xs text-muted">
              <div className="flex items-center gap-2">
                <MapPin size={15} />
                {startup.location ||
                  startup.country ||
                  "Location unavailable"}
              </div>

              <div className="flex items-center gap-2">
                <CalendarDays size={15} />
                Founded: {startup.founded_year || "Unknown"}
              </div>

              <div className="flex items-center gap-2">
                <Globe size={15} />
                <span className="truncate">
                  {startup.domain || "Website unavailable"}
                </span>
              </div>
            </div>

            <div className="mt-auto pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4">
                <a
                  href={startup.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted hover:text-primary"
                >
                  Source: {startup.source_name || "View source"}
                </a>

                <Link
                  to={`/discover?startup_id=${startup.id}`}
                  className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-primary hover:bg-indigo-100"
                >
                  <Users size={14} />
                  View founders
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {total > pageSize && (
        <div className="flex items-center justify-between">
          <button
            disabled={page === 0}
            onClick={() => setPage((value) => value - 1)}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-muted">
            Page {page + 1} of {Math.ceil(total / pageSize)}
          </span>

          <button
            disabled={(page + 1) * pageSize >= total}
            onClick={() => setPage((value) => value + 1)}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
