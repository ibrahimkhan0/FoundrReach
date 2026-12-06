
import { useState } from "react";
import { getProfile } from "../services/profileService";
import { getMatches } from "../services/matchingService";
import MatchScore from "../components/founders/MatchScore";

import type { Founder } from "../types/founder";
import type { FounderMatch } from "../types/matching";
import {
  Search,
  Users,
  UserRound,
  Building2,
  ArrowRight,
  ExternalLink,
  LoaderCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import { useQuery } from "@tanstack/react-query";

import { getFounders } from "../services/founderService";


export default function Discover() {
const { data: profile } = useQuery({
  queryKey: ["profile"],
  queryFn: getProfile,
});
  const [params, setParams] = useSearchParams();

  const query = params.get("q") || "";

  const rawStartupId = params.get("startup_id");

  const startupId = rawStartupId
    ? Number(rawStartupId)
    : undefined;

  const [search, setSearch] = useState(query);
  const [page, setPage] = useState(0);

  const pageSize = 12;

  
const isPersonalised = Boolean(
  profile?.onboarding_completed
);

const {
  data,
  isLoading,
  isError,
  refetch,
} = useQuery<{
  total: number;
  items: (Founder | FounderMatch)[];
}>({
  queryKey: [
    "founders",
    query,
    startupId,
    page,
    profile ?? null,
  ],

  queryFn: () => {

    const filters = {
      q: query || undefined,

      startup_id: Number.isInteger(startupId)
        ? startupId
        : undefined,

      limit: pageSize,
      skip: page * pageSize,
    };

    return isPersonalised
      ? getMatches(filters)
      : getFounders(filters);
  },
});


  const founders = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Discover Founders
        </h1>

        <p className="mt-2 text-sm text-muted">
          Explore founders across the Indian startup ecosystem.
        </p>
      </div>

      
{!profile?.onboarding_completed ? (
  <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
    <p className="text-sm text-indigo-800">
      Complete your profile to unlock personalised
      founder recommendations.
    </p>

    <Link
      to="/onboarding"
      className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary"
    >
      Complete profile
      <ArrowRight size={15} />
    </Link>
  </div>
) : (
  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
    <p className="text-sm font-medium text-emerald-800">
      Your profile is complete.
    </p>

    <p className="mt-1 text-xs text-emerald-700">
      Founders are ranked based on your background,
      skills and career preferences.
    </p>

    <Link
      to="/profile"
      className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700"
    >
      Edit profile
      <ArrowRight size={15} />
    </Link>
  </div>
)}


      <form
        onSubmit={(event) => {
          event.preventDefault();

          const next = new URLSearchParams(params);

          if (search.trim()) {
            next.set("q", search.trim());
          } else {
            next.delete("q");
          }

          setParams(next);
          setPage(0);
        }}
        className="flex flex-wrap gap-3 rounded-xl border border-gray-200 bg-white p-4"
      >
        <div className="flex min-w-48 flex-1 items-center gap-3 rounded-lg border border-gray-200 px-3 py-2.5">
          <Search size={18} className="text-gray-400" />

          <input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search founders or companies..."
            className="w-full text-sm outline-none"
          />
        </div>

        <button
          className="rounded-lg bg-primary px-5 py-2.5 text-sm text-white"
        >
          Search
        </button>

        {startupId && (
          <button
            type="button"
            onClick={() => {
              setParams({});
              setSearch("");
              setPage(0);
            }}
            className="rounded-lg border px-4 text-sm"
          >
            Clear company filter
          </button>
        )}
      </form>

      {!isLoading && !isError && (
        <p className="text-sm text-muted">
          {total} founders found
          {isPersonalised && " · Ranked by relevance"}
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
            Could not load founders.
          </p>

          <button
            onClick={() => refetch()}
            className="mt-3 text-sm font-medium text-primary"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading &&
        !isError &&
        founders.length === 0 && (
          <div className="rounded-xl border bg-white p-12 text-center">
            <Users
              size={36}
              className="mx-auto text-gray-400"
            />

            <p className="mt-4 font-semibold">
              No founders found
            </p>
          </div>
        )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

        {founders.map((founder) => (
          <article
            key={founder.id}
            className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 hover:shadow-sm"
          >

            <div className="flex items-center gap-4">

              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-primary">
                <UserRound size={25} />
              </div>

              <div className="min-w-0">
                <h2 className="font-semibold">
                  {founder.name}
                </h2>

                <p className="mt-1 text-xs text-muted">
                  {founder.role || "Founder"}
                </p>
              </div>
              {"match_score" in founder && (
                <div className="ml-auto shrink-0">
                  <MatchScore
                    score={founder.match_score}
                    alignment={founder.alignment_score}
                    coverage={founder.data_coverage}
                  />
                </div>
              )}

            </div>

            <div className="mt-5 flex items-center gap-2 text-sm text-gray-600">
              <Building2 size={16} />
              {founder.startup.name}
            </div>

            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-gray-600">
              {founder.bio ||
                founder.startup.description ||
                "Professional background unavailable."}
            </p>

{"match_score" in founder && (
  <div className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">

    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
      <Sparkles size={14} />
      Why you match
    </div>

    {founder.match_reasons.length > 0 ? (

      <ul className="mt-2 space-y-2">
        {founder.match_reasons.map((reason) => (
          <li
            key={reason}
            className="flex items-start gap-2 text-xs leading-relaxed text-indigo-800"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />

            {reason}
          </li>
        ))}
      </ul>

    ) : (

      <p className="mt-2 text-xs text-gray-500">
        Insufficient shared background found in
        the available founder data.
      </p>

    )}

  </div>
)}


            <div className="mt-4">
              <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                {founder.startup.industry || "Startup"}
              </span>
            </div>

            <div className="mt-auto pt-5">
              <div className="flex items-center justify-between border-t border-gray-100 pt-4">

                <a
                  href={founder.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-muted hover:text-primary"
                >
                  <ExternalLink size={13} />
                  Source
                </a>

                <Link
                  to={`/discover/${founder.id}`}
                  className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-primary"
                >
                  View profile
                  <ArrowRight size={14} />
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
            className="rounded-lg border bg-white px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-muted">
            Page {page + 1} of {Math.ceil(total / pageSize)}
          </span>

          <button
            disabled={(page + 1) * pageSize >= total}
            onClick={() => setPage((value) => value + 1)}
            className="rounded-lg border bg-white px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>

        </div>
      )}
    </div>
  );
}
