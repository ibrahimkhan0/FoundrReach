
import type { ReactNode } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Code2,
  ExternalLink,
  Globe,
  GraduationCap,
  Heart,
  Info,
  Link2,
  Mail,
  MapPin,
  RefreshCw,
  Sparkles,
  UserRound,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getFounder } from "../services/founderService";
import { getFounderMatch } from "../services/matchingService";
import { getProfile } from "../services/profileService";

import MatchScore from "../components/founders/MatchScore";


const SCORE_CRITERIA = [
  { key: "industry", label: "Industry alignment", max: 25 },
  { key: "skills", label: "Technical skills", max: 20 },
  { key: "education", label: "Shared education", max: 15 },
  {
    key: "professional_background",
    label: "Professional background",
    max: 15,
  },
  { key: "interests", label: "Professional interests", max: 10 },
  { key: "location", label: "Location preferences", max: 10 },
  { key: "founder_role", label: "Founder role", max: 5 },
] as const;


interface SectionProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}


function Section({
  title,
  icon,
  children,
}: SectionProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">

      <div className="mb-4 flex items-center gap-2">
        <span className="text-indigo-600">
          {icon}
        </span>

        <h2 className="font-semibold text-gray-900">
          {title}
        </h2>
      </div>

      {children}

    </section>
  );
}


function EmptyInfo({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
      <Info size={16} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}


function formatEntry(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (
    typeof value === "object" &&
    value !== null
  ) {
    return Object.values(value)
      .filter(
        (item) =>
          typeof item === "string" ||
          typeof item === "number"
      )
      .join(" · ");
  }

  return String(value ?? "");
}


function BackgroundList({
  items,
  emptyMessage,
}: {
  items: unknown[];
  emptyMessage: string;
}) {

  const entries = [
    ...new Set(
      items.map(formatEntry).filter(Boolean)
    ),
  ];

  if (!entries.length) {
    return <EmptyInfo message={emptyMessage} />;
  }

  return (
    <ul className="space-y-3">
      {entries.map((entry) => (
        <li
          key={entry}
          className="flex items-start gap-3 text-sm leading-relaxed text-gray-700"
        >
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-400" />
          <span>{entry}</span>
        </li>
      ))}
    </ul>
  );
}


function TagList({
  items,
  emptyMessage,
}: {
  items: string[];
  emptyMessage: string;
}) {

  if (!items.length) {
    return <EmptyInfo message={emptyMessage} />;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {[...new Set(items)].map((item) => (
        <span
          key={item}
          className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
        >
          {item}
        </span>
      ))}
    </div>
  );
}


function safeUrl(
  value: string | null | undefined
): string | null {

  if (!value) return null;

  try {
    const url = new URL(value);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {
      return url.href;
    }
  } catch {
    return null;
  }

  return null;
}


function ExternalAnchor({
  url,
  label,
}: {
  url: string | null | undefined;
  label: string;
}) {

  const href = safeUrl(url);

  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 break-all text-sm font-medium text-indigo-600 hover:text-indigo-800"
    >
      {label}
      <ExternalLink
        size={13}
        className="shrink-0"
      />
    </a>
  );
}


const EMAIL_STATUS: Record<
  string,
  { label: string; description: string }
> = {
  unknown: {
    label: "Not discovered",
    description:
      "A professional email address has not been identified yet.",
  },
  unverified: {
    label: "Unverified",
    description:
      "A possible address exists, but its deliverability has not been established.",
  },
  domain_valid: {
    label: "Mail domain available",
    description:
      "The domain has mail infrastructure. This does not verify an individual mailbox.",
  },
  catch_all: {
    label: "Catch-all domain",
    description:
      "The individual mailbox could not be reliably verified.",
  },
  verified: {
    label: "Verified",
    description:
      "The address is marked verified in the available records.",
  },
  invalid: {
    label: "Invalid",
    description:
      "The available record indicates that this address should not be used.",
  },
};


export default function FounderDetails() {

  const { id } = useParams<{ id: string }>();

  const founderId = Number(id);

  const validId =
    Number.isInteger(founderId) &&
    founderId > 0;


  const {
    data: founder,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["founder", founderId],
    queryFn: () => getFounder(founderId),
    enabled: validId,
  });


  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });


  const {
    data: match,
    isLoading: matchLoading,
    isError: matchError,
  } = useQuery({
    queryKey: [
      "matches",
      founderId,
      profile ?? null,
    ],

    queryFn: () =>
      getFounderMatch(founderId),

    enabled:
      validId &&
      Boolean(profile?.onboarding_completed),
  });


  if (!validId) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <h2 className="font-semibold">
          Invalid founder ID
        </h2>

        <Link
          to="/discover"
          className="mt-3 inline-block text-sm text-indigo-600"
        >
          Return to Discover
        </Link>
      </div>
    );
  }


  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-40 rounded bg-gray-200" />
        <div className="h-48 rounded-xl bg-gray-200" />
        <div className="h-64 rounded-xl bg-gray-200" />
      </div>
    );
  }


  if (isError || !founder) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">

        <UserRound
          size={40}
          className="mx-auto mb-4 text-gray-400"
        />

        <h2 className="text-lg font-semibold">
          Unable to load founder
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          This record may be unavailable, or the
          backend could not be reached.
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
        >
          <RefreshCw size={16} />
          Try again
        </button>

        <Link
          to="/discover"
          className="mt-4 block text-sm text-indigo-600"
        >
          Back to Discover
        </Link>

      </div>
    );
  }


  const startup = founder.startup;

  const emailStatus =
    EMAIL_STATUS[founder.email_status ?? "unknown"] ??
    EMAIL_STATUS.unknown;


  const sources = [
    ...new Set([
      founder.source_url,
      startup.source_url,
      ...(founder.additional_sources ?? []),
    ]),
  ].filter(
    (source): source is string =>
      typeof source === "string" &&
      Boolean(safeUrl(source))
  );


  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Back navigation */}

      <Link
        to="/discover"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to Discover
      </Link>


      {/* Founder header */}

      <section className="rounded-xl border border-gray-200 bg-white p-6">

        <div className="flex flex-wrap items-start justify-between gap-5">

          <div className="flex min-w-0 items-center gap-4">

            {safeUrl(founder.photo_url) ? (
              <img
                src={safeUrl(founder.photo_url)!}
                alt={founder.name}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <UserRound size={36} />
              </div>
            )}

            <div className="min-w-0">

              <h1 className="break-words text-2xl font-bold text-gray-900">
                {founder.name}
              </h1>

              <p className="mt-1 text-sm text-gray-600">
                {founder.role || "Founder"}
              </p>

              <p className="mt-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
                <Building2 size={16} />
                {startup.name}
              </p>

              {(founder.location || startup.location) && (
                <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <MapPin size={14} />
                  {founder.location || startup.location}
                  {!founder.location && " (company location)"}
                </p>
              )}

            </div>
          </div>

          {match && (
            <MatchScore
              score={match.match_score}
              alignment={match.alignment_score}
              coverage={match.data_coverage}
            />
          )}

        </div>


        <div className="mt-5 flex flex-wrap gap-4">

          {safeUrl(founder.linkedin_url) && (
            <div className="flex items-center gap-2">
              <Link2
                size={16}
                className="text-indigo-600"
              />

              <ExternalAnchor
                url={founder.linkedin_url}
                label="LinkedIn"
              />
            </div>
          )}

          {safeUrl(founder.personal_website) && (
            <div className="flex items-center gap-2">
              <Globe
                size={16}
                className="text-indigo-600"
              />

              <ExternalAnchor
                url={founder.personal_website}
                label="Personal website"
              />
            </div>
          )}

        </div>


        {/* Actions will be connected in later phases */}

        <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-5">

          <button
            disabled
            title="Email generation will be enabled in the next phase"
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white opacity-60"
          >
            <Mail size={17} />
            Generate Email
          </button>

          <button
            disabled
            title="Saving founders will be enabled with outreach tracking"
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 opacity-60"
          >
            <Bookmark size={17} />
            Save Founder
          </button>

        </div>

        <p className="mt-3 text-xs text-gray-400">
          Email generation and saving will be
          available when outreach features are enabled.
        </p>

      </section>


      {/* Matching explanation */}

      <Section
        title="Why you match"
        icon={<Sparkles size={20} />}
      >

        {!profile?.onboarding_completed ? (

          <div className="rounded-lg bg-indigo-50 p-4">

            <p className="text-sm text-indigo-800">
              Complete your profile to see personalised
              matching insights for this founder.
            </p>

            <Link
              to="/onboarding"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700"
            >
              Complete profile
              <ArrowRight size={15} />
            </Link>

          </div>

        ) : matchLoading ? (

          <p className="text-sm text-gray-500">
            Calculating your match...
          </p>

        ) : matchError ? (

          <EmptyInfo
            message="Personalised matching is temporarily unavailable."
          />

        ) : match ? (

          <div className="grid gap-6 lg:grid-cols-2">

            {/* Matching reasons */}

            <div>

              <h3 className="mb-3 text-sm font-semibold text-gray-700">
                Confirmed alignment
              </h3>

              <BackgroundList
                items={match.match_reasons}
                emptyMessage="No confirmed alignment was found in the available data."
              />

              <div className="mt-5 rounded-lg border border-indigo-100 bg-indigo-50/50 p-3">

                <p className="text-xs leading-relaxed text-indigo-800">
                  The relevance score is based on available
                  evidence. Missing information does not
                  necessarily mean you are incompatible.
                  This score is not a hiring probability.
                </p>

              </div>

            </div>


            {/* Score breakdown */}

            <div className="space-y-4">

              {SCORE_CRITERIA.map(
                ({ key, label, max }) => {

                  const points =
                    match.score_breakdown[key] ?? 0;

                  const missing =
                    match.missing_criteria.includes(key);

                  return (
                    <div key={key}>

                      <div className="mb-1.5 flex items-center justify-between gap-3">

                        <span className="text-xs font-medium text-gray-600">
                          {label}
                        </span>

                        <span className="text-xs text-gray-500">
                          {missing
                            ? "Insufficient data"
                            : `${points}/${max}`}
                        </span>

                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-gray-100">

                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{
                            width: `${Math.min(
                              (points / max) * 100,
                              100
                            )}%`,
                          }}
                        />

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          </div>

        ) : null}

      </Section>


      {/* Founder information */}

      <div className="grid items-start gap-6 lg:grid-cols-3">

        <div className="space-y-6 lg:col-span-2">

          <Section
            title="About the founder"
            icon={<UserRound size={20} />}
          >

            {founder.bio ? (

              <p className="text-sm leading-relaxed text-gray-600">
                {founder.bio}
              </p>

            ) : (

              <EmptyInfo
                message="A founder biography is not available."
              />

            )}

          </Section>


          <Section
            title="Education"
            icon={<GraduationCap size={20} />}
          >

            <BackgroundList
              items={founder.education ?? []}
              emptyMessage="Educational background has not been documented in our sources."
            />

          </Section>


          <Section
            title="Professional experience"
            icon={<BriefcaseBusiness size={20} />}
          >

            <BackgroundList
              items={founder.experience ?? []}
              emptyMessage="Professional experience is not available in our sources."
            />

          </Section>


          <Section
            title="Technical skills"
            icon={<Code2 size={20} />}
          >

            <TagList
              items={founder.skills ?? []}
              emptyMessage="Specific technical skills have not been confirmed."
            />

          </Section>


          <Section
            title="Professional interests"
            icon={<Heart size={20} />}
          >

            <TagList
              items={founder.interests ?? []}
              emptyMessage="Professional interests have not been documented."
            />

          </Section>

        </div>


        {/* Company and contact sidebar */}

        <div className="space-y-6">

          <Section
            title="Company information"
            icon={<Building2 size={20} />}
          >

            <h3 className="font-semibold text-gray-900">
              {startup.name}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              {startup.description ||
                "Company description unavailable."}
            </p>


            <div className="mt-5 space-y-4">

              <div>
                <p className="text-xs text-gray-400">
                  Industry
                </p>

                <p className="mt-1 text-sm font-medium text-gray-700">
                  {startup.industry || "Unknown"}
                </p>
              </div>


              <div>
                <p className="text-xs text-gray-400">
                  Location
                </p>

                <p className="mt-1 flex items-center gap-2 text-sm text-gray-700">
                  <MapPin size={15} />
                  {startup.location || "Unknown"}
                </p>
              </div>


              <div>
                <p className="text-xs text-gray-400">
                  Founded
                </p>

                <p className="mt-1 flex items-center gap-2 text-sm text-gray-700">
                  <CalendarDays size={15} />
                  {startup.founded_year || "Unknown"}
                </p>
              </div>


              <div>
                <p className="text-xs text-gray-400">
                  Hiring status
                </p>

                <p className="mt-1 text-sm capitalize text-gray-700">
                  {startup.hiring_status || "Unknown"}
                </p>
              </div>


              <div>
                <p className="mb-1 text-xs text-gray-400">
                  Website
                </p>

                <ExternalAnchor
                  url={startup.website}
                  label={startup.domain || "Company website"}
                />
              </div>


              {safeUrl(startup.careers_url) && (
                <ExternalAnchor
                  url={startup.careers_url}
                  label="Careers page"
                />
              )}

            </div>


            <div className="mt-5 border-t border-gray-100 pt-4">

              <h4 className="mb-3 text-xs font-semibold text-gray-500">
                Company technology stack
              </h4>

              <TagList
                items={startup.tech_stack ?? []}
                emptyMessage="Technology stack not confirmed."
              />

            </div>

          </Section>


          <Section
            title="Contact information"
            icon={<Mail size={20} />}
          >

            <p className="text-xs text-gray-400">
              Professional email status
            </p>

            <span className="mt-2 inline-block rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700">
              {emailStatus.label}
            </span>

            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              {emailStatus.description}
            </p>

          </Section>

        </div>

      </div>


      {/* Source references */}

      <Section
        title="Data sources"
        icon={<ExternalLink size={20} />}
      >

        <p className="mb-4 text-sm text-gray-500">
          This profile is compiled from available public
          sources. Information may be incomplete or
          outdated and should be reviewed before outreach.
        </p>


        <div className="space-y-3">

          {sources.map((source) => (
            <div
              key={source}
              className="rounded-lg border border-gray-100 bg-gray-50 p-3"
            >
              <ExternalAnchor
                url={source}
                label={source}
              />
            </div>
          ))}

          {!sources.length && (
            <EmptyInfo
              message="No accessible source references are available."
            />
          )}

        </div>


        <p className="mt-4 text-xs text-gray-400">
          Last verified:{" "}
          {founder.last_verified_at
            ? new Date(
                founder.last_verified_at
              ).toLocaleDateString("en-IN")
            : "Not independently verified"}
        </p>

      </Section>

    </div>
  );
}
