
import {
  Users,
  FileText,
  Send,
  MessageCircle,
  ArrowRight,
  Sparkles,
  Upload,
  Building2,
  Clock,
  Target,
} from "lucide-react";

import { Link } from "react-router-dom";
import StatCard from "../components/dashboard/StatCard";

const statistics = [
  {
    title: "Matched Founders",
    value: 0,
    description: "Relevant to your background",
    icon: Users,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Email Drafts",
    value: 0,
    description: "Ready for your review",
    icon: FileText,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Emails Sent",
    value: 0,
    description: "Total outreach sent",
    icon: Send,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Responses",
    value: 0,
    description: "Replies to your outreach",
    icon: MessageCircle,
    color: "bg-emerald-50 text-emerald-600",
  },
];

const gettingStarted = [
  {
    title: "Build your profile",
    description: "Upload your resume and add your skills.",
    icon: Upload,
    path: "/onboarding",
  },
  {
    title: "Explore startups",
    description: "Discover companies aligned with your interests.",
    icon: Building2,
    path: "/startups",
  },
  {
    title: "Connect with founders",
    description: "Find relevant people and personalise outreach.",
    icon: Target,
    path: "/discover",
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome to FoundrReach
        </h1>

        <p className="mt-2 text-sm text-muted">
          Your next opportunity starts with a conversation.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      {/* Onboarding banner */}
      <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />

        <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5" />

        <div className="relative max-w-xl">
          <div className="mb-4 flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
            <Sparkles size={14} />
            Intelligent outreach
          </div>

          <h2 className="text-2xl font-bold">
            Meet the founders who matter.
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-indigo-100">
            Complete your profile to discover Indian
            startup founders who align with your skills,
            interests and career goals.
          </p>

          <Link
            to="/onboarding"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
          >
            Complete your profile
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Recommendations and activity */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <div>
              <h2 className="font-semibold">
                Recommended founders
              </h2>

              <p className="mt-1 text-xs text-muted">
                Personalised matches based on your profile
              </p>
            </div>

            <Link
              to="/discover"
              className="flex items-center gap-1 text-sm font-medium text-primary"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl bg-indigo-50 p-4 text-primary">
              <Users size={28} />
            </div>

            <h3 className="mt-4 font-semibold">
              Your matches will appear here
            </h3>

            <p className="mt-2 max-w-sm text-sm text-muted">
              Add your background so we can recommend
              founders relevant to your career goals.
            </p>

            <Link
              to="/onboarding"
              className="mt-5 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50"
            >
              Get started
            </Link>
          </div>
        </div>

        {/* Activity */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 p-5">
            <h2 className="font-semibold">
              Recent activity
            </h2>

            <p className="mt-1 text-xs text-muted">
              Your latest outreach updates
            </p>
          </div>

          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl bg-gray-100 p-4 text-gray-500">
              <Clock size={26} />
            </div>

            <h3 className="mt-4 text-sm font-semibold">
              No activity yet
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Your outreach activity will appear here
              when you start connecting with founders.
            </p>
          </div>
        </div>
      </section>

      {/* Getting started */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Get started
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {gettingStarted.map((item, index) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                to={item.path}
                className="group rounded-xl border border-gray-200 bg-white p-5 transition-all hover:border-indigo-200 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-lg bg-indigo-50 p-3 text-primary">
                    <Icon size={20} />
                  </div>

                  <span className="text-xs text-muted">
                    STEP 0{index + 1}
                  </span>
                </div>

                <h3 className="mt-4 font-semibold">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm text-muted">
                  {item.description}
                </p>

                <ArrowRight
                  size={18}
                  className="mt-4 text-primary transition-transform group-hover:translate-x-1"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
