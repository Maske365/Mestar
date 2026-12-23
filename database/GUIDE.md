# Meštar

- The website files are at the top level (plain HTML/CSS/JS, no build step)
- `database/schema.sql` tables, security rules, photo storage
- `database/seed.sql` starter specialists; `database/specialists.csv` the same list for Excel/Sheets

Preview now: open `index.html`. It shows the starter list; reviews need the database.

## Publish (menus may be named slightly differently)
1. supabase.com: create a project in an EU region.
2. SQL Editor: run all of `schema.sql`, then all of `seed.sql`.
3. Project Settings > API: copy the project URL and the **anon/publishable** key into `config.js`, plus your contact email. Never use the secret/service_role key.
4. Netlify, Cloudflare Pages or similar: deploy this repository. Add your domain if you have one.
5. Supabase > Authentication > URL Configuration: set Site URL to your web address and add `https://YOUR-DOMAIN/**` to Redirect URLs.
6. Set up custom SMTP (for example Brevo or Resend) under Authentication. Supabase's built-in email is for testing only and allows very few messages, so real customers would not get their links.
7. Make yourself admin: open `https://YOUR-DOMAIN/admin.html`, sign in once, then run in SQL Editor:
   `insert into admins select id from auth.users where email = 'you@example.com';`
8. Test: submit a review with a photo, approve it on `admin.html`, check that the rating appears.

## Before you launch
- Call or email each listed business to confirm the details and tell them they are listed. Under GDPR, sole traders' contacts are personal data, and they must be informed. The entries were collected from web pages and nobody has phoned them.
- Complete `privacy.html` and have a lawyer check it. Add terms of use and a way to report a review.
- Check the name "Meštar" (trademark and domain) before you register it.
- Do not copy listings from other directories.
- Removal request: `update specialists set visible = false where id = ...;`
- Add a specialist: Table Editor > specialists > Insert.

## Message you can send to listed businesses
Poštovani, vaš javno objavljeni poslovni kontakt (izvor: [link]) uvrstili smo u Meštar ([adresa]), besplatni imenik majstora s ocjenama kupaca. Ako želite ispravak ili uklanjanje, odgovorite na ovu poruku. Obavijest o privatnosti: [adresa]/privacy.html
