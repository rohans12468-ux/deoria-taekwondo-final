# Admin portal setup

## 1. Create the tables and access rules

In the Supabase dashboard for **Deoria TKD Web**, open **SQL Editor**, choose a blank query, paste all of `supabase/schema.sql`, and run it. The app's table policies keep photo writes behind the `admin_users` allow-list.

For student profiles, attendance, belt history and performance tables, run `supabase/student-portal.sql` as a second query after `schema.sql`.

For admin-managed photos in the homepage's **About Deoria** slideshow, run `supabase/about-slideshow.sql`. This lets the public homepage read the saved slide list; the admin can replace any of the five slides from the upload form.

## 2. Create the first admin login

In Supabase open **Authentication → Users → Add user** and create the association admin with the email and password they will use at `/admin.html`. Then run this SQL in SQL Editor, replacing the email:

```sql
insert into public.admin_users (user_id)
select id from auth.users
where lower(email) = lower('YOUR_ADMIN_EMAIL')
on conflict (user_id) do nothing;
```

There is no public sign-up form in the portal. A valid Supabase login alone does not grant admin access.

## 3. Set Cloudinary secrets on Netlify

In Netlify, open the site connected to this repository and add these environment variables under **Site configuration → Environment variables**:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `SUPABASE_URL` (same URL as `VITE_SUPABASE_URL`)
- `SUPABASE_PUBLISHABLE_KEY` (same publishable key as `VITE_SUPABASE_PUBLISHABLE_KEY`)
- `VITE_SUPABASE_URL` (used by the built React pages)
- `VITE_SUPABASE_PUBLISHABLE_KEY` (used by the built React pages)

Keep `CLOUDINARY_API_SECRET` server-only. Never add it to a `VITE_` variable or the frontend. Trigger a new deploy after setting the variables.

## 4. Open the portal

After the new Netlify deploy, visit `/admin.html`, sign in with the admin login from step 2, and use **Import existing photos** once. This copies the current gallery URLs and metadata into Supabase so gallery photos become manageable from the portal. New photos upload to Cloudinary and are listed in Supabase.

The **Homepage main cover** upload changes the hero background photo at the top of `index.html`.

In **Students, attendance & progress**, add a student profile using the email they will register with at `/student.html`. Students can create their own login from that page; RLS only returns the profile and records whose email matches their signed-in email. Add attendance, belt promotions and coach feedback from the admin portal.

The local `.env.local` contains only the public project URL and publishable key. For local uploads, run through Netlify Dev after supplying the same server environment values; regular `npm run dev` serves the React UI but not Netlify Functions.
