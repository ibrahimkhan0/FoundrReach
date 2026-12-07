import { useState } from "react";
import { isAxiosError } from "axios";

import {
  UploadCloud,
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import {
  useQueryClient,
} from "@tanstack/react-query";

import { useNavigate } from "react-router-dom";

import {
  parseResume,
  saveProfile,
} from "../../services/profileService";

import {
  emptyProfile,
} from "../../types/profile";

import type {
  ProfileInput,
} from "../../types/profile";


const INDUSTRIES = [
  "Artificial Intelligence",
  "SaaS",
  "Fintech",
  "Edtech",
  "Healthtech",
  "E-commerce",
  "Developer Tools",
  "Cybersecurity",
  "Consumer Technology",
  "Robotics",
  "Software",
  "Logistics",
];

const ROLES = [
  "Software Engineer",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "AI/ML Engineer",
  "Data Scientist",
  "Data Analyst",
  "Mobile App Developer",
  "DevOps Engineer",
  "Software Engineer Intern",
];

const LOCATIONS = [
  "Bengaluru",
  "Delhi NCR",
  "Noida",
  "Gurugram",
  "Mumbai",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Chandigarh",
  "Anywhere in India",
];

const WORK_MODES = [
  "Remote",
  "Hybrid",
  "On-site",
];

const steps = [
  "Upload Resume",
  "Your Background",
  "Career Preferences",
];

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white " +
  "px-4 py-3 text-sm outline-none transition " +
  "focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}: FieldProps) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-gray-700">
        {label}
      </span>

      {multiline ? (
        <textarea
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
    </label>
  );
}


interface OptionsProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}

function Options({
  label,
  options,
  selected,
  onChange,
}: OptionsProps) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700">
        {label}
      </h3>

      <div className="flex flex-wrap gap-2">
        {Array.from(
          new Set([...options, ...selected])
        ).map((option) => {
          const active = selected.includes(option);

          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() =>
                onChange(
                  active
                    ? selected.filter(
                        (item) => item !== option
                      )
                    : [...selected, option]
                )
              }
              className={`rounded-lg border px-3 py-2
                text-sm transition ${
                  active
                    ? "border-indigo-300 bg-indigo-50 text-primary"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
            >
              {active && (
                <CheckCircle2
                  size={14}
                  className="mr-1.5 inline"
                />
              )}

              {option}
            </button>
          );
        })}
      </div>
    </section>
  );
}


function errorMessage(
  error: unknown,
  fallback: string
) {
  if (isAxiosError(error)) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }
  }

  return fallback;
}


interface ProfileEditorProps {
  initialProfile?: ProfileInput;
  editing?: boolean;
  startWithResume?: boolean;
  onCancel?: () => void;
  onSaved?: () => void;
}

export default function ProfileEditor({
  initialProfile,
  editing = false,
  startWithResume = false,
  onCancel,
  onSaved,
}: ProfileEditorProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(editing && !startWithResume ? 1 : 0);

  const [profile, setProfile] = useState<ProfileInput>(
    initialProfile ?? emptyProfile
  );

  const [fileName, setFileName] = useState("");
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof ProfileInput>(
    key: K,
    value: ProfileInput[K]
  ) {
    setProfile((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function handleUpload(file: File) {
    if (parsing || saving) return;
    setError("");

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a PDF resume.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      return;
    }

    setParsing(true);
    setFileName("");

    try {
      const extracted = await parseResume(file);

      setProfile((previous) => ({
        ...previous,
        skills: extracted.skills.length ? extracted.skills : previous.skills,
        education: extracted.education.length ? extracted.education : previous.education,
        experience: extracted.experience.length ? extracted.experience : previous.experience,
        projects: extracted.projects.length ? extracted.projects : previous.projects,
      }));

      setFileName(file.name);
      setStep(1);

    } catch (error) {
      setError(
        errorMessage(
          error,
          "Could not parse resume. Please try again."
        )
      );
    } finally {
      setParsing(false);
    }
  }

  function nextStep() {
    setError("");

    if (step === 1 && !profile.name.trim()) {
      setError("Please enter your name.");
      return;
    }

    setStep((current) => Math.min(current + 1, 2));
  }

  async function handleSave() {
    if (saving || parsing) return;
    if (!profile.name.trim()) {
      setError("Please enter your name.");
      setStep(1);
      return;
    }

    if (
      !profile.preferred_roles.length ||
      !profile.preferred_industries.length
    ) {
      setError(
        "Select at least one role and one industry."
      );

      return;
    }

    setSaving(true);
    setError("");

    try {
      const saved = await saveProfile(profile);

      queryClient.setQueryData(
        ["profile"],
        saved
      );

      await queryClient.invalidateQueries({
        queryKey: ["founders"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["matches"],
      });

      if (onSaved) onSaved();
      else navigate(editing ? "/profile" : "/discover");

    } catch (error) {
      setError(
        errorMessage(
          error,
          "Could not save your profile."
        )
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {editing && onCancel && (
        <button type="button" disabled={saving || parsing}
          onClick={() => { if (window.confirm("Discard unsaved changes?")) onCancel(); }}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary disabled:opacity-50">
          <ArrowLeft size={16} /> Cancel and return to profile
        </button>
      )}
      {/* Heading */}
      <section>
        <h1 className="text-3xl font-bold tracking-tight">
          {editing ? "Edit your profile" : "Build your profile"}
        </h1>

        <p className="mt-2 text-sm text-muted">
          Tell us about your background and career goals.
        </p>
      </section>

      {/* Progress indicator */}
      <div className="flex items-start justify-between rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        {steps.map((label, index) => (
          <div
            key={label}
            className="flex flex-1 flex-col items-center gap-2 text-center"
          >
            <div
              className={`flex h-9 w-9 items-center
                justify-center rounded-full text-sm font-semibold ${
                  index === step
                    ? "bg-primary text-white"
                    : index < step
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-gray-100 text-gray-500"
                }`}
            >
              {index < step ? (
                <CheckCircle2 size={18} />
              ) : (
                index + 1
              )}
            </div>

            <span
              className={`text-xs sm:text-sm ${
                index === step
                  ? "font-semibold text-primary"
                  : "text-muted"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Main card */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-8">

        {/* Step 1 */}
        {step === 0 && (
          <div className="space-y-6">

            <div>
              <h2 className="text-xl font-semibold">
                {editing ? "Replace your resume" : "Upload your resume"}
              </h2>

              <p className="mt-2 text-sm text-muted">
                Automatically extract your skills, education, experience and projects.
                {editing && " Non-empty extracted sections replace the corresponding saved sections; empty sections are preserved. Review before saving."}
              </p>
            </div>

            <label
              className={`flex min-h-64 flex-col items-center
                justify-center rounded-xl border-2 border-dashed
                border-indigo-200 bg-indigo-50/50 p-6 text-center
                ${
                  parsing
                    ? "cursor-wait opacity-70"
                    : "cursor-pointer hover:bg-indigo-50"
                }`}
              onDragOver={(event) => {
                event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();

                const file = event.dataTransfer.files[0];

                if (file && !parsing) {
                  void handleUpload(file);
                }
              }}
            >
              <input
                type="file"
                accept=".pdf,application/pdf"
                className="sr-only"
                disabled={parsing}
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (file) {
                    void handleUpload(file);
                  }
                }}
              />

              {parsing ? (
                <LoaderCircle
                  size={40}
                  className="animate-spin text-primary"
                />
              ) : (
                <div className="rounded-2xl bg-indigo-100 p-4 text-primary">
                  <UploadCloud size={32} />
                </div>
              )}

              <h3 className="mt-4 font-semibold">
                {parsing
                  ? "Analysing your resume..."
                  : "Drag and drop your resume"}
              </h3>

              <p className="mt-2 text-sm text-muted">
                PDF files up to 5 MB
              </p>

              {!parsing && (
                <span className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white">
                  Browse files
                </span>
              )}
            </label>

            <div className="flex items-start gap-3 rounded-lg bg-gray-50 p-4">
              <ShieldCheck
                size={20}
                className="shrink-0 text-emerald-600"
              />

              <p className="text-xs leading-relaxed text-muted">
                Your resume is processed by our backend.
                We do not send your document to external
                AI providers or retain the uploaded file.
              </p>
            </div>

            <button
              type="button"
              disabled={parsing}
              onClick={nextStep}
              className="text-sm font-medium text-primary disabled:opacity-50"
            >
              {editing ? "Keep existing details" : "Enter my details manually"}
              <ArrowRight
                size={16}
                className="ml-2 inline"
              />
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 1 && (
          <div className="space-y-6">

            <div>
              <h2 className="text-xl font-semibold">
                Review your background
              </h2>

              <p className="mt-2 text-sm text-muted">
                Review and correct your information before
                continuing.
              </p>
            </div>

            {fileName && (
              <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <FileText
                  size={21}
                  className="text-emerald-600"
                />

                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {fileName}
                  </p>

                  <p className="text-xs text-emerald-700">
                    Resume text extracted
                  </p>
                </div>

                <CheckCircle2
                  size={20}
                  className="text-emerald-600"
                />
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Full name *"
                value={profile.name}
                onChange={(v) => update("name", v)}
                placeholder="Your full name"
              />

              <Field
                label="Professional headline"
                value={profile.headline}
                onChange={(v) => update("headline", v)}
                placeholder="Full Stack Developer"
              />

              <Field
                label="University"
                value={profile.university}
                onChange={(v) => update("university", v)}
                placeholder="University name"
              />

              <Field
                label="Degree"
                value={profile.degree}
                onChange={(v) => update("degree", v)}
                placeholder="BTech Computer Science"
              />

              <Field
                label="Current location"
                value={profile.location}
                onChange={(v) => update("location", v)}
                placeholder="City, State"
              />

              <Field
                label="Portfolio URL"
                value={profile.portfolio_url}
                onChange={(v) =>
                  update("portfolio_url", v)
                }
                placeholder="https://..."
              />
            </div>

            <Field
              label="About yourself"
              value={profile.bio}
              onChange={(v) => update("bio", v)}
              multiline
              placeholder="Describe your background..."
            />

            <Field
              label="Technical skills (one per line)"
              value={profile.skills.join("\n")}
              onChange={(v) =>
                update("skills", v.split("\n"))
              }
              multiline
              placeholder={"React\nPython\nTypeScript"}
            />

            <Field
              label="Education"
              value={profile.education.join("\n")}
              onChange={(v) =>
                update("education", v.split("\n"))
              }
              multiline
            />

            <Field
              label="Experience"
              value={profile.experience.join("\n")}
              onChange={(v) =>
                update("experience", v.split("\n"))
              }
              multiline
              placeholder="Internships or professional experience"
            />

            <Field
              label="Projects"
              value={profile.projects.join("\n")}
              onChange={(v) =>
                update("projects", v.split("\n"))
              }
              multiline
              placeholder="Project names and descriptions"
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="GitHub URL"
                value={profile.github_url}
                onChange={(v) =>
                  update("github_url", v)
                }
                placeholder="https://github.com/..."
              />

              <Field
                label="LinkedIn URL"
                value={profile.linkedin_url}
                onChange={(v) =>
                  update("linkedin_url", v)
                }
                placeholder="https://linkedin.com/in/..."
              />
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 2 && (
          <div className="space-y-8">

            <div>
              <h2 className="text-xl font-semibold">
                Set your career preferences
              </h2>

              <p className="mt-2 text-sm text-muted">
                Help us understand what kind of
                opportunities you're looking for.
              </p>
            </div>

            <Options
              label="Preferred roles *"
              options={ROLES}
              selected={profile.preferred_roles}
              onChange={(v) =>
                update("preferred_roles", v)
              }
            />

            <Options
              label="Preferred industries *"
              options={INDUSTRIES}
              selected={profile.preferred_industries}
              onChange={(v) =>
                update("preferred_industries", v)
              }
            />

            <Options
              label="Preferred locations"
              options={LOCATIONS}
              selected={profile.preferred_locations}
              onChange={(v) =>
                update("preferred_locations", v)
              }
            />

            <Options
              label="Preferred work modes"
              options={WORK_MODES}
              selected={profile.preferred_work_modes}
              onChange={(v) =>
                update("preferred_work_modes", v)
              }
            />

            <Field
              label="Other professional interests (one per line)"
              value={profile.interests.join("\n")}
              onChange={(v) =>
                update("interests", v.split("\n"))
              }
              multiline
              placeholder={"Early-stage startups\nOpen source\nAI agents"}
            />
          </div>
        )}

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {error}
          </div>
        )}

        {/* Footer controls */}
        {step > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-6">

            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setError("");
                setStep((current) => current - 1);
              }}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium hover:bg-gray-50"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            {step < 2 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Continue
                <ArrowRight size={17} />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                {saving && (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                )}

                {saving
                  ? "Saving profile..."
                  : editing ? "Save changes" : "Save and discover founders"}

                {!saving && <ArrowRight size={17} />}
              </button>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
