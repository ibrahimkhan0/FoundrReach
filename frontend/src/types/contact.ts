export interface FounderContact {
  founder_id: number;

  email: string | null;

  email_status: string;

  email_source: string | null;

  email_verified_at: string | null;

  mailbox_verified: boolean;
}


export interface ContactUpdateInput {
  email: string;
  source_url: string;
}


export interface ContactVerification
  extends FounderContact {

  syntax_valid: boolean;

  domain: string | null;

  mx_records: {
    priority: number;
    host: string;
  }[];

  message: string;
}

export interface ContactDiscoveryInput {
  source_url: string;
  text: string;
}


export interface DiscoveredContact {
  email: string;

  source_url: string;

  contact_type: string;

  company_domain_matches: boolean;

  email_status: string;

  mailbox_verified: boolean;

  ownership_verified: boolean;

  message: string;
}


export interface ContactDiscoveryResponse {
  founder_id: number;

  total: number;

  items: DiscoveredContact[];
}

export interface SkippedPage {
  url: string;
  reason: string;
}

export interface WebsiteDiscoveryResponse
  extends ContactDiscoveryResponse {

  scanned_pages: string[];

  skipped_pages: SkippedPage[];
}