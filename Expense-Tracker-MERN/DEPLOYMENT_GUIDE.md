# CoinKeeper LK – Production Deployment Guide (Render + MongoDB Atlas + Android)

This guide covers deploying the **CoinKeeper LK** Node.js/Express backend (`Expense-Tracker-MERN/server`) to **Render**, configuring **MongoDB Atlas**, rebuilding the React + Vite frontend (`Expense-Tracker-MERN/client`) against the live HTTPS API, and building/testing the Capacitor Android binaries (`lk.coinkeeper.app`).

> [!IMPORTANT]
> Never commit `.env`, `.env.production`, `keystore.properties`, `*.jks`, or `local.properties` to GitHub. All sensitive credentials must be configured directly inside the Render Dashboard, MongoDB Atlas, or local untracked files.

---

## 1. GitHub Preparation

1. Verify that secrets and generated signing/build files are ignored before pushing:
   ```bash
   git status
   git check-ignore -v Expense-Tracker-MERN/server/.env Expense-Tracker-MERN/client/.env Expense-Tracker-MERN/client/android/keystore.properties Expense-Tracker-MERN/client/android/app/coinkeeper-release.jks Expense-Tracker-MERN/client/android/local.properties
   ```
   Confirm none of those files appear under `Changes to be committed` or `Untracked files`.
2. Notice the unused raw image folder `Expense-Tracker-MERN/client/pO/` (if already copied into `client/public/assets/illustrations/`). Before pushing to GitHub, avoid duplicating large unreferenced image assets if keeping repository size small.
3. Commit and push your clean source branch to your GitHub repository:
   ```bash
   git add -A
   git commit -m "chore: prepare CoinKeeper LK backend and mobile build for production deployment"
   git push origin main
   ```

---

## 2. Render Web Service Creation

1. Sign in to [Render](https://dashboard.render.com/) and click **New + -> Web Service**.
2. Connect your GitHub account and select your CoinKeeper LK repository.
3. Configure the Web Service settings:
   - **Name:** e.g. `coinkeeper-lk-api` (or any unique name)
   - **Region:** Choose the closest region (e.g., Singapore)
   - **Branch:** `main`
   - **Root Directory:**
     - If your GitHub repo root is `Expense Tracker/`, set **`Expense-Tracker-MERN/server`**
     - If your GitHub repo root is `Expense-Tracker-MERN/`, set **`server`**
   - **Runtime:** `Node` (Node 20+ per `server/package.json` `engines`)
   - **Build Command:** `npm ci`
   - **Start Command:** `npm start` (runs `node server.js`)
   - **Health Check Path:** `/api/health`
   - **Instance Type:** Starter or Free (note: Render Free instances sleep after 15 minutes of inactivity and use an ephemeral filesystem)

> [!WARNING]
> **Profile Picture Storage Note:** `server/middleware/uploadMiddleware.js` stores uploaded user avatars on disk (`/uploads/avatars` by default). Render Free services wipe local disk on restart/redeploy. On a paid Render plan, attach a **Persistent Disk** (e.g. mount path `/var/data/uploads`) and set `UPLOADS_DIR=/var/data/uploads` so avatars survive deployments.

---

## 3. Environment Variable Configuration (Render Dashboard)

In your Render Web Service, open **Environment -> Add Environment Variable** and add the following keys (matching `server/.env.example`):

### Required Variables
| Variable | Value / Guidance |
| :--- | :--- |
| `NODE_ENV` | `production` (required: disables dev-only `/api/auth/demo-login`, tightens CORS to allowed origins, hides stack traces) |
| `MONGO_URI` | Your MongoDB Atlas connection string (`mongodb+srv://...`) |
| `JWT_SECRET` | A strong random secret (at least 32+ random characters; generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `CLIENT_URL` | Your deployed web frontend URL (e.g., Vercel URL, without trailing slash; Capacitor mobile origins `https://localhost`, `capacitor://localhost`, `http://localhost`, `ionic://localhost` are already permitted automatically) |
| `SERVER_PUBLIC_URL` | Your Render Web Service HTTPS URL (e.g. `https://<your-render-service>.onrender.com`; used for PayHere `notify_url`) |

### Optional / Feature Variables
| Variable | When Needed |
| :--- | :--- |
| `CORS_ALLOWED_ORIGINS` | Additional comma-separated HTTPS frontend domains if hosting multiple domains |
| `UPLOADS_DIR` | Mount path if using a Render Persistent Disk (e.g. `/var/data/uploads`) |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail + App Password for registration verification codes, password reset emails, and billing receipts |
| `SUPPORT_EMAIL` | Support contact address shown in emails/billing config |
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID for Google Sign-In verification |
| `APPLE_CLIENT_ID` | Apple Service ID / Bundle ID for Apple Sign-In verification |
| `ADMIN_EMAILS` | Comma-separated admin account emails |
| `LEGAL_TERMS_VERSION`, `LEGAL_PRIVACY_VERSION` | Legal consent version tags (e.g. `2026-12-19`) |
| `PLAN_PRO_MONTHLY_LKR`, `PLAN_PRO_YEARLY_LKR`, `PLAN_PRO_TRIAL_DAYS` | Pro plan pricing/trial config |
| `PLAN_PREMIUM_MONTHLY_LKR`, `PLAN_PREMIUM_YEARLY_LKR`, `PLAN_PREMIUM_TRIAL_DAYS` | Premium plan pricing/trial config |
| `PAYHERE_MERCHANT_ID`, `PAYHERE_MERCHANT_SECRET`, `PAYHERE_SANDBOX` | PayHere gateway credentials (`PAYHERE_SANDBOX=true` for Sandbox or `false` for Live) |
| `PAYHERE_NOTIFY_URL` | Defaults automatically to `<SERVER_PUBLIC_URL>/api/billing/payhere-notify` (or `RENDER_EXTERNAL_URL`) |
| `PAYHERE_RETURN_URL`, `PAYHERE_CANCEL_URL` | Defaults automatically to `<primary CLIENT_URL>/payment/status` and `<primary CLIENT_URL>/payment/cancelled` |

> [!NOTE]
> `PORT` is injected automatically by Render (`process.env.PORT`); do not hardcode `PORT=5000` on Render unless required.

---

## 4. MongoDB Atlas Configuration

1. Sign in to **MongoDB Atlas** and open your cluster project.
2. Under **Security -> Database Access**, verify your database user has `readWrite` permissions on your CoinKeeper database and rotate any test password if needed.
3. Under **Security -> Network Access**:
   - **Recommended for Render:** Add Render's static outbound IP addresses (available in your Render service's **Connect -> Outbound** panel) to the IP Access List.
   - **Temporary fallback if dynamic IPs are used (Free tier):** Allow `0.0.0.0/0` only while enforcing strong random database passwords and TLS (`mongodb+srv://`).
4. Copy the SRV connection string (`mongodb+srv://<username>:<password>@<cluster-host>/<dbName>?retryWrites=true&w=majority`) into Render's `MONGO_URI` variable (URL-encode special characters in the password if needed).

---

## 5. Backend Deployment

1. Click **Create Web Service** (or **Manual Deploy -> Deploy latest commit**).
2. Watch the Render deploy logs and verify:
   - `npm ci` installs cleanly without missing modules.
   - Server prints `MongoDB Connected successfully: ...` and `Server running on port ...`.
3. Test your live Render backend in a browser or terminal:
   ```text
   GET https://<your-render-service>.onrender.com/api/health
   ```
   Confirm HTTP `200` with JSON showing `"status": "success"` and `"database": "connected"`.

---

## 6. Production API URL Setup (Frontend & Mobile)

The frontend resolves its backend base URL in `client/src/native/platform.js` (`VITE_API_URL` takes highest priority, falling back to `VITE_API_BASE_URL`, with `http://localhost:5000/api` restricted strictly to development mode).

1. Inside `Expense-Tracker-MERN/client/`, create a local untracked `.env.production` file (using `.env.production.example` as a template):
   ```env
   VITE_API_URL=https://<your-render-service>.onrender.com/api
   VITE_GOOGLE_CLIENT_ID=<your-google-client-id-if-enabled>
   VITE_APPLE_CLIENT_ID=<your-apple-client-id-if-enabled>
   ```
   - Keeping `client/.env` for local development (`VITE_API_URL=http://localhost:5000/api`) and `.env.production` for builds lets `npm run dev` keep hitting your local server while `npm run build` automatically targets your deployed HTTPS Render API.
   - If you also deploy the React web client (e.g., Vercel or Render Static Site), add the same `VITE_API_URL` variable in that hosting provider's environment settings and set `CLIENT_URL` on the backend Render service to that web domain.

---

## 7. Frontend Rebuild

From `Expense-Tracker-MERN/client`, build the production bundle with `VITE_API_URL` active:

```powershell
cd "Expense-Tracker-MERN\client"
npm run build
```

Verify zero `localhost:5000` API endpoints remain in `dist/assets/*.js`:

```powershell
Get-ChildItem dist\assets -Filter *.js | Select-String -Pattern "localhost:5000"
```

That command should return no matches.

---

## 8. Capacitor Android Synchronization

Sync the updated `dist/` bundle into the Android native project (`lk.coinkeeper.app`):

```powershell
cd "Expense-Tracker-MERN\client"
npx cap sync android
```

Confirm Capacitor reports all 11 Android plugins updated cleanly with zero errors.

---

## 9. Release APK Generation

Before building Play / distribution binaries, verify `client/android/keystore.properties` and `client/android/app/coinkeeper-release.jks` exist (keep a secure backup outside the project). Note: **AGP 9.4.1 / Gradle 9.8.2 requires JDK 21** (Android Studio JBR).

```powershell
cd "Expense-Tracker-MERN\client\android"
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "C:\Users\suraj\AppData\Local\Android\Sdk"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
.\gradlew.bat assembleDebug assembleRelease --no-daemon
```

Generated APK locations:
- **Debug APK:** `Expense-Tracker-MERN/client/android/app/build/outputs/apk/debug/app-debug.apk`
- **Signed Release APK:** `Expense-Tracker-MERN/client/android/app/build/outputs/apk/release/app-release.apk`

Optional signature check:
```powershell
& "$env:ANDROID_HOME\build-tools\36.1.0\apksigner.bat" verify --print-certs "app\build\outputs\apk\release\app-release.apk"
```

---

## 10. Release AAB Generation (Google Play Store)

Build the signed Android App Bundle (`.aab`) using the same JDK 21 environment:

```powershell
cd "Expense-Tracker-MERN\client\android"
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "C:\Users\suraj\AppData\Local\Android\Sdk"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
.\gradlew.bat bundleRelease --no-daemon
```

Generated Play Store bundle:
- **Signed Release AAB:** `Expense-Tracker-MERN/client/android/app/build/outputs/bundle/release/app-release.aab`

Note: `.aab` files cannot be installed directly on a phone via tap-to-install; upload `app-release.aab` to **Google Play Console** (Testing / Production track).

---

## 11. Android Phone Testing

### A. Testing Against the Deployed Render Backend (Recommended)
1. Install **`app-release.apk`** (recommended for real-device production verification, or `app-debug.apk` for WebView debugging via `chrome://inspect`) onto your Android phone:
   - Copy `app-release.apk` to your phone and open it to install (enable *Install unknown apps* if prompted), **OR**
   - Install over USB with ADB (`adb install -r "Expense-Tracker-MERN\client\android\app\build\outputs\apk\release\app-release.apk"`).
2. Verify on the phone (on cellular data or Wi-Fi):
   - `/api/health` is reachable and registration/login succeeds cleanly against MongoDB Atlas.
   - Transactions, expenses, income, budgets, goals, notifications, analytics charts, camera avatar upload, and biometric lock work end-to-end.
   - Data added on the Android phone appears immediately when signing into the same account on desktop/web.

### B. Testing Locally Before Cloud Deployment (Optional USB Shortcut)
If you want to test `app-debug.apk` on a phone plugged into your Windows PC before deploying to Render:
1. Run `npm run dev` inside `Expense-Tracker-MERN\server`.
2. Connect your phone via USB with **USB Debugging** enabled and run:
   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" reverse tcp:5000 tcp:5000
   ```
   (This forwards `http://localhost:5000` on the phone directly to port `5000` on your PC so your existing local APK connects without a cloud deploy.)
