<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Pixel AI: one-click AI background removal, smart resize, compression, studio filters, and format conversion.">
</p>

**Pixel AI** is a full-stack, credit-metered AI image editing SaaS built for e-commerce sellers, students, bloggers, and developers. Sign in with Google, get **10 free starter credits**, and run fast one-click edits—without heavy desktop software or watermarks.

<p align="center">
  <img src="./assets/readme/section-features.svg" width="100%" alt="01 Five focused tools, zero clutter.">
</p>

| Tool | What it does | Credits |
| --- | --- | --- |
| **AI Background Removal** | Transparent PNG output with checkerboard preview, solid-color swatches, custom color picker, and before/after toggle | 2 |
| **Smart Resize** | Custom width/height, aspect-ratio lock, crop modes (`fit`, `fill`, `scale`), and social presets (Instagram, YouTube, Passport) | 1 |
| **Image Compression** | Quality slider (`10`–`100`), presets, optional `f_auto`, and original vs. compressed size comparison | 1 |
| **Studio Filters** | Grayscale, Sepia, Blur, Sharpen, Brightness, Contrast, Saturation, and non-destructive radial Vignette | 1 |
| **Format Conversion** | Convert between `JPG`, `PNG`, `WebP`, `AVIF`, and `GIF` | 1 |

Additional built-in capabilities:

- **Smooth Live Previews & Lightbox:** Downscaled debounced previews (`useSmoothPreview`), shared-element `ImageLightbox` with keyboard navigation, and non-navigating blob/new-tab downloads.
- **Atomic Credits & Razorpay (Test Mode):** Reserve-then-refund credit helpers, idempotent payment verification (`findOneAndUpdate`), and raw-body webhook handling.
- **My Library & Profile:** Paginated image history (`20`/page), tool filter chips, safe asset deletion, usage stats, and account deletion.

<p align="center">
  <img src="./assets/readme/section-architecture.svg" width="100%" alt="02 Same-origin auth, atomic credits, and fast CDN transforms.">
</p>

<p align="center">
  <img src="./assets/readme/architecture.svg" width="100%" alt="Pixel AI system architecture: React + Vite on Vercel, Express API on Render, MongoDB Atlas, Cloudinary, Razorpay, and Google OAuth.">
</p>

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Framer Motion, React Router 6, Axios, `@react-oauth/google`, `react-compare-slider`, `lucide-react`, `react-hot-toast`, `canvas-confetti` |
| **Backend** | Node.js 20+ (ES Modules), Express 4, Mongoose 8, `helmet`, `cors`, `express-rate-limit`, `express-validator`, `jsonwebtoken`, `cookie-parser`, `multer` |
| **Services** | MongoDB Atlas, Cloudinary, Google OAuth 2.0, Razorpay (Test Mode) |
| **Testing** | Vitest + React Testing Library (`client/`), `node:test` (`server/`) |

<p align="center">
  <img src="./assets/readme/section-setup.svg" width="100%" alt="03 Run Pixel AI locally in minutes.">
</p>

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

Built by **[@Abhishek7439](https://github.com/Abhishek7439)**
