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
  if (trimmed.length > maxLength && !(allowDataImage && trimmed.startsWith('data:image/'))) {
    return trimmed.slice(0, maxLength);
  }
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return trimmed;
  }
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

/**
 * Resizes an uploaded image file cleanly in the browser to avoid huge payloads.
 */
export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 960,
  quality = 0.84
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
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', quality));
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
