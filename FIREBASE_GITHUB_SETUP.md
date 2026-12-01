# Firebase Auth + Firestore + GitHub Storage Setup

This portfolio uses:
1. **Firebase Google Auth** restricted strictly to `syedsame2244@gmail.com`
2. **Cloud Firestore** for instant live updates to Projects, Resume, Home, and About
3. **GitHub Storage** (via `/api/github-upload.ts` on Vercel) for uploaded project screenshots and `resume.pdf`

---

## 1. Firebase Console Setup
1. Create a project in [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Google**.
   - Add your local/live domains (`localhost`, `samxiao.in`, `*.vercel.app`) under **Authentication → Settings → Authorized domains**.
3. Create a **Cloud Firestore** database (Production mode).
4. Paste the rules from `firestore.rules` into **Firestore Database → Rules** and publish:
   - Public `read` for `portfolio/{docId}`
   - `write` allowed **only** when `request.auth.token.email == "syedsame2244@gmail.com"` and `email_verified == true`.
5. Register a Web App in Firebase Project Settings and copy its config into `.env` (locally) and Vercel Environment Variables:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`

---

## 2. GitHub Storage Setup (Vercel Serverless)
1. Create a GitHub Fine-Grained Personal Access Token with **Contents: Read and Write** permission for your asset repository (e.g. `samxiao0/samxaio.fun`).
2. Add these Environment Variables in **Vercel Dashboard → Settings → Environment Variables**:
   - `FIREBASE_WEB_API_KEY` (same value as `VITE_FIREBASE_API_KEY`)
   - `GITHUB_TOKEN` (your GitHub PAT — never prefixed with `VITE_`)
   - `GITHUB_STORAGE_REPO` (e.g. `samxiao0/samxaio.fun`)
   - `GITHUB_STORAGE_BRANCH` (e.g. `main`)

---

## 3. How to Unlock the Hidden Vault (5-Step Treasure Hunt)
There is no visible login link anywhere on the site:
1. **Footer Stamp:** Click the yellow **`SAMXIAO`** badge in the **Footer** **3 times**.
2. **Navbar Crown:** Click the yellow **`SAMXIAO`** logo in the **Navbar** **3 times**.
3. **Audio Cipher:** Tap the yellow **`BGM` / expand** button on the bottom-right **Music dock** **2 times**.
4. **Secret Command:** Open **`⌘K`** (or click the search button in the Navbar), type **`treasure`**, and select **`X Marks the Spot`**.
5. **Vault Lock:** Dial your secret 4-digit cipher (configurable via `VITE_VAULT_PIN`), toggle **`Arm Security Latch`** to `ON`, and click **`Open Owner Vault`** to unlock your dynamic session vault route.
6. Sign in with Google (`syedsame2244@gmail.com`). Any other Google account is automatically rejected and signed out.
7. On first login, click **"Sync Defaults to Firestore"** to populate Firestore with your current site data.
