
import api from "./api";

import type {
  GenerateEmailInput,
  GeneratedEmail,
  SaveDraftInput,
  EmailDraft,
} from "../types/outreach";

import type {
  TestEmailConfig,
  TestEmailResult,
} from "../types/outreach";

import type { OutreachMessage } from "../types/outreach";

export async function generateEmail(
  input: GenerateEmailInput
): Promise<GeneratedEmail> {

  const response =
    await api.post<GeneratedEmail>(
      "/outreach/generate",
      input
    );

  return response.data;
}


export async function saveDraft(
  input: SaveDraftInput
): Promise<EmailDraft> {

  const response =
    await api.post<EmailDraft>(
      "/outreach/drafts",
      input
    );

  return response.data;
}


export async function getDrafts(): Promise<
  EmailDraft[]
> {

  const response =
    await api.get<EmailDraft[]>(
      "/outreach/drafts"
    );

  return response.data;
}


export async function updateDraft(
  id: number,
  input: SaveDraftInput
): Promise<EmailDraft> {

  const response =
    await api.put<EmailDraft>(
      `/outreach/drafts/${id}`,
      input
    );

  return response.data;
}

export async function getTestEmailConfig():
  Promise<TestEmailConfig> {

  const response =
    await api.get<TestEmailConfig>(
      "/outreach/test-email/config"
    );

  return response.data;
}


export async function sendTestEmail(
  draftId: number
): Promise<TestEmailResult> {

  const response =
    await api.post<TestEmailResult>(
      `/outreach/drafts/${draftId}/send-test`,
      undefined,
      {
        timeout: 120000,
      }
    );

  return response.data;
}

export async function getMessages(): Promise<OutreachMessage[]> {
  const response = await api.get<OutreachMessage[]>(
    "/outreach/messages"
  );

  return response.data;
}


export async function getMessage(
  messageId: number
): Promise<OutreachMessage> {
  const response = await api.get<OutreachMessage>(
    `/outreach/messages/${messageId}`
  );

  return response.data;
}


export async function archiveMessage(
  messageId: number
): Promise<{ id: number; status: string }> {
  const response = await api.post<{
    id: number;
    status: string;
  }>(
    `/outreach/messages/${messageId}/archive`
  );

  return response.data;
}
