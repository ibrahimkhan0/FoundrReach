
import api from "./api";

import type {
  FounderMatch,
  MatchListResponse,
} from "../types/matching";

interface MatchFilters {
  q?: string;
  industry?: string;
  startup_id?: number;
  skip?: number;
  limit?: number;
}

export async function getMatches(
  filters: MatchFilters = {}
): Promise<MatchListResponse> {

  const response = await api.get<MatchListResponse>(
    "/matches",
    {
      params: filters,
    }
  );

  return response.data;
}

export async function getFounderMatch(
  id: number
): Promise<FounderMatch> {

  const response = await api.get<FounderMatch>(
    `/matches/${id}`
  );

  return response.data;
}
