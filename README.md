# Kiran Fashions

Responsive editorial website for GitHub Pages. The public site reads shared portfolio photos and customer ratings from Supabase. The owner workroom uses Supabase email/password authentication and row-level security.

## Files

- `index.html`, `style.css`, `portfolio.css` — public site and horizontally scrolling portfolio previews.
- `gallery.html` — full photo gallery, grouped by tailoring category.
- `admin.html`, `admin.css` — owner sign-in and portfolio manager.
- `script.js` — Supabase data access, review summary, uploads and page details.
- `supabase-config.js` — project URL, public publishable key and storage bucket. It contains no owner email.
- `supabase/setup.sql` — database tables, bucket and row-level security policies.
- `assets/` — website images and design references.
- `fonts/` — place a licensed `SwarshDaisy.woff2` (or `.woff`) file here to load the requested display font.

## Finish the Supabase setup

1. In the Supabase dashboard for this project, open **SQL Editor**, paste the contents of `supabase/setup.sql`, and run it. It creates the review and portfolio tables, the public image bucket, and a private owner allowlist.
2. In **Authentication → Users**, make sure both owner accounts exist. Copy their user IDs, then insert both into `public.site_admins` using SQL Editor:

   ```sql
   insert into public.site_admins (user_id) values
     ('FIRST-ACCOUNT-USER-UUID'),
     ('SECOND-ACCOUNT-USER-UUID')
   on conflict (user_id) do nothing;
   ```

   Replace the two placeholders with the actual UUIDs shown in Supabase Authentication → Users. Keep this query and the IDs in Supabase; don’t put them into the public website files.
3. Open `admin.html` on the site, sign in with either allowlisted account, and add a sample work photo. The newest photo for each category appears on the home page; all published photos remain in `gallery.html`.
4. Reviews submitted on the public page are saved to the shared review table and update the summary. The WhatsApp buttons open a ready-to-send tailoring enquiry.
5. Publish the folder to GitHub Pages. For local development, serve this folder from localhost rather than opening the HTML as a `file://` URL.

The publishable key in `supabase-config.js` is designed to appear in browser code. The sign-in page does not contain a prefilled owner email. Supabase checks account IDs against the private owner allowlist. Never place a Supabase secret or service-role key in this static site.

## Font

The stylesheet looks for `fonts/SwarshDaisy.woff2` first and falls back to an elegant system serif. The supplied workspace did not contain the font file; add a properly licensed copy to show its decorative swashes, including the capital F.

The address button opens the supplied Google Maps location in a new tab. WhatsApp opens a prefilled enquiry to the workroom; the customer still presses Send.
