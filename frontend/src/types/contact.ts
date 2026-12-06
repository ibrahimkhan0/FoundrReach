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