import { fetchRemoteContacts, pushRemoteContact } from "./api";
import {
  createContact,
  getFullContact,
  listContacts,
  updateContact,
} from "./db";

// Simple sync: pull remote, push local changes newer than remote copy.
export async function syncContacts() {
  const remote = await fetchRemoteContacts();
  const local = await listContacts();
  const remoteMap = new Map(remote.map((c) => [c.id, c]));

  // Push local contacts absent remotely
  for (const lc of local) {
    const remoteVersion = remoteMap.get(lc.id);
    if (!remoteVersion || lc.updatedAt > (remoteVersion.updatedAt || 0)) {
      const full = await getFullContact(lc.id);
      if (full) await pushRemoteContact(full);
    }
  }
  // Pull remote contacts absent locally
  for (const rc of remote) {
    const localVersion = local.find((c) => c.id === rc.id);
    if (!localVersion) {
      await createContact({
        firstName: rc.firstName,
        lastName: rc.lastName,
        address: rc.address,
        imageUri: rc.imageUri,
        dob: rc.dob,
        anniversary: rc.anniversary,
        emails: [],
        phones: [],
      });
    } else if (rc.updatedAt > localVersion.updatedAt) {
      // Remote newer
      await updateContact(rc.id, {
        firstName: rc.firstName,
        lastName: rc.lastName,
        address: rc.address,
        imageUri: rc.imageUri,
        dob: rc.dob,
        anniversary: rc.anniversary,
        emails: [],
        phones: [],
      });
    }
  }
}
