# ContactApp (Expo Router + Offline Contacts)

An offline-first Contacts application built with Expo SDK 54, Expo Router, SQLite, TanStack Query, and local push notifications. Supports CRUD, search, sort, deep linking, sharing, and manual sync with a mock remote API.

## Features

- CRUD: Create, view, edit, delete contacts with multiple emails & phone numbers.
- Offline storage: SQLite (`lib/db.ts`) with lightweight sync layer (`lib/sync.ts`).
- Deep Linking: Scheme `contactapp://` opens specific contact (e.g. `contactapp://contacts/123`).
- Share: Share a contact's details + deep link via the system Share sheet.
- Image: Pick from gallery or capture using camera.
- Local Notifications: Triggered on Call or Message actions.
- Search & Sort: Filter contacts, toggle sort A–Z or by DOB.
- Manual Sync: "Sync" button reconciles local and mock remote (stub).

## Getting Started

```bash
npm install
npx expo start
```

Press `w`, `a`, or `i` to open Web, Android, or iOS.

## Project Structure Highlights

| Path                         | Purpose                                         |
| ---------------------------- | ----------------------------------------------- |
| `lib/db.ts`                  | SQLite initialization & CRUD operations         |
| `lib/types.ts`               | Shared TypeScript models                        |
| `lib/sync.ts`                | Simple two-way sync logic (stub remote)         |
| `lib/api.ts`                 | Mock remote API calls (replace base URL)        |
| `lib/notifications.ts`       | Local notification helpers                      |
| `lib/queryClient.ts`         | TanStack Query client configuration             |
| `app/_layout.tsx`            | Root layout with providers & route registration |
| `app/(tabs)/contacts.tsx`    | Contacts list (search/sort/sync)                |
| `app/contacts/new.tsx`       | New contact form                                |
| `app/contacts/[id].tsx`      | Contact detail (share/call/message/delete)      |
| `app/contacts/edit/[id].tsx` | Edit contact form                               |

## Deep Linking

Scheme is set to `contactapp`. Example link:

```
contactapp://contacts/<CONTACT_ID>
```

On Android, intent filters are configured in `app.json` to open the app when such a URL is tapped.

## Notifications

Permissions are requested at app start (`initNotifications`). Actions:

- Call: Schedules a notification "Calling <Name>...".
- Message: Schedules a notification containing message text.

## Sync Logic

`Sync` button pulls remote contacts and pushes local changes. Remote API is a stub; replace `API_BASE` in `lib/api.ts` with a real service to enable actual sync.

## Extending

- Add validation for email/phone fields before saving.
- Add avatar upload to remote server in `pushRemoteContact`.
- Implement background sync (AppState listener + interval).

## Scripts

```bash
npm run android
npm run ios
npm run web
```

## License

Internal/demo use only. Replace or add a license as needed.
