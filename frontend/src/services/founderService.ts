
import api from "./api";

import type {
  Founder,
  FounderListResponse,
} from "../types/founder";

interface FounderFilters {
  q?: string;
  industry?: string;
  startup_id?: number;
  skip?: number;
  limit?: number;
}

export async function getFounders(
  filters: FounderFilters = {}
): Promise<FounderListResponse> {
  const response = await api.get<FounderListResponse>(
    "/founders",
    {
      params: filters,
    }
  );

  return response.data;
}

export async function getFounder(
  id: number
): Promise<Founder> {
  const response = await api.get<Founder>(
    `/founders/${id}`
  );

  return response.data;
}
