
export interface Startup {
  id: number;
  name: string;
  slug: string;

  description: string | null;
  website: string | null;
  domain: string | null;
  logo_url: string | null;

  industry: string | null;
  tags: string[];
  tech_stack: string[];

  location: string | null;
  country: string | null;
  founded_year: number | null;

  employee_range: string | null;
  funding_stage: string | null;
  hiring_status: string | null;
  careers_url: string | null;

  source_url: string;
  source_name: string | null;
  last_verified_at: string | null;
}

export interface StartupListResponse {
  total: number;
  items: Startup[];
}
