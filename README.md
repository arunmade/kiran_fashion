# Kiran Fashions

Responsive editorial website for GitHub Pages. The public site reads shared portfolio photos and customer ratings from Supabase. The owner workroom uses Supabase email/password authentication and row-level security.

## Files

- `index.html`, `style.css`, `portfolio.css` — public site.
- `admin.html`, `admin.css` — owner sign-in and portfolio manager.
- `script.js` — Supabase data access, review summary, uploads and page details.
- `supabase-config.js` — project URL, public publishable key, owner email and storage bucket.
- `supabase/setup.sql` — database tables, bucket and row-level security policies.
- `assets/` — website images and design references.
- `fonts/` — place a licensed `SwarshDaisy.woff2` (or `.woff`) file here to load the requested display font.

## Finish the Supabase setup

1. In the Supabase dashboard for this project, open **SQL Editor**, paste the contents of `supabase/setup.sql`, and run it. It creates the review and portfolio tables, the public image bucket, and policies that restrict portfolio changes to `madearun20@gmail.com`.
2. In **Authentication → Users**, create or invite `madearun20@gmail.com` and set a password for that account. Do not put the password in this project.
3. Open `admin.html` on the site, sign in with that account, and add a sample work photo. It should appear in the public portfolio. Reviews submitted on the public page are saved to the shared review table and update the summary.
4. Publish the folder to GitHub Pages. For local development, serve this folder from localhost rather than opening the HTML as a `file://` URL.

The publishable key in `supabase-config.js` is designed to appear in browser code. The SQL row-level security policies enforce access. Never place a Supabase secret or service-role key in this static site.

## Font

The stylesheet looks for `fonts/SwarshDaisy.woff2` first and falls back to an elegant system serif. The supplied workspace did not contain the font file; add a properly licensed copy to show its decorative swashes, including the capital F.

The address button opens the supplied Google Maps location in a new tab.
