# Zapiboo

Celebration decorations and experiences in Bangalore, using the existing Next.js design.

Run npm install, npm run dev, npm run build, npm run typecheck, npm run test:unit and npm run test:e2e.

The ten celebration categories and subcategories live in src/lib/family-service-catalog.ts. The initial commercial landing pages live in src/lib/celebration-pages.ts and use /bangalore/[service]. Old /services URLs redirect to the city-first canonical URL. Former vehicle marketplace and selling URLs return HTTP 410; listing APIs and chat code have been removed.

Enquiries use the event_enquiries and event_enquiry_activity tables in the connected Supabase project. Run npm run supabase:connect to populate the ignored .env.local from your CLI login, then restart Next.js. Apply the event migration with the Supabase CLI before submitting enquiries. Existing historical SQL migrations and customer records remain intact; the event application does not read vehicle or pickup tables.

Production hosting must also have NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY set to the same project as .env.local (NEXT_SUPABASE_URL and NEXT_SUPABASE_PUBLISHABLE_KEY are supported aliases). Local environment files are ignored by Git and do not configure Vercel. Redeploy after updating hosting variables, because the browser configuration is embedded at build time. Verify GET /api/keepalive returns HTTP 200 with ok: true. If it returns 503, check the hosting variables and that the event migration is applied to that project. Public enquiry submissions use an anonymous client so stale sign-in cookies cannot block them.

Every public page includes the shared enquiry form. Enquiry CTAs scroll to its first field and preserve the chosen service, option and neighbourhood. Date, budget, email and special requests are optional. POST /api/enquiries validates input and uses a restricted submission function that returns a receipt without exposing customer records. A stable submission identifier prevents duplicates when retrying an uncertain request. Valid enquiries flagged by the spam heuristic are retained for review, rather than silently discarded.

The event administrator workspace at /admin/dashboard includes a searchable and paginated inbox, event calendar, guest-inclusive customer contacts and service library. Records track event date, budget, source page, planning status, internal notes, quote amount and follow-up time. Updates use version checks to avoid overwriting another administrator's changes, and create an activity trail. Archive and restore preserve enquiry history. The inbox refreshes every 15 seconds and on window focus. Event times are shown in India Standard Time.

Only existing administrator accounts can access event records or operational APIs. Anonymous visitors receive a receipt from submission; ordinary signed-in customers cannot read or update the administration tables. Server-only verification credentials are never exposed to the website.

Administrators can permanently delete an enquiry from its detail dialog after confirming its reference and customer name. Deletion also removes its timeline; archive remains available for records that should be retained. DELETE /api/admin/enquiries/[id] checks the administrator session and current record version, and a dedicated row-level policy restricts database deletion to administrators. Apply migration 20261206160000_admin_delete_event_enquiries.sql before using this action.

Run node scripts/verify-event-operations.mjs --live with the production site running on port 3100 for opt-in end-to-end database verification. It creates temporary test accounts and event enquiries, checks public forms, admin operations and access isolation, then removes the fixtures. Normal browser tests mock successful submissions and do not create customer enquiries.

Prices, package inventory, checkout and booking confirmation are not invented. Confirmed bookings remain handled by the team.

Subservice illustrations use separate WebP files for cards (at most 7 KiB) and detail pages (at most 32 KiB). Artwork paths are resolved in src/lib/celebration-options.ts; specialty-page heroes are configured in src/lib/celebration-pages.ts. See docs/service-illustrations.md and docs/service-image-prompts.json for generation and optimization details. Image tests verify unique artwork, transparency, size limits and rendered delivery.
