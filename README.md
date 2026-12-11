<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Pixel AI image studio. Five browser-based editing tools and 10 free starter credits." />
</p>

<p align="center">
  <img src="./assets/readme/tool-wall.svg" width="100%" alt="The Pixel AI toolkit covers background removal, resizing, compression, filters, and format conversion." />
</p>

<p align="center">
  <img src="./assets/readme/section-studio.svg" width="100%" alt="The editing studio. See what an edit changes." />
</p>

**Pixel AI** is a browser-based image editor for product listings, social posts, and everyday image work. Sign in with Google to get **10 free starter credits**, upload an image, and download your edit without a watermark.

These illustrations show three ways to use the studio.

<p align="center">
  <img src="./assets/readme/showcase-cutout.svg" width="100%" alt="Background removal example. A bottle on a colored backdrop becomes a transparent PNG." />
</p>

**Isolate a subject.** Compare the cutout with the original, then preview the transparent PNG on a checkerboard or a custom background color.

<p align="center">
  <img src="./assets/readme/showcase-adjust.svg" width="100%" alt="Resize and filter example. The same image is shown with a square crop and a filter strength control." />
</p>

**Adjust the frame or tone.** Pick a social preset or enter exact dimensions. Filter previews keep the previous frame visible while the next one loads.

<p align="center">
  <img src="./assets/readme/showcase-export.svg" width="100%" alt="Export example. Choose an output format and adjust compression quality." />
</p>

**Prepare the file for delivery.** Compare the original and compressed sizes, or convert the image to the format you need.

<p align="center">
  <img src="./assets/readme/section-features.svg" width="100%" alt="01 — Five tools, one studio." />
</p>

<p align="center">
  <img src="./assets/readme/workflow.svg" width="100%" alt="Editing workflow. Upload an image, preview the edit, compare it with the original, and download the result." />
</p>

| Tool | Credits | Controls and output |
| --- | :---: | --- |
| **AI Background Removal** | 2 | Transparent PNG, checkerboard, before/after toggle, color swatches, and custom background color |
| **Smart Resize** | 1 | Custom dimensions, aspect-ratio lock, `fit`, `fill`, and `scale` modes, and Instagram, YouTube, and passport presets |
| **Image Compression** | 1 | Quality from `10` to `100`, Low/Medium/High presets, optional `f_auto`, and file-size comparison |
| **Studio Filters** | 1 | Grayscale, sepia, blur, sharpen, brightness, contrast, saturation, and a radial vignette |
| **Format Conversion** | 1 | JPG, PNG, WebP, AVIF, and GIF |

### Studio experience

- **Live previews.** `useSmoothPreview` requests downscaled previews after adjustments settle, and swaps the image once the new frame decodes.
- **Image comparison.** `ImageLightbox` opens from the thumbnail and supports keyboard navigation, zoom, original/result comparisons, and downloads.
- **Cancellable uploads.** `UploadProgress` shows upload progress, displays “Almost ready…” at 97% while storage finishes, and supports cancellation.

<p align="center">
  <img src="./assets/readme/section-architecture.svg" width="100%" alt="02 — How Pixel AI processes an edit." />
</p>

The React client sends same-origin `/api` requests. Vite proxies them in development. A Vercel deployment uses a rewrite to forward them to Express. The API reserves credits atomically before applying an edit and refunds them if processing fails.

<p align="center">
  <img src="./assets/readme/architecture.svg" width="100%" alt="React calls the Express API. The API uses Cloudinary for images, MongoDB for user and credit records, Google OAuth for sign-in, and Razorpay test mode for payments." />
</p>

| Layer | Technologies and responsibilities |
| --- | --- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Framer Motion, React Router 6, and Axios |
| **Backend** | Node.js 20+, Express 4, and Mongoose 8 |
| **Image processing and storage** | Cloudinary transforms and stores images. MongoDB Atlas stores users, images, and credit records. |
| **Sign-in and billing** | Google OAuth 2.0 and Razorpay test mode, with idempotent payment verification and raw-body webhook handling |
| **Tests** | Vitest and React Testing Library in `client/`, plus `node:test` in `server/` |

<p align="center">
  <img src="./assets/readme/section-setup.svg" width="100%" alt="03 — Run Pixel AI locally." />
</p>

Use **Node.js 20 or later**. Open two terminals at the repository root so you can keep the API and frontend running together.

### 1. Start the backend

```bash
cd server
cp .env.example .env
# Fill in .env before starting the server
npm install
npm run dev
```

Before starting the server, fill in `MONGO_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, the `CLOUDINARY_*` settings, and the Razorpay test settings in `server/.env`. The API defaults to port `5000`. [Server environment template](./server/.env.example)

### 2. Start the frontend

```bash
cd client
cp .env.example .env
# Fill in .env before starting the client
npm install
npm run dev
```

Set `VITE_GOOGLE_CLIENT_ID` to the same Google client ID used by the server and `VITE_RAZORPAY_KEY_ID` to your Razorpay test key ID before running Vite. Open `http://localhost:5173`, sign in, and upload your first image. [Client environment template](./client/.env.example)

### 3. Build and test

Run these commands from the repository root after installing both sets of dependencies.

```bash
npm --prefix client test
npm --prefix client run build
npm --prefix server test
npm --prefix server run smoke  # with the API running
```

For the Vercel and Render configuration, see the [deployment checklist](./DEPLOYMENT_CHECKLIST.md).

---

Built by **[@Abhishek7439](https://github.com/Abhishek7439)**.
