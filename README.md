<p align="center">
  <img src="assets/readme/hero.svg" alt="Pixel AI — AI-Powered Image Editing SaaS" width="100%" />
</p>

## Overview

**Pixel AI** is a full-stack, credit-metered AI image editing SaaS built for e-commerce sellers, students, bloggers, and developers. Sign in with Google, get **10 free starter credits**, and run one-click edits—AI background removal, smart resize, compression, studio filters, and format conversion—without heavy desktop software or watermarks.

---

## Key Features

- **Google OAuth + JWT Sessions:** Secure server-side Google ID token verification with `httpOnly` cookies (same-origin via Vercel `/api` rewrite).
- **5 Core Image Tools:**
  - **AI Background Removal (2 credits):** Transparent PNG output with checkerboard preview, solid-color swatches, custom color picker, and before/after toggle.
  - **Smart Resize (1 credit):** Custom dimensions, aspect-ratio lock, crop modes (`fit`, `fill`, `scale`), and social presets (Instagram, YouTube, Passport).
  - **Image Compression (1 credit):** Quality slider (`10`–`100`), presets, optional `f_auto`, and original vs. compressed size comparison.
  - **Studio Filters (1 credit):** Grayscale, Sepia, Blur, Sharpen, Brightness, Contrast, Saturation, and non-destructive Vignette.
  - **Format Conversion (1 credit):** Convert between `JPG`, `PNG`, `WebP`, `AVIF`, and `GIF`.
- **Smooth Live Previews & Lightbox:** Downscaled debounced previews (`useSmoothPreview`), shared-element `ImageLightbox` with keyboard navigation, and non-navigating blob/new-tab downloads.
- **Credits & Razorpay Billing (Test Mode):** Atomic reserve-then-refund credit helpers, idempotent payment verification (`findOneAndUpdate`), and raw-body webhook handling.
- **My Library & Profile:** Paginated image history (`20`/page), tool filter chips, safe asset deletion, usage stats, and account deletion.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Framer Motion, React Router 6, Axios, `@react-oauth/google`, `react-compare-slider`, `lucide-react`, `react-hot-toast`, `canvas-confetti` |
| **Backend** | Node.js 20+ (ES Modules), Express 4, Mongoose 8, `helmet`, `cors`, `express-rate-limit`, `express-validator`, `jsonwebtoken`, `cookie-parser`, `multer` |
| **Services** | MongoDB Atlas, Cloudinary, Google OAuth 2.0, Razorpay (Test Mode) |
| **Testing** | Vitest + React Testing Library (`client/`), `node:test` (`server/`) |

---

## Architecture

<p align="center">
  <img src="assets/readme/architecture.svg" alt="Pixel AI System Architecture" width="100%" />
</p>

---

## Folder Structure

```text
Pixel AI/
├── assets/readme/          # README SVG graphics
├── client/                 # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/     # AppShell, Navbar, Sidebar, ImageLightbox, UploadProgress, etc.
│   │   ├── context/        # AuthContext
│   │   ├── hooks/          # useAuth, useSmoothPreview
│   │   ├── pages/          # Landing, Login, Dashboard, Editor, Library, Billing, Profile, NotFound
│   │   ├── services/       # Axios instance (/api)
│   │   └── utils/          # filterConfig, downloadImage, vignette
│   └── vercel.json         # /api rewrite + SPA fallback
├── server/                 # Node.js + Express backend
│   ├── src/
│   │   ├── config/         # db.js, cloudinary.js, razorpay.js
│   │   ├── controllers/    # authController, imageController, paymentController
│   │   ├── middleware/     # auth, credits, upload, error
│   │   ├── models/         # User, Image, Transaction
│   │   ├── routes/         # authRoutes, imageRoutes, paymentRoutes
│   │   └── services/       # backgroundRemoval, cloudinaryTransforms
│   ├── scripts/            # smoke-test.js
│   └── tests/              # node:test unit tests
└── design/                 # DESIGN_SYSTEM.md & Stitch HTML references
```

---

## Setup & Local Development

### Prerequisites
- **Node.js** `>= 20.0.0` and **npm**
- **MongoDB Atlas** cluster, **Google OAuth** Client ID, **Cloudinary** account, and **Razorpay** Test Mode keys

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env   # fill in your credentials
npm install
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env   # fill in VITE_GOOGLE_CLIENT_ID & VITE_RAZORPAY_KEY_ID
npm install
npm run dev
```

### 3. Build & Test
```bash
# Client unit tests & production build
cd client
npm test
npm run build

# Server unit tests & local smoke test (with server running)
cd server
npm test
npm run smoke
```

---

## Author

Built by **[@Abhishek7439](https://github.com/Abhishek7439)**
