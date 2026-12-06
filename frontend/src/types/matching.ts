
import type { Founder } from "./founder";

export interface ScoreBreakdown {
  industry: number;
  skills: number;
  education: number;
  interests: number;
  location: number;
  founder_role: number;
}

export interface FounderMatch extends Founder {
  match_score: number;
  match_reasons: string[];
  matched_skills: string[];
  matched_industries: string[];
  score_breakdown: ScoreBreakdown;
}

export interface MatchListResponse {
  total: number;
  items: FounderMatch[];
}
