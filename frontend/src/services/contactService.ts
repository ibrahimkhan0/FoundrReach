import api from "./api";

import type {
  FounderContact,
  ContactUpdateInput,
  ContactVerification,
} from "../types/contact";
import type {
  ContactDiscoveryInput,
  ContactDiscoveryResponse,
} from "../types/contact";


import type {
  WebsiteDiscoveryResponse,
} from "../types/contact";

export async function getContact(
  founderId: number
): Promise<FounderContact> {

  const response =
    await api.get<FounderContact>(
      `/contacts/${founderId}`
    );

  return response.data;
}


export async function updateContact(
  founderId: number,
  input: ContactUpdateInput
): Promise<ContactVerification> {

  const response =
    await api.put<ContactVerification>(
      `/contacts/${founderId}`,
      input
    );

  return response.data;
}


export async function verifyContact(
  founderId: number
): Promise<ContactVerification> {

  const response =
    await api.post<ContactVerification>(
      `/contacts/${founderId}/verify`
    );

  return response.data;
}


export async function removeContact(
  founderId: number
): Promise<FounderContact> {

  const response =
    await api.delete<FounderContact>(
      `/contacts/${founderId}`
    );

  return response.data;
}

export async function discoverContacts(
  founderId: number,
  input: ContactDiscoveryInput
): Promise<ContactDiscoveryResponse> {

  const response =
    await api.post<ContactDiscoveryResponse>(
      `/contacts/${founderId}/discover`,
      input,
      {
        timeout: 60000,
      }
    );

  return response.data;
}

export async function discoverWebsiteContacts(
  founderId: number
): Promise<WebsiteDiscoveryResponse> {

  const response =
    await api.post<WebsiteDiscoveryResponse>(
      `/contacts/${founderId}/discover-website`,
      undefined,
      {
        timeout: 120000,
      }
    );

  return response.data;
}