
import api from "./api";

import type {
  Startup,
  StartupListResponse,
} from "../types/startup";

interface StartupFilters {
  q?: string;
  industry?: string;
  location?: string;
  skip?: number;
  limit?: number;
}

export async function getStartups(
  filters: StartupFilters = {}
): Promise<StartupListResponse> {
  const response = await api.get<StartupListResponse>(
    "/startups",
    {
      params: filters,
    }
  );

  return response.data;
}

export async function getStartup(
  id: number
): Promise<Startup> {
  const response = await api.get<Startup>(
    `/startups/${id}`
  );

  return response.data;
}
