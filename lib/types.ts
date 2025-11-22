export type ContactEmail = {
  id: string;
  contactId: string;
  label: string;
  email: string;
};
export type ContactPhone = {
  id: string;
  contactId: string;
  label: string;
  number: string;
};
export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  address?: string;
  imageUri?: string;
  dob?: string; // ISO date
  anniversary?: string; // ISO date
  updatedAt: number; // epoch ms
};

export type FullContact = Contact & {
  emails: ContactEmail[];
  phones: ContactPhone[];
};
