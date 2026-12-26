const cloudinary = require('../config/cloudinary');

const isCloudinaryConfigured = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return false;
  }
  const placeholders = ['your_cloud_name', 'your_cloudinary_api_key', 'your_cloudinary_api_secret'];
  return !placeholders.includes(CLOUDINARY_CLOUD_NAME) && !placeholders.includes(CLOUDINARY_API_KEY);
};

/**
 * Uploads any Base64 data:image/* entries in a product images array to Cloudinary
 * when Cloudinary env vars are configured. Leaves HTTP/HTTPS URLs untouched.
 */
const optimizeProductImages = async (images = [], folder = 'gt-clothing-hub/products') => {
  if (!Array.isArray(images) || images.length === 0) return [];
  if (!isCloudinaryConfigured()) return images;

  const processed = [];
  for (const img of images) {
    if (!img || !img.url) continue;

    if (typeof img.url === 'string' && img.url.startsWith('data:image/')) {
      try {
        const result = await cloudinary.uploader.upload(img.url, {
          folder,
          resource_type: 'image',
          transformation: [{ width: 1400, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
        });
        processed.push({
          url: result.secure_url,
          publicId: result.public_id,
          altText: img.altText || 'GT Clothing Hub Product',
        });
        continue;
      } catch (err) {
        console.warn('[Cloudinary Upload Fallback]:', err.message);
      }
    }

    processed.push(img);
  }

  return processed;
};

module.exports = { isCloudinaryConfigured, optimizeProductImages };
