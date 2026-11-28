# InternMatch Auth UI

A minimal Next.js + TailwindCSS experience to handle Supabase-powered login, signup, and protected dashboard routes for InternMatch AI.

## Getting Started

1. **Install dependencies**

```bash
cd webapp
npm install
```

2. **Configure Supabase**

Create a `.env.local` file and add your Supabase project keys (public values only):

```
NEXT_PUBLIC_SUPABASE_URL=https://xyufbnruajueskjgyysu.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...piD_4U8
NEXT_PUBLIC_API_URL=http://localhost:8000
```

3. **Run the dev server**

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Project Structure

- `app/(auth)/login` – Email/password login form plus Google OAuth button
- `app/(auth)/signup` – Signup with confirm-password validation
- `app/dashboard` – Protected route with logout CTA
- `lib/supabaseClient` – Supabase browser client
- `lib/auth-guard` – Session guard hook used by protected pages

## Notes

- Supabase sessions persist automatically thanks to `persistSession`.
- Redirects ensure authenticated users skip auth screens and land on `/dashboard`.
- Toast notifications surface success/error states (provided by `react-hot-toast`).

