# Pixel AI: Product Requirements Document (PRD)

Version 1.0 | Date: December 10, 2026 | Type: Full-stack SaaS (MERN) | Status: Ready for development

## 1. Overview

### 1.1 Product Summary
Pixel AI is a web-based AI image editing SaaS. Users sign in with Google, upload an image, and apply one-click tools such as AI background removal, resize, compression, filters, and format conversion. Results can be previewed, downloaded, and saved to a personal library. Usage is metered through a credit system, and users can buy more credits with Razorpay (test mode).

### 1.2 Problem Statement
Casual users, small e-commerce sellers, and students need quick image edits (remove a background, shrink a file, convert to WebP) but find Photoshop-class tools too heavy and many online tools cluttered, slow, or watermarked.

### 1.3 Vision
An all-in-one, fast, clean image toolkit where every common edit takes under 10 seconds and needs no design skill.

### 1.4 Goals
- Deliver a working, deployable MVP with 6 core image tools.
- Secure Google sign-in with JWT sessions.
- A working credit and payment flow (Razorpay test mode).
- Clean, responsive UI that works on mobile and desktop.

### 1.5 Non-Goals (MVP)
- No layer-based or canvas editor (Photoshop-style).
- No video editing, no team or multi-user workspaces.
- No live Razorpay payments (test mode only).
- No native mobile apps.

## 2. Target Users

| Persona | Need | Key Tool |
|---|---|---|
| E-commerce seller | Clean product photos on white or transparent backgrounds | Background removal, resize |
| Student / casual user | Quick edits for projects and profile pictures | Filters, resize, convert |
| Blogger / developer | Lightweight images for fast websites | Compression, format conversion |

## 3. Final Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React (Vite) + Tailwind CSS | UI, routing, state |
| Backend | Node.js + Express | REST API, business logic |
| Database | MongoDB Atlas (Mongoose) | Users, images, transactions |
| Authentication | Google OAuth + JWT | Sign-in and session handling |
| Image Storage | Cloudinary | Originals and processed images |
| AI Background Removal | ClearBackdrop API | Remove image backgrounds |
| Resize, Compress, Filters, Format Conversion | Cloudinary transformations | URL-based image processing |
| Payment | Razorpay (Test Mode) | Credit purchases |
| Deployment | Vercel (frontend) + Render (backend) | Hosting |

Supporting libraries: React Router, Axios, @react-oauth/google, google-auth-library, jsonwebtoken, multer, cloudinary SDK, razorpay SDK, mongoose, helmet, cors, express-rate-limit, express-validator, dotenv, react-hot-toast.

## 4. Features and Functional Requirements

Priority key: P0 = must have, P1 = should have, P2 = nice to have.

### 4.1 Authentication (P0)
- FR-1: User signs in with Google (OAuth). The frontend gets a Google credential and sends it to `POST /api/auth/google`.
- FR-2: Backend verifies the Google token, creates the user if new (with free starter credits), and returns a signed JWT.
- FR-3: JWT is stored in an httpOnly cookie (preferred) or sent as a Bearer token. Expiry: 7 days.
- FR-4: Protected routes reject missing or invalid tokens with 401.
- FR-5: Logout clears the session.

### 4.2 Image Upload (P0)
- FR-6: Upload via drag-and-drop or file picker.
- FR-7: Allowed types: JPG, PNG, WebP. Max size: 10 MB.
- FR-8: Backend validates type and size, then uploads to Cloudinary under `pixelai/{userId}/originals`.
- FR-9: A record is saved in MongoDB with the Cloudinary `publicId` and URL.

### 4.3 AI Background Removal (P0)
- FR-10: User clicks Remove Background on an uploaded image.
- FR-11: Backend sends the image to the ClearBackdrop API and receives a transparent PNG.
- FR-12: Result is uploaded to Cloudinary and linked to the original image record.
- FR-13: Cost: 2 credits. Credits are deducted only on success.
- FR-14: User can preview the result on a checkerboard background and choose a solid color or transparent background.

### 4.4 Image Resize (P0)
- FR-15: User enters width and height, or picks a preset (Instagram 1080x1080, YouTube 1280x720, Passport, etc.).
- FR-16: Option to lock aspect ratio. Modes: fit, fill, scale.
- FR-17: Implemented through Cloudinary transformation URLs (for example `c_fill,w_800,h_600`).
- FR-18: Cost: 1 credit.

### 4.5 Image Compression (P0)
- FR-19: Quality slider from 10 to 100, or presets (Low, Medium, High).
- FR-20: Uses Cloudinary `q_` parameter. UI shows original vs. new file size and percentage saved.
- FR-21: Cost: 1 credit.

### 4.6 Image Filters (P1)
- FR-22: Filters: Grayscale, Sepia, Blur, Sharpen, Brightness, Contrast, Saturation, Vignette.
- FR-23: Adjustable intensity where applicable.
- FR-24: Live preview via Cloudinary transformation URLs. Cost is charged only when the user saves or downloads.
- FR-25: Cost: 1 credit.

### 4.7 Format Conversion (P0)
- FR-26: Convert between JPG, PNG, WebP, AVIF, and GIF using Cloudinary `f_` parameter.
- FR-27: Cost: 1 credit.

### 4.8 Credits and Pricing (P0)
- FR-28: New users get 10 free credits.
- FR-29: Every tool call checks the balance first. If insufficient, return 402 and show an upgrade prompt.
- FR-30: Credit changes are atomic and logged in a transaction ledger.

| Plan | Credits | Price (INR, test) |
|---|---|---|
| Free | 10 on signup | 0 |
| Starter | 50 | 99 |
| Pro | 200 | 299 |
| Business | 600 | 799 |

### 4.9 Payments (P0)
- FR-31: User picks a plan, backend creates a Razorpay order (`POST /api/payments/create-order`).
- FR-32: Frontend opens Razorpay Checkout in test mode.
- FR-33: On success, backend verifies the HMAC SHA256 signature (`order_id|payment_id` with the key secret) at `POST /api/payments/verify`, then adds credits.
- FR-34: Optional webhook (`payment.captured`) as a backup to avoid lost credits.
- FR-35: Payment history is shown on the billing page.

### 4.10 My Library / History (P1)
- FR-36: Grid of all user images with original and processed versions, tool used, and date.
- FR-37: Actions: download, re-edit, delete (also deletes from Cloudinary).
- FR-38: Pagination or infinite scroll, 20 items per page.

### 4.11 Download (P0)
- FR-39: One-click download of the processed image (using Cloudinary `fl_attachment`).

### 4.12 Nice to Have (P2)
- Batch processing, before/after slider, undo/redo chain of edits, dark mode, image upscaler, object eraser.

## 5. User Flows

**Flow A: First-time user**
Landing page > Sign in with Google > account created with 10 credits > Dashboard > upload image > pick tool > preview > download.

**Flow B: Background removal**
Dashboard > upload > click Remove Background > loading state > backend calls ClearBackdrop > result saved to Cloudinary > preview with checkerboard > download or save to library > credits updated in navbar.

**Flow C: Buy credits**
Billing page > choose plan > Razorpay test checkout > success > signature verified > credits added > toast confirmation > transaction visible in history.

## 6. Pages and UI Requirements

| Route | Page | Access | Key Elements |
|---|---|---|---|
| `/` | Landing | Public | Hero, tool showcase, pricing, FAQ, CTA |
| `/login` | Login | Public | Google sign-in button |
| `/dashboard` | Dashboard | Private | Tool cards, credit balance, recent images |
| `/editor/:tool` | Tool workspace | Private | Upload zone, controls panel, preview, download |
| `/library` | My Library | Private | Image grid, filters, delete |
| `/billing` | Billing | Private | Plans, Razorpay checkout, payment history |
| `/profile` | Profile | Private | Name, email, logout, delete account |
| `*` | 404 | Public | Friendly not-found page |

**UI guidelines**
- Tailwind CSS, mobile-first, responsive from 360px up.
- Clean modern look: neutral background, one accent color, rounded cards, subtle shadows.
- Loading skeletons and spinners for every async action; toast notifications for success and error.
- Accessible: labels, focus states, alt text, sufficient contrast.

## 7. System Architecture

```
React (Vercel)  --HTTPS-->  Express API (Render)
                                |-- MongoDB Atlas (data)
                                |-- Cloudinary (storage + transformations)
                                |-- ClearBackdrop API (background removal)
                                |-- Razorpay (orders + verification)
                                |-- Google OAuth (token verification)
```

**Processing approach**
- Background removal: server-side. Backend downloads the Cloudinary original (or receives the buffer), calls ClearBackdrop, uploads the result back to Cloudinary.
- Resize, compress, filters, convert: URL-based Cloudinary transformations. No heavy server processing needed. The backend builds and returns the transformed URL, and optionally saves it as a derived record.

## 8. Database Design (MongoDB / Mongoose)

**User**
```js
{
  googleId: String (unique), name: String, email: String (unique),
  avatar: String, credits: Number (default 10),
  role: 'user' | 'admin' (default 'user'),
  createdAt, updatedAt
}
```

**Image**
```js
{
  user: ObjectId (ref User, indexed),
  originalUrl: String, originalPublicId: String,
  processedUrl: String, processedPublicId: String,
  tool: 'bg-remove' | 'resize' | 'compress' | 'filter' | 'convert',
  params: Object,            // e.g. { width, height, quality, format }
  originalSize: Number, processedSize: Number,
  createdAt
}
```

**Transaction**
```js
{
  user: ObjectId (ref User, indexed),
  type: 'purchase' | 'usage' | 'bonus',
  credits: Number,           // positive or negative
  plan: String,
  razorpayOrderId: String, razorpayPaymentId: String, razorpaySignature: String,
  amount: Number, status: 'created' | 'paid' | 'failed',
  createdAt
}
```

## 9. API Specification

Base URL: `/api`. All responses are JSON with the shape `{ success, data, message }`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/google` | No | Verify Google token, return JWT and user |
| GET | `/auth/me` | Yes | Current user and credits |
| POST | `/auth/logout` | Yes | Clear session |
| POST | `/images/upload` | Yes | Upload original to Cloudinary |
| POST | `/images/remove-bg` | Yes | AI background removal (2 credits) |
| POST | `/images/resize` | Yes | Resize (1 credit) |
| POST | `/images/compress` | Yes | Compress (1 credit) |
| POST | `/images/filter` | Yes | Apply filter (1 credit) |
| POST | `/images/convert` | Yes | Convert format (1 credit) |
| GET | `/images` | Yes | List library (paginated) |
| GET | `/images/:id` | Yes | Single image |
| DELETE | `/images/:id` | Yes | Delete from DB and Cloudinary |
| GET | `/payments/plans` | Yes | Available plans |
| POST | `/payments/create-order` | Yes | Create Razorpay order |
| POST | `/payments/verify` | Yes | Verify signature, add credits |
| POST | `/payments/webhook` | No (signature-checked) | Razorpay webhook |
| GET | `/payments/history` | Yes | Transactions |

**Error codes:** 400 validation, 401 unauthenticated, 402 insufficient credits, 403 forbidden, 404 not found, 413 file too large, 429 rate limited, 500 server error.

## 10. Non-Functional Requirements

| Area | Requirement |
|---|---|
| Performance | Cloudinary-based tools respond in under 3 s; background removal under 10 s; first page load under 3 s on 4G |
| Scalability | Stateless API so it can scale horizontally; Cloudinary handles image traffic |
| Reliability | Credits deducted only after successful processing; refund on failure; idempotent payment verification |
| Security | See section 11 |
| Usability | Max 3 clicks from dashboard to a finished edit; clear errors |
| Compatibility | Latest Chrome, Edge, Firefox, Safari; iOS and Android browsers |
| Maintainability | Modular code, ESLint and Prettier, meaningful commit messages |

## 11. Security Requirements
- Verify Google ID tokens server-side; never trust client-sent user data.
- JWT secret in env vars; short expiry; httpOnly, Secure, SameSite cookies.
- Never expose Cloudinary, ClearBackdrop, Razorpay secrets, or DB URI to the frontend.
- Validate file type by MIME and magic bytes, enforce 10 MB limit.
- Use `helmet`, strict `cors` (allow only the Vercel domain), and `express-rate-limit` (stricter on processing and auth routes).
- Sanitize all inputs with express-validator; use Mongoose schemas to prevent NoSQL injection.
- Verify Razorpay signatures server-side before granting credits.
- Users can only access their own images (check `image.user === req.user.id`).
- Atomic credit deduction (`findOneAndUpdate` with `credits: { $gte: cost }` and `$inc`) to prevent race conditions.

## 12. Environment Variables

**Backend (.env)**
```
PORT=5000
NODE_ENV=production
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLEARBACKDROP_API_KEY=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
CLIENT_URL=https://your-app.vercel.app
```

**Frontend (.env)**
```
VITE_API_URL=https://your-api.onrender.com/api
VITE_GOOGLE_CLIENT_ID=
VITE_RAZORPAY_KEY_ID=
```

## 13. Suggested Folder Structure

```
pixel-ai/
|-- client/
|   |-- src/
|   |   |-- components/   (Navbar, UploadZone, ToolCard, ImagePreview, CreditBadge)
|   |   |-- pages/        (Landing, Login, Dashboard, Editor, Library, Billing, Profile)
|   |   |-- context/      (AuthContext)
|   |   |-- hooks/        (useAuth, useImageTool)
|   |   |-- services/     (api.js axios instance)
|   |   |-- utils/
|   |   `-- App.jsx, main.jsx
|   `-- tailwind.config.js, vite.config.js
`-- server/
    |-- src/
    |   |-- config/       (db.js, cloudinary.js, razorpay.js)
    |   |-- models/       (User, Image, Transaction)
    |   |-- controllers/  (auth, image, payment)
    |   |-- routes/
    |   |-- middleware/   (auth, upload, error, rateLimit, credits)
    |   |-- services/     (clearBackdrop.js, cloudinaryTransforms.js)
    |   |-- utils/
    |   `-- app.js, server.js
    `-- package.json
```

## 14. Deployment Plan

- **Frontend (Vercel):** connect GitHub repo, root `client`, build `npm run build`, output `dist`, add env vars, add SPA rewrite to `index.html`.
- **Backend (Render):** Web Service, root `server`, build `npm install`, start `node src/server.js`, add env vars. Note: the free tier sleeps after inactivity, so the first request can be slow (consider a health-check ping).
- **Database:** MongoDB Atlas free cluster; whitelist Render IPs (or 0.0.0.0/0 for the project phase).
- **Google OAuth:** add Vercel domain and localhost to authorized origins.
- **Razorpay:** keep Test Mode keys; register the webhook URL to the Render backend.
- **CORS:** set `CLIENT_URL` to the exact Vercel URL.

## 15. Development Roadmap

| Phase | Scope | Est. Time |
|---|---|---|
| 1. Setup | Repos, Vite + Tailwind, Express, Atlas, env, ESLint | 1 day |
| 2. Auth | Google OAuth, JWT, AuthContext, protected routes | 2 days |
| 3. Upload | Multer, Cloudinary upload, Image model, upload UI | 2 days |
| 4. Cloudinary tools | Resize, compress, filters, convert + editor UI | 3 days |
| 5. Background removal | ClearBackdrop integration, preview, credits | 2 days |
| 6. Credits and payments | Credit middleware, Razorpay order and verify, billing page | 3 days |
| 7. Library | History grid, delete, pagination | 2 days |
| 8. Landing page and polish | Landing, responsive fixes, loading and error states | 2 days |
| 9. Testing and deploy | Manual and API tests, deploy, smoke test | 2 days |

Total: about 3 weeks for one developer, less with AI-assisted (vibe) coding.

## 16. Testing and Acceptance Criteria

**Testing:** Postman or Thunder Client collection for all endpoints; manual UI test on mobile and desktop; test Razorpay with test cards; test failure paths (bad file, no credits, API down).

**MVP is done when:**
1. A user can sign in with Google and see their credits.
2. A user can upload an image and use all 5 tools successfully.
3. Credits are deducted correctly and blocked at zero.
4. A Razorpay test payment adds credits after signature verification.
5. Library shows past edits and allows download and delete.
6. App is live on Vercel and Render with no console or server errors.

## 17. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| ClearBackdrop API limits or downtime | Core feature fails | Timeout and retry, refund credits on failure, show friendly error |
| Cloudinary free quota exceeded | Uploads blocked | Delete unused files, compress uploads, monitor usage |
| Render cold starts | Slow first load | Loading state, uptime ping |
| Payment verified but credits not added | Unhappy users | Webhook backup, idempotent verification, transaction log |
| Abuse (spam uploads) | Cost and quota | Rate limiting, per-user credits, file limits |

## 18. Future Enhancements
AI upscaler, object eraser, background replacement with AI-generated scenes, batch editing, API access for developers, subscriptions, team workspaces, and live Razorpay payments.

## 19. Vibe Coding Instructions (for your AI coding tool)

Feed the AI **one phase at a time**, in the order of section 15, and always include this PRD as context. Suggested rules to give the AI:

1. Follow the folder structure in section 13 exactly.
2. Use ES modules, async/await, and a central error-handling middleware.
3. Never hardcode secrets; read them from environment variables.
4. Build the backend endpoint first, test it, then build the matching UI.
5. After each phase, run the app and fix errors before moving on.
6. Keep components small and reusable; use Tailwind utility classes only.
7. Ask for confirmation before changing the database schema.

**Example starter prompt:** "Using the attached PRD, complete Phase 1 and Phase 2. Create the Vite React + Tailwind client and the Express server with MongoDB Atlas connection. Implement Google OAuth login with JWT, the User model, `/api/auth/google` and `/api/auth/me`, AuthContext, and protected routes. Follow the folder structure and security rules in the PRD."
