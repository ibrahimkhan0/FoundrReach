
export interface ResumeParseResponse {
  skills: string[];
  education: string[];
  experience: string[];
  projects: string[];
}

export interface ProfileInput extends ResumeParseResponse {
  name: string;
  headline: string;
  bio: string;
  location: string;

  university: string;
  degree: string;

  interests: string[];

  preferred_roles: string[];
  preferred_industries: string[];
  preferred_locations: string[];
  preferred_work_modes: string[];

  github_url: string;
  linkedin_url: string;
  portfolio_url: string;
}

export interface Profile extends ProfileInput {
  id: number;
  user_id: number;
  onboarding_completed: boolean;
}

export const emptyProfile: ProfileInput = {
  name: "",
  headline: "",
  bio: "",
  location: "",

  university: "",
  degree: "",

  skills: [],
  education: [],
  experience: [],
  projects: [],
  interests: [],

  preferred_roles: [],
  preferred_industries: [],
  preferred_locations: [],
  preferred_work_modes: [],

  github_url: "",
  linkedin_url: "",
  portfolio_url: "",
};
