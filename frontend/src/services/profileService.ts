
import api from "./api";

import type {
  Profile,
  ProfileInput,
  ResumeParseResponse,
} from "../types/profile";

export async function parseResume(
  file: File
): Promise<ResumeParseResponse> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post<ResumeParseResponse>(
    "/profile/parse-resume",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 60000,
    }
  );

  return response.data;
}

export async function getProfile(): Promise<Profile | null> {
  const response = await api.get<Profile | null>(
    "/profile"
  );

  return response.data;
}

export async function saveProfile(
  data: ProfileInput
): Promise<Profile> {
  const response = await api.put<Profile>(
    "/profile",
    data
  );

  return response.data;
}
