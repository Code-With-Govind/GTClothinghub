/**
 * One-time safe migration utility: converts any Base64 data:image/* product photos
 * in MongoDB to optimized Cloudinary HTTPS URLs.
 *
 * Usage:
 *   node utils/migrateBase64Images.js          # Dry-run report only
 *   node utils/migrateBase64Images.js --apply  # Upload to Cloudinary & update DB
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { isCloudinaryConfigured, optimizeProductImages } = require('./cloudinaryUpload');

const applyChanges = process.argv.includes('--apply');

(async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('MONGODB_URI is not set.');
      process.exit(1);
    }

    await mongoose.connect(mongoUri);
    console.log(`[Connected]: ${mongoose.connection.host}`);

    const products = await Product.find({ 'images.url': { $regex: '^data:image/' } });
    console.log(`Found ${products.length} product(s) with Base64 images.`);

    if (products.length === 0) {
      await mongoose.disconnect();
      return;
    }

    if (applyChanges && !isCloudinaryConfigured()) {
      console.error('Cloudinary credentials are missing or placeholder values. Configure CLOUDINARY_* env vars first.');
      process.exit(1);
    }

    for (const product of products) {
      const b64Images = product.images.filter((i) => typeof i.url === 'string' && i.url.startsWith('data:image/'));
      const totalBytes = b64Images.reduce((sum, i) => sum + i.url.length, 0);
      console.log(`- ${product.slug}: ${b64Images.length} Base64 image(s), ${(totalBytes / 1024).toFixed(1)} KB`);

      if (applyChanges) {
        const updated = await optimizeProductImages(product.images);
        const remainingB64 = updated.filter((i) => typeof i.url === 'string' && i.url.startsWith('data:image/')).length;
        if (remainingB64 < b64Images.length) {
          product.images = updated;
          await product.save();
          console.log(`  -> Migrated! Remaining Base64: ${remainingB64}`);
        } else {
          console.warn('  -> Upload did not succeed; leaving product unchanged.');
        }
      }
    }

    if (!applyChanges) {
      console.log('\nDry run complete. Re-run with --apply to migrate to Cloudinary.');
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error('[Migration Error]:', err.message);
    process.exit(1);
  }
})();
