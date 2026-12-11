import { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon } from 'lucide-react';

export default function UploadZone({ onFileSelect, accept = 'image/jpeg,image/png,image/webp', maxSizeMB = 10 }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (file && onFileSelect) {
      onFileSelect(file);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
      }}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-all duration-200 sm:p-12 ${
        isDragging
          ? 'border-primary bg-primary/10 shadow-glow'
          : 'border-outline bg-surface-container/60 hover:border-primary/60 hover:bg-surface-container/90'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 bg-primary/15 text-gradient-cyan transition-transform duration-200 group-hover:scale-110">
        <UploadCloud className="h-7 w-7" />
      </div>

      <p className="font-display text-title-md font-semibold text-on-surface">
        Drag & drop your image here
      </p>
      <p className="mt-1.5 text-body-md text-on-surface-variant">
        or <span className="font-semibold text-gradient-cyan underline-offset-4 group-hover:underline">browse files</span> from your device
      </p>

      <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-outline bg-surface-container-low px-3.5 py-1 text-label-md text-on-surface-variant">
        <ImageIcon className="h-3.5 w-3.5 text-primary" />
        <span>JPG, PNG, WebP • Max {maxSizeMB} MB</span>
      </div>
    </div>
  );
}
