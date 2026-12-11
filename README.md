<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Pixel AI — One-click AI background removal, smart resize, compression, studio filters, and format conversion." />
</p>

**Pixel AI** is a full-stack, credit-metered AI image editing SaaS built for e-commerce sellers, students, bloggers, and developers. Sign in with Google, receive **10 free starter credits**, and run everyday edits in seconds—without heavy desktop software or watermarks.

<p align="center">
  <img src="./assets/readme/section-features.svg" width="100%" alt="01 Five focused tools, one fast studio." />
</p>

| Tool | Credits | What it does |
| --- | --- | --- |
| **AI Background Removal** | `2` | Transparent PNG output with checkerboard preview, solid-color swatches, custom color picker, and before/after toggle |
| **Smart Resize** | `1` | Custom dimensions, aspect-ratio lock, crop modes (`fit`, `fill`, `scale`), and social presets (Instagram, YouTube, Passport) |
| **Image Compression** | `1` | Quality slider (`10`–`100`), Low/Medium/High presets, optional `f_auto`, and original vs. compressed size comparison |
| **Studio Filters** | `1` | Grayscale, Sepia, Blur, Sharpen, Brightness, Contrast, Saturation, and non-destructive radial Vignette |
| **Format Conversion** | `1` | Instant conversion between `JPG`, `PNG`, `WebP`, `AVIF`, and `GIF` |

### Studio Experience

- **Zero-Flicker Live Previews:** Downscaled debounced previews (`useSmoothPreview`) keep the previous frame visible until the new one is decoded.
- **Shared-Element Lightbox:** `ImageLightbox` animates smoothly from card thumbnails with keyboard navigation, zoom, original/result toggle, and non-navigating blob/new-tab downloads.
- **Resilient Uploads:** `UploadProgress` shows real monotonic upload progress, caps at `97%` (`"Almost ready..."`) until the server confirms storage, and supports `AbortController` cancellation.
- **Atomic Credits & Razorpay Billing (Test Mode):** Server-side reserve-then-refund credit helpers, idempotent `findOneAndUpdate` verification, and raw-body webhook handling.

<p align="center">
  <img src="./assets/readme/section-architecture.svg" width="100%" alt="02 Same-origin proxy, atomic credits, and zero-flicker previews." />
</p>

<p align="center">
  <img src="./assets/readme/architecture.svg" width="100%" alt="Pixel AI System Architecture" />
</p>

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Framer Motion, React Router 6, Axios, `@react-oauth/google`, `react-compare-slider`, `lucide-react`, `react-hot-toast`, `canvas-confetti` |
| **Backend** | Node.js 20+ (ES Modules), Express 4, Mongoose 8, `helmet`, `cors`, `express-rate-limit`, `express-validator`, `jsonwebtoken`, `cookie-parser`, `multer` |
| **Services** | MongoDB Atlas, Cloudinary, Google OAuth 2.0, Razorpay (Test Mode) |
| **Testing** | Vitest + React Testing Library (`client/`), `node:test` (`server/`) |

<p align="center">
  <img src="./assets/readme/section-setup.svg" width="100%" alt="03 Run locally in under two minutes." />
</p>

### 1. Backend (`server/`)

```bash
cd server
cp .env.example .env   # add MONGO_URI, JWT_SECRET, GOOGLE_CLIENT_ID, CLOUDINARY_*, RAZORPAY_*
npm install
npm run dev
```

### 2. Frontend (`client/`)

```bash
cd client
cp .env.example .env   # add VITE_GOOGLE_CLIENT_ID & VITE_RAZORPAY_KEY_ID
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
