/**
 * ImageKit client upload helper with strict file validation and automatic compressed-DataURL fallback.
 * Reads public key & endpoint from .env (VITE_IMAGEKIT_PUBLIC_KEY / VITE_IMAGEKIT_URL_ENDPOINT)
 * and fetches short-lived upload signature from /api/imagekit-auth (keeps private key server-only).
 */

export const IMAGEKIT_PUBLIC_KEY = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY || '';
export const IMAGEKIT_URL_ENDPOINT = import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT || '';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

export const isImageKitConfigured = Boolean(
  IMAGEKIT_PUBLIC_KEY &&
  !IMAGEKIT_PUBLIC_KEY.includes('your_')
);

export function validateUploadFile(file, { allowPdf = false } = {}) {
  if (!file) throw new Error('No file selected.');
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File size 5 MB se kam honi chahiye.');
  }

  const mime = String(file.type || '').toLowerCase();
  const isAllowedImage = ALLOWED_IMAGE_TYPES.has(mime);
  const isAllowedPdf = allowPdf && mime === 'application/pdf';

  if (!isAllowedImage && !isAllowedPdf) {
    throw new Error(
      allowPdf
        ? 'Sirf JPG, PNG, WEBP image ya PDF file upload karein.'
        : 'Sirf JPG, PNG ya WEBP image file upload karein.'
    );
  }
}

function sanitizeFileName(name) {
  return String(name || 'file')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 80);
}

function fileToCompressedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (file.type?.startsWith('image/') && file.size > 250 * 1024) {
        const img = new Image();
        img.onload = () => {
          const maxW = 1200;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.75));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      } else {
        resolve(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a validated File object to ImageKit (folder e.g. '/healthbuddy/prescriptions').
 * Returns { url, source: 'imagekit' | 'local' }.
 */
export async function uploadImageToImageKit(
  file,
  folder = '/healthbuddy',
  options = {}
) {
  validateUploadFile(file, options);

  if (isImageKitConfigured) {
    try {
      const authRes = await fetch('/api/imagekit-auth');
      if (authRes.ok) {
        const { token, expire, signature } = await authRes.json();
        if (token && expire && signature) {
          const formData = new FormData();
          formData.append('file', file);
          formData.append('fileName', `${Date.now()}-${sanitizeFileName(file.name)}`);
          formData.append('publicKey', IMAGEKIT_PUBLIC_KEY);
          formData.append('signature', signature);
          formData.append('expire', String(expire));
          formData.append('token', token);
          formData.append('folder', folder);

          const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
            method: 'POST',
            body: formData,
          });

          if (uploadRes.ok) {
            const result = await uploadRes.json();
            if (result?.url) {
              return { url: result.url, fileId: result.fileId, source: 'imagekit' };
            }
          } else {
            const errText = await uploadRes.text();
            console.warn('ImageKit upload failed, falling back to compressed local:', errText);
          }
        }
      }
    } catch (err) {
      console.warn('ImageKit upload unreachable, using local compressed fallback:', err);
    }
  }

  const localUrl = await fileToCompressedDataUrl(file);
  return { url: localUrl, source: 'local' };
}
