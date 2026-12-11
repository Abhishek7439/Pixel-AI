import toast from 'react-hot-toast';

export function buildDownloadUrl(url, bgColor = 'transparent') {
  if (!url || !url.includes('/upload/')) return url;
  if (bgColor && bgColor !== 'transparent') {
    const hex = bgColor.replace('#', '');
    return url.replace('/upload/', `/upload/fl_attachment,b_rgb:${hex}/`);
  }
  return url.replace('/upload/', '/upload/fl_attachment/');
}

export function buildFilename(tool = 'edit', id = '', url = '') {
  const shortId = id ? String(id).slice(-6) : 'image';
  const match = url.match(/\.(png|jpe?g|webp|avif|gif)(\?|$)/i);
  const ext = match ? match[1].toLowerCase().replace('jpeg', 'jpg') : 'png';
  return `pixel-ai-${tool || 'edit'}-${shortId}.${ext}`;
}

export function openInNewTab(url) {
  if (!url) return;
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (!win) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

export async function downloadImage(url, filename = 'pixel-ai-image.png', { bgColor = 'transparent' } = {}) {
  if (!url) return;
  const downloadUrl = buildDownloadUrl(url, bgColor);

  try {
    const res = await fetch(downloadUrl, { mode: 'cors' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    toast.success('Download started');
  } catch {
    openInNewTab(downloadUrl);
    toast.success('Download started');
  }
}
