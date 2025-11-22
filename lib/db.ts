import * as Crypto from "expo-crypto";
import * as SQLite from "expo-sqlite";
import "react-native-get-random-values";
import { Contact, ContactEmail, ContactPhone, FullContact } from "./types";
// Simple internal event emitter (no Node 'events' dependency)
const listeners = new Set<() => void>();
function emitChange() {
  for (const l of Array.from(listeners)) {
    try {
      l();
    } catch (e) {
      console.warn("DB listener error", e);
    }
  }
}
export const onDBChange = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function uuid() {
  const rnd = (n: number) => Crypto.getRandomValues(new Uint8Array(n));
  const b = rnd(16);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b).map((x) => x.toString(16).padStart(2, "0"));
  return `${hex[0]}${hex[1]}${hex[2]}${hex[3]}-${hex[4]}${hex[5]}-${hex[6]}${hex[7]}-${hex[8]}${hex[9]}-${hex[10]}${hex[11]}${hex[12]}${hex[13]}-${hex[14]}${hex[15]}`;
}

async function getDB() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("contacts.db");
    const db = await dbPromise;
    await db.execAsync("PRAGMA foreign_keys = ON;");
    await db.execAsync(
      "CREATE TABLE IF NOT EXISTS contacts (id TEXT PRIMARY KEY NOT NULL, firstName TEXT, lastName TEXT, address TEXT, imageUri TEXT, dob TEXT, anniversary TEXT, updatedAt INTEGER);"
    );
    await db.execAsync(
      "CREATE TABLE IF NOT EXISTS contact_emails (id TEXT PRIMARY KEY NOT NULL, contactId TEXT, label TEXT, email TEXT, FOREIGN KEY(contactId) REFERENCES contacts(id) ON DELETE CASCADE );"
    );
    await db.execAsync(
      "CREATE TABLE IF NOT EXISTS contact_phones (id TEXT PRIMARY KEY NOT NULL, contactId TEXT, label TEXT, number TEXT, FOREIGN KEY(contactId) REFERENCES contacts(id) ON DELETE CASCADE );"
    );
  }
  return dbPromise;
}

export async function listContacts(
  search?: string,
  sort?: "alpha" | "dob"
): Promise<Contact[]> {
  const db = await getDB();
  let where = "";
  const params: any[] = [];
  if (search) {
    where = "WHERE firstName LIKE ? OR lastName LIKE ?";
    params.push(`%${search}%`, `%${search}%`);
  }
  let orderBy = "ORDER BY updatedAt DESC";
  if (sort === "alpha")
    orderBy =
      "ORDER BY lastName COLLATE NOCASE ASC, firstName COLLATE NOCASE ASC";
  if (sort === "dob") orderBy = "ORDER BY dob ASC";
  const rows = await db.getAllAsync<Contact>(
    `SELECT * FROM contacts ${where} ${orderBy};`,
    params
  );
  return rows;
}

export async function getFullContact(
  id: string
): Promise<FullContact | undefined> {
  const db = await getDB();
  const contact = await db.getFirstAsync<Contact>(
    "SELECT * FROM contacts WHERE id = ?;",
    [id]
  );
  if (!contact) return undefined;
  const emails = await db.getAllAsync<ContactEmail>(
    "SELECT * FROM contact_emails WHERE contactId = ?;",
    [id]
  );
  const phones = await db.getAllAsync<ContactPhone>(
    "SELECT * FROM contact_phones WHERE contactId = ?;",
    [id]
  );
  return { ...contact, emails, phones };
}

export type ContactInput = Omit<Contact, "id" | "updatedAt"> & {
  emails: { label: string; email: string }[];
  phones: { label: string; number: string }[];
};

export async function createContact(input: ContactInput): Promise<string> {
  const db = await getDB();
  const id = uuid();
  const updatedAt = Date.now();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "INSERT INTO contacts (id, firstName, lastName, address, imageUri, dob, anniversary, updatedAt) VALUES (?,?,?,?,?,?,?,?);",
      [
        id,
        input.firstName,
        input.lastName,
        input.address || "",
        input.imageUri || "",
        input.dob || "",
        input.anniversary || "",
        updatedAt,
      ]
    );
    for (const e of input.emails) {
      await db.runAsync(
        "INSERT INTO contact_emails (id, contactId, label, email) VALUES (?,?,?,?);",
        [uuid(), id, e.label, e.email]
      );
    }
    for (const p of input.phones) {
      await db.runAsync(
        "INSERT INTO contact_phones (id, contactId, label, number) VALUES (?,?,?,?);",
        [uuid(), id, p.label, p.number]
      );
    }
  });
  emitChange();
  return id;
}

export async function updateContact(
  id: string,
  input: ContactInput
): Promise<void> {
  const db = await getDB();
  const updatedAt = Date.now();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "UPDATE contacts SET firstName=?, lastName=?, address=?, imageUri=?, dob=?, anniversary=?, updatedAt=? WHERE id=?;",
      [
        input.firstName,
        input.lastName,
        input.address || "",
        input.imageUri || "",
        input.dob || "",
        input.anniversary || "",
        updatedAt,
        id,
      ]
    );
    await db.runAsync("DELETE FROM contact_emails WHERE contactId=?;", [id]);
    await db.runAsync("DELETE FROM contact_phones WHERE contactId=?;", [id]);
    for (const e of input.emails) {
      await db.runAsync(
        "INSERT INTO contact_emails (id, contactId, label, email) VALUES (?,?,?,?);",
        [uuid(), id, e.label, e.email]
      );
    }
    for (const p of input.phones) {
      await db.runAsync(
        "INSERT INTO contact_phones (id, contactId, label, number) VALUES (?,?,?,?);",
        [uuid(), id, p.label, p.number]
      );
    }
  });
  emitChange();
}

export async function deleteContact(id: string): Promise<void> {
  const db = await getDB();
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM contacts WHERE id=?;", [id]);
    await db.runAsync("DELETE FROM contact_emails WHERE contactId=?;", [id]);
    await db.runAsync("DELETE FROM contact_phones WHERE contactId=?;", [id]);
  });
  emitChange();
}

export function subscribeContacts(callback: () => void): () => void {
  return onDBChange(callback);
}
