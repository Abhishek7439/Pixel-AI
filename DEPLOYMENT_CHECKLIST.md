# Pixel AI — Deployment Checklist

## 1. Render (Backend `server/`)
- [ ] Create a new **Web Service** on Render connected to your GitHub repo.
- [ ] Set **Root Directory** to `server`.
- [ ] Set **Build Command** to `npm install`.
- [ ] Set **Start Command** to `npm start` (`node src/server.js`).
- [ ] Add all production environment variables from `server/.env.example` (set `NODE_ENV=production` and `CLIENT_URL=https://your-app.vercel.app`).
- [ ] Whitelist Render outbound IPs (or `0.0.0.0/0` for MVP) in MongoDB Atlas Network Access.
- [ ] Verify `https://your-api.onrender.com/api/health` returns `200` with `db: "connected"`.

## 2. Vercel (Frontend `client/`)
- [ ] Update `client/vercel.json`: replace `RENDER_URL` with your actual Render domain (e.g. `pixel-ai-api.onrender.com`).
- [ ] Import the repo in Vercel with **Root Directory** set to `client`.
- [ ] Set **Build Command** to `npm run build` and **Output Directory** to `dist`.
- [ ] Add `VITE_GOOGLE_CLIENT_ID` and `VITE_RAZORPAY_KEY_ID` in Vercel Environment Variables.
- [ ] Deploy and verify `https://your-app.vercel.app/api/health` proxies cleanly to Render.

## 3. Google OAuth & Razorpay
- [ ] In **Google Cloud Console → Credentials**, add `https://your-app.vercel.app` (and `http://localhost:5173` for dev) to **Authorized JavaScript origins**.
- [ ] In **Razorpay Dashboard (Test Mode) → Webhooks**, add `https://your-api.onrender.com/api/payments/webhook`, subscribe to `payment.captured`, and set `RAZORPAY_WEBHOOK_SECRET` on Render.

## 4. Post-Deploy Smoke Tests
- [ ] Sign in with Google → confirm 10 free credits & `/dashboard` loads.
- [ ] Upload an image → test **Remove BG**, **Resize**, **Compress**, **Filters**, and **Convert**.
- [ ] Complete a Razorpay test payment → confirm credits increase and transaction appears in `/billing`.
- [ ] Delete an image in `/library` and verify `/404` renders on an unknown route.
