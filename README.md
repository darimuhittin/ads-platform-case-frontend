# Ads Platform – Frontend

Web client for a classified ads platform: browse and search listings, filter by category and province, sign up, and post or edit your own ads with photos.

Built with **Next.js 14 (App Router)**, **TypeScript**, **Redux Toolkit + Redux Saga**, **Tailwind CSS 4** and **shadcn/ui**. It talks to the NestJS API in [ads-platform-case-backend](https://github.com/darimuhittin/ads-platform-case-backend).

## Features

- Listing search with category, province and text filters kept in the URL, so filtered pages can be shared and the back button works.
- Listing detail pages with a photo carousel; owners can edit or delete their listings.
- Create and edit forms validated with **zod** + **react-hook-form**, with photo previews (max 5 photos, 5 MB each).
- Registration, email verification, login, and automatic access-token refresh: concurrent 401 responses share a single refresh request.
- Protected pages (`/listings/create`, `/listings/edit/*`, `/my-listings`, `/profile`) redirect to login when signed out.
- Skeleton loading states and toast notifications.

## Structure

```
src/
├── app/            # routes (App Router)
├── components/     # auth, layout, listings, shared, ui (shadcn)
├── hooks/          # useListingForm
├── redux/          # store, slices and sagas per feature (auth, listings, categories, locations)
├── services/       # apiClient (axios + token refresh), navigation helper for sagas
├── schemas/        # zod schemas
├── lib/            # config and helpers
└── types/          # API and entity types
```

Side effects (API calls, navigation) live in sagas; components dispatch actions and read state through selectors.

## Running locally

Start the [backend](https://github.com/darimuhittin/ads-platform-case-backend) first (it listens on port 8000), then:

```bash
cp .env.example .env.local
npm install
npm run dev          # http://localhost:3000
```

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend base URL |

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## Notes

- Tokens are kept in `localStorage` to keep the case simple; a production setup would use httpOnly cookies.
- In development the API returns the email verification token, so registering takes you straight to the verification page instead of waiting for an email.
