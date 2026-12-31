const User = require('../models/User');
const Settings = require('../models/Settings');
const Category = require('../models/Category');

const ensureAdminAndInitialData = async () => {
  try {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@gtclothinghub.com').trim().toLowerCase();
    let admin = await User.findOne({ email: adminEmail });

    if (!admin) {
      const adminPassword = process.env.ADMIN_PASSWORD;
      const isProd = process.env.NODE_ENV === 'production';

      if (isProd && !adminPassword) {
        console.warn(
          '[Auto-Seed WARNING]: Admin account not found in production and ADMIN_PASSWORD env var is not set. Skipping insecure default admin creation.'
        );
      } else {
        console.log(`[Auto-Seed]: Admin account not found in database. Creating admin (${adminEmail})...`);
        admin = await User.create({
          name: 'GT Studio Admin',
          email: adminEmail,
          password: adminPassword || 'AdminPassword123!',
          role: 'ADMIN',
          phone: process.env.SUPPORT_PHONE || '+91 98765 43210',
          isEmailVerified: true,
        });
        console.log(`[Auto-Seed Success]: Admin account created (${adminEmail})`);
      }
    }

    // Ensure store settings exist & update Free Shipping + Automatic Tax Calculation
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        storeName: 'GT Clothing Hub Studio',
        brandName: 'GT CLOTHING HUB',
        supportEmail: 'businessgt2014@gmail.com',
        businessMode: 'PRE_REGISTRATION',
        gstRatePercentage: 5,
        isTaxInclusive: true,
        shippingFee: 0,
        freeShippingThreshold: 0,
        codEnabled: false,
        podMode: process.env.POD_MODE || 'sandbox',
      });
      console.log('[Auto-Seed Success]: Default store settings initialized with FREE Shipping & 5% GST Tax.');
    } else {
      // Preserve existing store settings configured by store owner
      console.log('[Store Settings]: Existing store settings loaded successfully.');
    }

    // Ensure at least one category exists
    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      await Category.create({
        name: 'Oversized T-Shirts',
        slug: 'oversized-tshirts',
        description: 'Heavyweight cotton graphic streetwear tees with relaxed silhouette drops.',
        image: { url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800' },
      });
      console.log('[Auto-Seed Success]: Default category initialized.');
    }
  } catch (error) {
    console.error('[Auto-Seed Error]:', error.message);
  }
};

module.exports = ensureAdminAndInitialData;
