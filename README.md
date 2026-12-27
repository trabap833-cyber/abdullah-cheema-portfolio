# Abdullah Cheema — Portfolio

Personal portfolio website for **Abdullah Cheema** (Vibe Coder & Digital Developer).

## Features
- Dark (default) and Light mode with persistent preference
- Responsive Hero with animated backdrop, availability indicator, and profile photo upload
- About Me, Services (8 offerings), Skills, Filterable Projects (8 initial items), and dedicated Project Details pages with gallery lightbox
- Direct WhatsApp (`https://wa.me/923054337813`) and Email (`trabap833@gmail.com`) contact options
- Contact form powered directly by Firebase Firestore (no external contact API required; honest error handling)
- Owner Admin Dashboard (`/admin`) for projects, services, profile/skills, social links, contact info, and inquiry inbox
- Custom 404 page and Vercel SPA routing (`vercel.json`)

## Connecting Firebase (Optional for Cloud Admin & Contact Inbox)
1. Create a Firebase project and enable **Authentication** (Google and/or Email/Password) and **Cloud Firestore**.
2. Copy `.env.example` to `.env` (or add the variables in Vercel Project Settings -> Environment Variables):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_DATABASE_ID` (optional)
   - `VITE_ADMIN_EMAIL=trabap833@gmail.com`
3. Deploy `firestore.rules` to your Firebase project and review the rules before opening broadly.
4. Sign in at `/admin` and click **Sync Defaults to Cloud** to populate your initial projects and settings in Firestore.

> Never place Firebase Admin SDK credentials or private service-account keys in frontend `VITE_*` variables.

## Deployment (GitHub + Vercel)
1. Push this repository to GitHub.
2. Import the repository into Vercel (Build command: `npm run build`, Output directory: `dist`).
3. Optionally override `VITE_FIREBASE_*` environment variables in Vercel (already wired to `abdullah-cheema-portfolio` by default).
4. `vercel.json` is already configured so `/projects/:slug` and `/admin` resolve properly.
