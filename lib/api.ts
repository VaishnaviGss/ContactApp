// Mock remote API integration. Replace API_BASE with a real endpoint as needed.
import { Contact, FullContact } from "./types";

const API_BASE = "https://example.com/api";

export async function fetchRemoteContacts(): Promise<Contact[]> {
  // Placeholder: return empty list if endpoint not reachable
  try {
    const res = await fetch(`${API_BASE}/contacts`);
    if (!res.ok) return [];
    return (await res.json()) as Contact[];
  } catch {
    return [];
  }
}

export async function pushRemoteContact(
  contact: FullContact
): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/contacts/${contact.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
    });
    return res.ok;
  } catch {
    return false;
  }
}
