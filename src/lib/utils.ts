export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Allows only safe http(s), relative bundled assets, or (optionally) data:image URLs
 * for local previews. Prevents javascript: or unsafe URI injection.
 */
export function sanitizeSafeUrl(
  raw: string,
  maxLength = 1000,
  allowDataImage = false
): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
    return trimmed.length <= maxLength ? trimmed : '';
  }
  if (trimmed.length > maxLength) {
    return trimmed.slice(0, maxLength);
  }
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return trimmed;
  }
  return '';
}

/**
 * Resizes and adaptively compresses an uploaded gallery image in the browser
 * so it stays crisp and comfortably fits inside Firestore document limits.
 */
export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 860,
  quality = 0.82,
  maxDataUrlLength = 150000
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, or WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const renderAt = (maxDim: number, mime: string, q: number): string => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('Browser canvas context unavailable.');
          }
          ctx.drawImage(img, 0, 0, width, height);
          return canvas.toDataURL(mime, q);
        };

        try {
          // Prefer WebP; fall back to JPEG if the browser doesn't encode WebP
          const probe = renderAt(Math.min(maxDimension, 16), 'image/webp', 0.8);
          const mime = probe.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';

          const steps = [
            { dim: maxDimension, q: quality },
            { dim: Math.min(maxDimension, 780), q: 0.72 },
            { dim: Math.min(maxDimension, 640), q: 0.64 },
            { dim: Math.min(maxDimension, 520), q: 0.56 },
            { dim: Math.min(maxDimension, 420), q: 0.5 },
          ];

          let result = '';
          for (const step of steps) {
            result = renderAt(step.dim, mime, step.q);
            if (result.length <= maxDataUrlLength) {
              resolve(result);
              return;
            }
          }
          if (result.length <= maxDataUrlLength) {
            resolve(result);
          } else {
            reject(
              new Error(
                'This image is too detailed to save directly. Please choose a simpler or smaller photo.'
              )
            );
          }
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Could not process image.'));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function buildWhatsAppHref(baseUrl: string, prefillText?: string): string {
  const safeBase = sanitizeSafeUrl(baseUrl, 200, false) || 'https://wa.me/923054337813';
  if (!prefillText?.trim()) return safeBase;
  const separator = safeBase.includes('?') ? '&' : '?';
  return `${safeBase}${separator}text=${encodeURIComponent(prefillText.trim())}`;
}

export function buildMailtoHref(
  email: string,
  subject?: string,
  body?: string
): string {
  const safeEmail = email.trim() || 'trabap833@gmail.com';
  const params = new URLSearchParams();
  if (subject?.trim()) params.set('subject', subject.trim());
  if (body?.trim()) params.set('body', body.trim());
  const query = params.toString();
  return `mailto:${safeEmail}${query ? `?${query}` : ''}`;
}
