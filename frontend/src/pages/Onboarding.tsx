
import { useQuery } from "@tanstack/react-query";

import {
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import ProfileEditor from "../components/onboarding/ProfileEditor";

import {
  getProfile,
} from "../services/profileService";

export default function Onboarding({
  editing = false,
}: {
  editing?: boolean;
}) {
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle
          size={30}
          className="mx-auto text-red-500"
        />

        <p className="mt-4 text-sm text-red-700">
          Could not load your profile.
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 text-sm font-semibold text-primary"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <ProfileEditor
      key={data?.id ?? "new-profile"}
      initialProfile={data ?? undefined}
      editing={editing && Boolean(data)}
    />
  );
}
