import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';
import {
  Sparkles,
  Eraser,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  RefreshCw,
  UploadCloud,
  Wand2,
  Download,
  ChevronDown,
  ShieldCheck,
  Zap,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ToolCard from '../components/ToolCard';
import PricingCard from '../components/PricingCard';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const tools = [
  {
    title: 'AI Background Removal',
    description: 'Remove backgrounds in one click with crisp edges. Preview on checkerboard or solid colors.',
    icon: Eraser,
    credits: 2,
    to: '/editor/bg-remove',
    badge: 'AI Powered',
  },
  {
    title: 'Smart Resize',
    description: 'Resize to exact dimensions or social presets (Instagram, YouTube, Passport) with aspect lock.',
    icon: Maximize2,
    credits: 1,
    to: '/editor/resize',
  },
  {
    title: 'Image Compression',
    description: 'Shrink file sizes up to 80% while keeping visual clarity. See exact KB saved.',
    icon: Minimize2,
    credits: 1,
    to: '/editor/compress',
  },
  {
    title: 'Studio Filters',
    description: 'Apply Grayscale, Sepia, Blur, Sharpen, Brightness, Contrast, Saturation, and Vignette.',
    icon: SlidersHorizontal,
    credits: 1,
    to: '/editor/filter',
  },
  {
    title: 'Format Conversion',
    description: 'Convert seamlessly between JPG, PNG, WebP, AVIF, and GIF for web or print.',
    icon: RefreshCw,
    credits: 1,
    to: '/editor/convert',
  },
];

const plans = [
  {
    name: 'Free',
    credits: 10,
    price: 0,
    description: 'Try all 5 tools right after signing in.',
    features: ['10 free starter credits', 'Access to all 5 editing tools', 'Personal library storage', 'No card required'],
    ctaLabel: 'Start Free',
  },
  {
    name: 'Starter',
    credits: 50,
    price: 99,
    description: 'Great for students and casual creators.',
    features: ['50 editing credits', 'AI Background Removal', 'High-speed global CDN', 'One-click downloads'],
  },
  {
    name: 'Pro',
    credits: 200,
    price: 299,
    description: 'Built for e-commerce sellers & bloggers.',
    features: ['200 editing credits', 'Priority AI processing', 'Full library history', 'Razorpay instant top-up'],
    popular: true,
  },
  {
    name: 'Business',
    credits: 600,
    price: 799,
    description: 'High-volume editing for growing stores.',
    features: ['600 editing credits', 'Lowest cost per edit', 'Unlimited library retention', 'Dedicated support'],
  },
];

const faqs = [
  {
    q: 'How do credits work?',
    a: 'Every new account gets 10 free credits. AI Background Removal costs 2 credits, while Resize, Compress, Filters, and Format Conversion cost 1 credit each. Credits are only deducted on success.',
  },
  {
    q: 'What image formats and sizes are supported?',
    a: 'You can upload JPG, PNG, and WebP images up to 10 MB. You can export to JPG, PNG, WebP, AVIF, or GIF.',
  },
  {
    q: 'Are my uploaded images private?',
    a: 'Yes. Your images are stored securely in your personal library and can be deleted permanently at any time.',
  },
  {
    q: 'How do payments work?',
    a: 'Credit packs are one-time purchases processed securely via Razorpay (currently running in Test Mode for the MVP).',
  },
];

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Navbar isAuthenticated={false} />

      {/* Hero Section */}
      <section className="relative overflow-hidden pb-16 pt-14 sm:pb-24 sm:pt-20">
        <div className="pointer-events-none absolute inset-0 bg-surface-glow" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="text-center lg:text-left">
              <motion.div
                variants={fadeUp}
                className="mb-6 inline-flex animate-float items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-4 py-1.5 text-label-md text-on-primary-container"
              >
                <Sparkles className="h-3.5 w-3.5 text-gradient-cyan" />
                <span>10 Free Credits on Google Sign-In</span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="font-display text-display-lg-mobile font-bold tracking-tight text-on-surface sm:text-display-lg"
              >
                Edit Images with{' '}
                <span className="animate-shimmer bg-brand-shimmer bg-[length:200%_auto] bg-clip-text text-transparent">
                  AI Precision
                </span>{' '}
                in Seconds
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="mx-auto mt-5 max-w-xl text-body-lg text-on-surface-variant lg:mx-0"
              >
                Remove backgrounds, resize for social media, compress without losing quality, apply studio filters, and
                convert formats—all in one fast, clean workspace.
              </motion.p>

              <motion.div
                variants={fadeUp}
                className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start"
              >
                <Link
                  to="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-gradient px-6 py-3.5 text-label-lg font-semibold text-white shadow-glow transition-all duration-200 hover:brightness-110 sm:w-auto"
                >
                  <span>Start Editing Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-outline bg-surface-container-high px-6 py-3.5 text-label-lg font-semibold text-on-surface transition-colors hover:border-primary/50 sm:w-auto"
                >
                  <span>Explore 5 Tools</span>
                </a>
              </motion.div>

              <motion.div
                variants={fadeUp}
                className="mt-8 flex flex-wrap items-center justify-center gap-6 text-label-md text-on-surface-variant lg:justify-start"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-gradient-cyan" /> Under 10s AI processing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-success" /> No watermarks
                </span>
              </motion.div>
            </motion.div>

            {/* Interactive Before/After Slider */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <div className="overflow-hidden rounded-xl border border-white/10 bg-surface-container/80 p-3 shadow-glow-lg backdrop-blur-xl">
                <div className="checkerboard-bg overflow-hidden rounded-lg">
                  <ReactCompareSlider
                    itemOne={
                      <ReactCompareSliderImage
                        src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80"
                        alt="Original sneaker photo"
                      />
                    }
                    itemTwo={
                      <ReactCompareSliderImage
                        src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80&sat=-100&con=20"
                        alt="Processed sneaker preview"
                      />
                    }
                    className="aspect-[4/3] w-full"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between px-2 text-label-md text-on-surface-variant">
                  <span>Drag slider to compare</span>
                  <span className="rounded-full bg-primary/20 px-2.5 py-0.5 text-label-sm text-on-primary-container">
                    Before / After
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features / 5 Core Tools */}
      <section id="features" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="mx-auto max-w-2xl text-center"
          >
            <h2 className="font-display text-headline-lg-mobile font-bold text-on-surface sm:text-headline-lg">
              Everything You Need in One Studio
            </h2>
            <p className="mt-3 text-body-lg text-on-surface-variant">
              Five focused, one-click tools built for speed—no cluttered menus or steep learning curves.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={staggerContainer}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {tools.map((tool) => (
              <motion.div key={tool.title} variants={fadeUp}>
                <ToolCard {...tool} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-white/[0.08] bg-surface-container-low/50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="mx-auto max-w-2xl text-center"
          >
            <h2 className="font-display text-headline-lg-mobile font-bold text-on-surface sm:text-headline-lg">
              3 Clicks from Upload to Download
            </h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={staggerContainer}
            className="mt-12 grid gap-6 md:grid-cols-3"
          >
            {[
              {
                step: '01',
                title: 'Upload Your Image',
                desc: 'Drag & drop JPG, PNG, or WebP files up to 10 MB.',
                icon: UploadCloud,
              },
              {
                step: '02',
                title: 'Pick an AI Tool',
                desc: 'Remove background, resize, compress, filter, or convert.',
                icon: Wand2,
              },
              {
                step: '03',
                title: 'Preview & Download',
                desc: 'Inspect the result and download in one click.',
                icon: Download,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  variants={fadeUp}
                  className="rounded-lg border border-white/[0.08] bg-surface-container/75 p-6 backdrop-blur-xl"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/15 text-gradient-cyan">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-title-lg font-bold text-on-surface-variant/40">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display text-title-lg font-semibold text-on-surface">{item.title}</h3>
                  <p className="mt-2 text-body-md text-on-surface-variant">{item.desc}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="mx-auto max-w-2xl text-center"
          >
            <h2 className="font-display text-headline-lg-mobile font-bold text-on-surface sm:text-headline-lg">
              Simple, Pay-As-You-Go Credits
            </h2>
            <p className="mt-3 text-body-lg text-on-surface-variant">
              Start with 10 free credits. Top up anytime—credits never expire.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={staggerContainer}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {plans.map((plan) => (
              <motion.div key={plan.name} variants={fadeUp} className="flex">
                <PricingCard {...plan} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-headline-lg-mobile font-bold text-on-surface sm:text-headline-lg">
            Frequently Asked Questions
          </h2>

          <div className="mt-10 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-lg border border-white/[0.08] bg-surface-container/75 backdrop-blur-xl"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left"
                  >
                    <span className="font-display text-title-md font-semibold text-on-surface">{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-on-surface-variant transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>
                  {isOpen && <p className="px-5 pb-4 text-body-md text-on-surface-variant">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-surface-container-low/80 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-gradient-cyan" />
            <span className="font-display text-title-md font-bold text-on-surface">Pixel AI</span>
          </div>
          <p className="text-label-md text-on-surface-variant">
            © {new Date().getFullYear()} Pixel AI. Built for fast, clean image editing.
          </p>
        </div>
      </footer>
    </div>
  );
}
