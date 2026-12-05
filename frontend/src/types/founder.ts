
import type { Startup } from "./startup";

export interface Founder {
  id: number;
  startup_id: number;

  name: string;
  role: string | null;
  bio: string | null;
  location: string | null;

  photo_url: string | null;
  linkedin_url: string | null;
  personal_website: string | null;

  education: unknown[];
  experience: unknown[];
  skills: string[];
  interests: string[];

  email_status: string | null;

  source_url: string;
  additional_sources: string[];
  last_verified_at: string | null;

  startup: Startup;
}

export interface FounderListResponse {
  total: number;
  items: Founder[];
}
