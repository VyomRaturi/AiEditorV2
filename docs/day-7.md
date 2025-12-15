# **Day 7: Deployment on Vercel**

## **Goal**

Deploy the AI Editor V2 to Vercel for production use. Configure environment variables, optimize build settings, and ensure smooth deployment pipeline.

## **Vercel Deployment Overview**

Vercel is a cloud platform optimized for deploying modern web applications. It provides:

- Automatic deployments on git push
- Environment variable management
- Edge Functions and middleware
- Analytics and performance monitoring
- Free tier with generous limits (suitable for this project)


## **Prerequisites**

- GitHub account with repository access
- Vercel account (free tier available)
- Repository pushed to GitHub (public or private)
- Google AI Studio API key (VITE_GEMINI_API_KEY)


## **Step 1: Prepare Your Repository**

### 1.1) Ensure Git is Initialized and Pushed

```bash
# Verify git is set up
git status

# Add all files
git add .

# Commit changes
git commit -m "Day 7: Final deployment preparation"

# Push to GitHub (replace main with your default branch)
git push origin day7
```

### 1.2) Verify Project Structure

Ensure these key files exist in the root:

- `package.json` ✓
- `vite.config.js` ✓
- `index.html` ✓
- `.env.local` (local only; don't commit)
- `src/` directory with all components ✓

### 1.3) Test Build Locally

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Check build output
ls -la dist/
```

Expected output: `dist/` folder with `index.html`, `js/`, `css/` subdirectories.

### 1.4) Add Vercel Configuration File

Create `vercel.json` in the project root:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

**Purpose:** This configuration is critical for single-page applications (SPAs). It tells Vercel to route all incoming requests to `index.html`, allowing React to handle routing client-side. Without this, direct URL access to routes (e.g., `/editor`) will return 404 errors.

**Why it's needed:**

- Your app is a React SPA with client-side routing
- Without this rewrite, Vercel tries to find physical files matching the URL path
- The rewrite ensures `index.html` is always served, and React Router handles the rest

**Commit this file:**

```bash
git add vercel.json
git commit -m "Add Vercel SPA routing configuration"
```

## **Step 2: Create Vercel Account**

1. Go to https://vercel.com/signup
2. Sign up with GitHub (recommended for seamless integration)
3. Authorize Vercel to access your GitHub account
4. Confirm email if needed

## **Step 3: Import Project to Vercel**

### 3.1) Verify Files Before Import

Before importing, ensure these key files are committed and pushed to GitHub:

- `vercel.json` ✓ (SPA routing configuration)
- `package.json` ✓
- `vite.config.js` ✓
- `index.html` ✓
- All source code in `src/` ✓

Check status:

```bash
git status
```

All files should be committed.

### 3.2) Import from Git

1. Log in to Vercel dashboard: https://vercel.com/dashboard
2. Click "Add New..." → "Project"
3. Select "Import Git Repository"
4. Search for your repository (e.g., `AiEditorV2`)
5. Click "Import"

**Note:** You may need to authorize Vercel to access repositories if not done during signup. For providing access you may need to go to your GitHub settings → Applications → Authorized OAuth Apps → Vercel → Configure → Select repositories.

### 3.3) Configure Project

**Project Name:** Keep default or customize (e.g., `ai-editor-v2`)

**Framework Preset:** Select "Vite" (or let Vercel auto-detect)

**Build and Output Settings:**

- Framework: Vite
- Build Command: `npm run build` (should be auto-filled)
- Output Directory: `dist` (should be auto-filled)
- Install Command: `npm install` (default)

**Important:** Vercel will automatically detect `vercel.json` and apply the routing rules. No additional configuration needed for SPA rewrites.

## **Step 4: Environment Variables**

### 4.1) Add API Key to Vercel

1. In the import dialog, scroll to "Environment Variables"
2. Add variable:
   - **Name:** `VITE_GEMINI_API_KEY`
   - **Value:** Your Google AI Studio API key
3. Click "Add" to confirm

Alternatively, after deployment:

1. Go to project settings
2. Select "Environment Variables"
3. Add new variable with name and value
4. Redeploy to apply changes

### 4.2) Important Notes

- **Never commit `.env.local`** to git (add to `.gitignore` if not already there)
- Vercel environment variables are accessible at build time for Vite (via `import.meta.env`)
- Secret variables are hidden from logs but visible in project settings


## **Step 5: Deploy**

### 5.1) Deploy from Vercel Dashboard

After configuring environment variables:

1. Click "Deploy" button
2. Wait for build to complete (usually 2–5 minutes)
3. Watch the deployment logs for errors

**Deployment URL:** Vercel provides a unique URL (e.g., `https://ai-editor-v2.vercel.app`)

### 5.2) What Happens During Deployment

1. **Install:** Vercel runs `npm install` to fetch dependencies
2. **Build:** Runs `npm run build` to generate optimized `dist/` folder
3. **Upload:** Pushes `dist/` to Vercel's edge network
4. **Live:** Your app is live at the provided URL

### 5.3) Check Build Logs

If deployment fails:

1. Click "Deployments" tab
2. Select the failed deployment
3. Scroll to "Build Logs" to see errors
4. Common issues:
   - Missing environment variables
   - Dependency conflicts
   - Build script errors

## **Resources**

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Deployment Guide](https://vite.dev/guide/deployment.html)
- [Environment Variables in Vercel](https://vercel.com/docs/concepts/projects/environment-variables)
- [Google GenAI Setup](https://ai.google.dev/setup)
- [React Deployment Best Practices](https://react.dev/learn/start-a-new-react-project#production-toolchain)


**Day 7 Complete!** Your AI Editor is live on the internet. Share the link and gather feedback for future improvements.