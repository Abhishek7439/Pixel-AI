import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eraser,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  RefreshCw,
  Image as ImageIcon,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import UploadProgress from '../components/UploadProgress';
import ToolCard from '../components/ToolCard';
import ImageCard from '../components/ImageCard';
import Skeleton from '../components/Skeleton';
import ImageLightbox from '../components/ImageLightbox';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { downloadImage, buildFilename } from '../utils/downloadImage';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const tools = [
  {
    id: 'bg-remove',
    title: 'AI Background Removal',
    description: 'Remove backgrounds in one click with crisp edges.',
    icon: Eraser,
    credits: 2,
    to: '/editor/bg-remove',
    badge: 'AI',
  },
  {
    id: 'resize',
    title: 'Smart Resize',
    description: 'Resize to exact dimensions or social presets.',
    icon: Maximize2,
    credits: 1,
    to: '/editor/resize',
  },
  {
    id: 'compress',
    title: 'Image Compression',
    description: 'Shrink file sizes while keeping visual clarity.',
    icon: Minimize2,
    credits: 1,
    to: '/editor/compress',
  },
  {
    id: 'filter',
    title: 'Studio Filters',
    description: 'Apply Grayscale, Sepia, Blur, Brightness, and more.',
    icon: SlidersHorizontal,
    credits: 1,
    to: '/editor/filter',
  },
  {
    id: 'convert',
    title: 'Format Conversion',
    description: 'Convert between JPG, PNG, WebP, AVIF, and GIF.',
    icon: RefreshCw,
    credits: 1,
    to: '/editor/convert',
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedTool, setSelectedTool] = useState('bg-remove');
  const [recentImages, setRecentImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function fetchRecent() {
      try {
        const res = await api.get('/images?page=1&limit=4');
        if (active) {
          setRecentImages(res.data?.data?.images || []);
        }
      } catch {
        if (active) {
          toast.error('Failed to load recent images');
        }
      } finally {
        if (active) setLoadingImages(false);
      }
    }
    fetchRecent();
    return () => {
      active = false;
    };
  }, []);

  const handleFileSelect = async (file) => {
    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error('Invalid file type. Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      toast.error('File is too large. Maximum allowed size is 10 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    setUploadProgress(0);

    try {
      const res = await api.post('/images/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });

      const uploadedImage = res.data?.data?.image;
      toast.success('Image uploaded!');
      navigate(`/editor/${selectedTool}?imageId=${uploadedImage._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <>
      {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-headline-md font-bold text-on-surface">
                Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
              </h1>
              <p className="mt-1 text-body-md text-on-surface-variant">
                Upload an image or pick a tool to start editing in seconds.
              </p>
            </div>
          </div>

          {/* Upload Zone + Target Tool Selector */}
          <section className="mb-10">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-title-lg font-semibold text-on-surface">Quick Upload</h2>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-label-md text-on-surface-variant">Open in:</span>
                {tools.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTool(t.id)}
                    className={`rounded-full px-3 py-1 text-label-sm transition-colors ${
                      selectedTool === t.id
                        ? 'bg-primary text-white shadow-glow'
                        : 'border border-outline bg-surface-container text-on-surface-variant hover:text-white'
                    }`}
                  >
                    {t.title.replace('AI ', '').replace('Image ', '').replace('Studio ', '')}
                  </button>
                ))}
              </div>
            </div>

            <UploadProgress
              onComplete={(uploadedImage) => {
                toast.success('Image uploaded!');
                navigate(`/editor/${selectedTool}?imageId=${uploadedImage._id}`);
              }}
            />
          </section>

          {/* 5 Core Tools */}
          <section className="mb-10">
            <h2 className="mb-4 font-display text-title-lg font-semibold text-on-surface">AI & Editing Tools</h2>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {tools.map((tool) => (
                <ToolCard key={tool.id} {...tool} />
              ))}
            </div>
          </section>

          {/* Recent Edits */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-title-lg font-semibold text-on-surface">Recent Edits</h2>
              <Link
                to="/library"
                className="inline-flex items-center gap-1 text-label-lg font-semibold text-gradient-cyan hover:text-white"
              >
                <span>View All</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loadingImages ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <Skeleton key={n} variant="image" />
                ))}
              </div>
            ) : recentImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-white/[0.08] bg-surface-container/60 p-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <p className="font-display text-title-md font-semibold text-on-surface">No images yet</p>
                <p className="mt-1 text-body-md text-on-surface-variant">
                  Upload your first image above to see your recent edits here.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {recentImages.map((img, idx) => (
                  <ImageCard
                    key={img._id}
                    id={img._id}
                    src={img.processedUrl || img.originalUrl}
                    title={img.tool ? `${img.tool} edit` : 'Original upload'}
                    tool={img.tool || 'original'}
                    date={new Date(img.createdAt).toLocaleDateString()}
                    onReEdit={() => navigate(`/editor/${img.tool || 'bg-remove'}?imageId=${img._id}`)}
                    onDownload={() => {
                      const url = img.processedUrl || img.originalUrl;
                      downloadImage(url, buildFilename(img.tool || 'original', img._id, url));
                    }}
                    onDelete={() => toast('Delete is available in My Library')}
                    onPreview={(el) => {
                      triggerRef.current = el;
                      setLightboxIndex(idx);
                    }}
                  />
                ))}
              </div>
            )}
          </section>
      <ImageLightbox
        images={recentImages}
        initialIndex={lightboxIndex ?? 0}
        isOpen={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        triggerRef={triggerRef}
      />
    </>
  );
}
