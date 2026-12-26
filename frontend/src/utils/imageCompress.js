/**
 * Compresses an uploaded image File in the browser to avoid multi-megabyte
 * Base64 payloads before sending to the backend (which also auto-uploads to
 * Cloudinary when configured).
 */
export function compressImageFile(file, { maxWidth = 1200, maxHeight = 1400, quality = 0.8 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result); // Fallback to original if browser cannot decode
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        // Preserve white background for transparent PNGs converted to JPEG
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed.length < reader.result.length ? compressed : reader.result);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
