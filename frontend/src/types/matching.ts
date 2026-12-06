
import type { Founder } from "./founder";

export interface ScoreBreakdown {
  industry: number;
  skills: number;
  education: number;
  professional_background: number;
  interests: number;
  location: number;
  founder_role: number;
}

export interface FounderMatch extends Founder {
  match_score: number;
  alignment_score: number | null;
  data_coverage: number;

  match_reasons: string[];
  matched_skills: string[];
  matched_industries: string[];
  matched_professional_domains: string[];

  score_breakdown: ScoreBreakdown;
  missing_criteria: string[];
}

export interface MatchListResponse {
  total: number;
  items: FounderMatch[];
}
