AMAN WEDS NUPUR — ONLINE BUILD

This package uses your exact Aman_Nupur_Groom_Final.html design, including embedded photos,
music, timeline, venue links and countdown. No design or event text was changed.
The online version uses a shared database rather than local demo storage.
The public website cannot be edited by guests. Changes to design require a redeploy.
The public URL is not access-controlled; noindex is a search-engine request,
not a privacy guarantee. Only share the URL with intended guests.

1. Use your separate groom-side Supabase project, amanwedsnupur. If not already created, create a Supabase project at https://supabase.com/dashboard.
   Open SQL Editor > New query. Paste the entire database.sql file and Run.
   Keep the project URL and server-only secret key (or legacy service_role key)
   available in your own dashboard. Do not share them in chat or commit them.
2. Create a private GitHub repository and upload the CONTENTS of this extracted
   folder, keeping public/, api/ and lib/ in their original structure.
   Import the repo in Vercel (https://vercel.com/new), choose Other framework,
   keep the project root at the repository root, and use public as the output
   directory (already set in vercel.json). No build command is required.
3. In Vercel Project Settings > Environment Variables add:
      SUPABASE_URL              (project URL)
      SUPABASE_SERVICE_ROLE_KEY (server-only secret or legacy service_role key)
      WEDDING_ADMIN_PASSWORD    (random unique password, at least 24 characters)
   Apply to Production and deploy/redeploy. Do not use a publishable/anon key
   for the server. Never put secrets in public/index.html or GitHub.
4. Open the production URL. Submit a test blessing from one device and check
   the counter and message from another. The guestbook refreshes every 15 seconds
   while the tab is visible; the count is for visible blessings only.
5. Submit a test RSVP using fake contact details. Open your production URL with
   ?admin=1 appended and sign in with your private admin password. View RSVPs,
   hide/restore/delete blessings, delete RSVPs and export CSVs (100 per page).
   Verify that hiding a blessing reduces the public count, and that RSVPs and
   contact details never appear in the public guestbook. Delete test entries.
6. Share the normal production URL with guests, not the admin URL/password.
   The database has basic per-client submission limits; for large public traffic
   consider additional bot protection and deployment-level rate limiting.

NOT YET LIVE: This package contains code and setup instructions, not a provisioned
Supabase project or Vercel deployment. The online database starts empty; local
preview entries are not migrated. Hosting/database limits and account eligibility
apply. Verify your event details, map links, music rights and cross-device behavior
before sharing the public URL. No actual guest data was used in local testing.
