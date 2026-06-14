# Deployment Plan

This document outlines the step-by-step process for deploying the Splitwise clone to a production environment. Since the application uses React, Vite, and Supabase, we recommend deploying the frontend to **Vercel** or **Netlify**, as they offer seamless GitHub integration and excellent Vite support.

## Phase 1: Git and GitHub Setup

Before deploying, the code needs to be pushed to a GitHub repository.

1. **Initialize Git (if not already done)**:
   - Run `git init` in the project root.
   - Create a `.gitignore` file (Vite generates one by default) ensuring `node_modules` and `.env` are excluded.
2. **Commit the Code**:
   - Run `git add .` to stage all files.
   - Run `git commit -m "Initial commit"` to commit the codebase.
3. **Push to GitHub**:
   - Create a new repository on GitHub.
   - Link the local repository to GitHub: `git remote add origin <repo-url>`.
   - Push the code: `git push -u origin main`.

## Phase 2: Environment Variables

Your app relies on environment variables for Supabase and Groq. You need to ensure these are available in your deployment environment.

> [!WARNING]
> Never commit your `.env` file to GitHub. Your API keys will be injected directly into the hosting provider's dashboard.

Required variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_GROQ_API_KEY` (if you are using the AI features)

## Phase 3: Hosting the Frontend (Vercel/Netlify)

We recommend using Vercel for the easiest React/Vite deployment.

1. **Connect GitHub to Vercel**:
   - Go to [Vercel](https://vercel.com/) and click "Add New Project".
   - Import the GitHub repository you just created.
2. **Configure Build Settings**:
   - Framework Preset: Vercel will auto-detect **Vite**.
   - Build Command: `npm run build` (default).
   - Output Directory: `dist` (default).
3. **Add Environment Variables**:
   - In the Vercel project setup, copy and paste your environment variables from your local `.env` file into the Environment Variables section.
4. **Deploy**:
   - Click "Deploy". Vercel will build and host your site, generating a production URL (e.g., `https://your-app.vercel.app`).

## Phase 4: Supabase Production Configuration

Once you have your production URL, you must update Supabase to recognize it.

> [!IMPORTANT]  
> If you skip this step, users will not be able to log in on the production site, as Supabase will block the authentication redirects.

1. **Update Site URL**:
   - Go to the [Supabase Dashboard](https://supabase.com/dashboard).
   - Navigate to **Authentication > URL Configuration**.
   - Change the **Site URL** from `http://localhost:5173` to your new production URL (e.g., `https://your-app.vercel.app`).
2. **Add Redirect URIs (if needed)**:
   - If you use social logins or specific redirect flows, ensure your production URL is listed under "Redirect URLs" in the same menu.
