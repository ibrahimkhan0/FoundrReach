
export type EmailPurpose =
  | "internship"
  | "full_time"
  | "networking";

export type EmailTone =
  | "professional"
  | "friendly"
  | "concise";


export interface GenerateEmailInput {

  founder_id: number;

  purpose: EmailPurpose;

  tone: EmailTone;

  additional_context: string;

  variant: number;
}


export interface PersonalisationItem {

  type: string;

  value: string | string[];
}


export interface PersonalisationContext {

  generator: string;

  purpose: EmailPurpose;

  tone: EmailTone;

  match_reasons: string[];

  context_used: PersonalisationItem[];

  founder_source: string;

  company_source: string;
}


export interface GeneratedEmail {

  founder_id: number;

  subject: string;

  body: string;

  match_score: number;

  personalisation_context: PersonalisationContext;
}


export interface SaveDraftInput {

  founder_id: number;

  subject: string;

  body: string;

  purpose: EmailPurpose;

  tone: EmailTone;
}


export interface EmailDraft {

  id: number;

  founder_id: number;

  subject: string;

  body: string;

  status: string;

  created_at: string;

  updated_at: string;
}

export interface TestEmailConfig {
  enabled: boolean;

  recipient: string | null;

  message: string;
}


export interface TestEmailResult {
  outreach_id: number;

  recipient: string;

  status: string;

  message_id: string;

  sent_at: string;

  message: string;
}

export interface OutreachMessageEvent {
  id: number;
  event_type: string;
  description: string | null;
  created_at: string;
}

export interface OutreachMessage {
  id: number;
  founder_id: number;
  founder_name: string;
  startup_name: string;
  subject: string;
  body: string;
  status: string;
  is_test: boolean;
  recipient_email: string | null;
  purpose: EmailPurpose;
  tone: EmailTone;
  created_at: string;
  updated_at: string;
  sent_at: string | null;
  events: OutreachMessageEvent[];
}

export interface PipelineItem extends OutreachMessage {
  notes: string;
  follow_up_at: string | null;
}

export interface PipelineUpdateInput {
  notes: string;
  follow_up_at: string | null;
}