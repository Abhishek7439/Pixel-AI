import { useCallback, useEffect, useRef, useState } from 'react';

export function useSmoothPreview(url, delay = 250) {
  const [displayedUrl, setDisplayedUrl] = useState('');
  const [isLoading, setIsLoading] = useState(Boolean(url));
  const [error, setError] = useState(false);

  const requestIdRef = useRef(0);
  const timerRef = useRef(null);
  const loadedUrlRef = useRef('');

  const loadUrl = useCallback((targetUrl) => {
    if (!targetUrl) {
      setIsLoading(false);
      return;
    }
    if (targetUrl === loadedUrlRef.current) {
      setDisplayedUrl(targetUrl);
      setIsLoading(false);
      setError(false);
      return;
    }

    const reqId = ++requestIdRef.current;
    setIsLoading(true);
    setError(false);

    const img = new Image();
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Ignore decode errors if image already loaded
      }
      if (reqId !== requestIdRef.current) return;
      loadedUrlRef.current = targetUrl;
      setDisplayedUrl(targetUrl);
      setIsLoading(false);
      setError(false);
    };

    img.onerror = () => {
      if (reqId !== requestIdRef.current) return;
      setIsLoading(false);
      setError(true);
    };

    img.src = targetUrl;
  }, []);

  useEffect(() => {
    if (!url) {
      setDisplayedUrl('');
      setIsLoading(false);
      setError(false);
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    // Load immediately if there is no displayed image yet
    if (!loadedUrlRef.current) {
      loadUrl(url);
      return;
    }

    timerRef.current = setTimeout(() => {
      loadUrl(url);
    }, delay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [url, delay, loadUrl]);

  const flush = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (url) loadUrl(url);
  }, [url, loadUrl]);

  const retry = useCallback(() => {
    if (url) loadUrl(url);
  }, [url, loadUrl]);

  return { displayedUrl, isLoading, error, flush, retry };
}
