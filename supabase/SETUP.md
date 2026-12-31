# Admin portal setup

## 1. Create the tables and access rules

In the Supabase dashboard for **Deoria TKD Web**, open **SQL Editor**, choose a blank query, paste all of `supabase/schema.sql`, and run it. The app's table policies keep photo writes behind the `admin_users` allow-list.

For student profiles, attendance, belt history and performance tables, run `supabase/student-portal.sql` as a second query after `schema.sql`.

For student self-registration and the admin approval queue, run `supabase/student-approvals.sql` after `student-portal.sql`.

For admin-managed YouTube and Instagram videos, run `supabase/video-library.sql` after `schema.sql`. It creates the video table and imports the six videos that are currently hard-coded on the Videos page.

For admin-managed photos in the homepage's **About Deoria** slideshow, run `supabase/about-slideshow.sql`. This lets the public homepage read the saved slide list; the admin can replace any of the five slides from the upload form.

For the admin-managed homepage **Association Highlights** carousel, run `supabase/homepage-gallery.sql`. It updates the public read policy for the carousel's saved slide list.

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

After the new Netlify deploy, visit `/admin.html` and sign in with the admin login from step 2. Use **Import existing photos** once to copy the current gallery URLs and metadata into Supabase. New photos upload to Cloudinary and are listed in Supabase. Use **Manage videos** to add, edit, hide, or remove YouTube and public Instagram links. Instagram must allow embedding; the Videos page also keeps an **Open on Instagram** link as a fallback.

The **Homepage main cover** upload changes the hero background photo at the top of `index.html`.

Students can register at `/student.html` with their name, email and password. They must confirm their email and wait for an admin to approve their request. In **Students, attendance & progress**, review the **Pending student registrations** list and approve or reject each request. Approval creates the student profile; it never exposes or stores the student's password. Admins can still add a student profile directly from this section. RLS only returns each student profile and records to the matching signed-in email. Add attendance, belt promotions and coach feedback from the admin portal.

The local `.env.local` contains only the public project URL and publishable key. For local uploads, run through Netlify Dev after supplying the same server environment values; regular `npm run dev` serves the React UI but not Netlify Functions.
