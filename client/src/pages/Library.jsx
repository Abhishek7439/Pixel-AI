import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Image as ImageIcon, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import ImageCard from '../components/ImageCard';
import Skeleton from '../components/Skeleton';
import Modal from '../components/Modal';
import ImageLightbox from '../components/ImageLightbox';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { downloadImage, buildFilename } from '../utils/downloadImage';

const filterChips = [
  { id: 'all', label: 'All' },
  { id: 'bg-remove', label: 'BG Remove' },
  { id: 'resize', label: 'Resize' },
  { id: 'compress', label: 'Compress' },
  { id: 'filter', label: 'Filters' },
  { id: 'convert', label: 'Convert' },
];

export default function Library() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [toolFilter, setToolFilter] = useState('all');
  const [images, setImages] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const triggerRef = useRef(null);

  const fetchImages = useCallback(async (pageNum, tool, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);

      const res = await api.get(`/images?page=${pageNum}&limit=20&tool=${tool}`);
      const { images: rows, hasMore: more } = res.data.data;

      setImages((prev) => (append ? [...prev, ...rows] : rows));
      setHasMore(more);
    } catch {
      toast.error('Failed to load library');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    fetchImages(1, toolFilter, false);
  }, [toolFilter, fetchImages]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchImages(nextPage, toolFilter, true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/images/${deleteTarget._id}`);
      setImages((prev) => prev.filter((img) => img._id !== deleteTarget._id));
      toast.success('Image deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete image');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-headline-md font-bold text-on-surface">My Library</h1>
              <p className="mt-1 text-body-md text-on-surface-variant">
                All your uploaded originals and AI-edited images.
              </p>
            </div>
          </div>

          {/* Filter Chips */}
          <div className="mb-8 flex flex-wrap gap-2">
            {filterChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setToolFilter(chip.id)}
                className={`rounded-full px-4 py-1.5 text-label-md font-medium transition-colors ${
                  toolFilter === chip.id
                    ? 'bg-primary text-white shadow-glow'
                    : 'border border-outline bg-surface-container text-on-surface-variant hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <Skeleton key={n} variant="image" />
              ))}
            </div>
          ) : images.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-white/[0.08] bg-surface-container/60 p-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant">
                <ImageIcon className="h-7 w-7" />
              </div>
              <p className="font-display text-title-lg font-semibold text-on-surface">No images found</p>
              <p className="mt-1 text-body-md text-on-surface-variant">
                Upload an image from the dashboard to get started.
              </p>
              <Link
                to="/dashboard"
                className="mt-6 rounded-md bg-brand-gradient px-5 py-2.5 text-label-lg font-semibold text-white shadow-glow"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {images.map((img) => {
                  const url = img.processedUrl || img.originalUrl;
                  const downloadUrl = url.includes('/upload/')
                    ? url.replace('/upload/', '/upload/fl_attachment/')
                    : url;
                  return (
                    <ImageCard
                      key={img._id}
                      id={img._id}
                      src={url}
                      title={img.tool ? `${img.tool} edit` : 'Original upload'}
                      tool={img.tool || 'original'}
                      date={new Date(img.createdAt).toLocaleDateString()}
                      sizeLabel={
                        img.processedSize
                          ? `${(img.processedSize / 1024).toFixed(0)} KB`
                          : img.originalSize
                          ? `${(img.originalSize / 1024).toFixed(0)} KB`
                          : null
                      }
                      onDownload={() =>
                        downloadImage(url, buildFilename(img.tool || 'original', img._id, url))
                      }
                      onReEdit={() => navigate(`/editor/${img.tool || 'bg-remove'}?imageId=${img._id}`)}
                      onDelete={() => setDeleteTarget(img)}
                      onPreview={(el) => {
                        triggerRef.current = el;
                        setLightboxIndex(images.findIndex((i) => i._id === img._id));
                      }}
                    />
                  );
                })}
              </div>

              {hasMore && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={handleLoadMore}
                    className="inline-flex items-center gap-2 rounded-md border border-outline bg-surface-container-high px-6 py-2.5 text-label-lg font-semibold text-on-surface hover:border-primary/50"
                  >
                    {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{loadingMore ? 'Loading...' : 'Load More'}</span>
                  </button>
                </div>
              )}
            </>
          )}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Image?"
      >
        <p className="text-body-md text-on-surface-variant">
          This will permanently remove this image from your library.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="rounded-md border border-outline bg-surface-container-high px-4 py-2 text-label-lg text-on-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirmDelete}
            className="inline-flex items-center gap-2 rounded-md bg-error px-4 py-2 text-label-lg font-semibold text-white hover:brightness-110 disabled:opacity-60"
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{deleting ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      </Modal>
      <ImageLightbox
        images={images}
        initialIndex={lightboxIndex ?? 0}
        isOpen={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
        triggerRef={triggerRef}
      />
    </>
  );
}
