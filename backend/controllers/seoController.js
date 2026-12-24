const Product = require('../models/Product');
const Category = require('../models/Category');

const DEFAULT_SITE_URL = 'https://gt-clothinghub.vercel.app';

const getSiteUrl = () => {
  const configured = (process.env.FRONTEND_URL || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/.+/i.test(configured)) {
    return configured;
  }
  return DEFAULT_SITE_URL;
};

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const isValidHttpUrl = (url) => typeof url === 'string' && /^https?:\/\//i.test(url.trim());

const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/shop', changefreq: 'daily', priority: '0.9' },
  { path: '/categories', changefreq: 'weekly', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.7' },
  { path: '/faq', changefreq: 'monthly', priority: '0.6' },
  { path: '/size-guide', changefreq: 'monthly', priority: '0.6' },
  { path: '/return-policy', changefreq: 'monthly', priority: '0.5' },
  { path: '/shipping-policy', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
  { path: '/terms', changefreq: 'monthly', priority: '0.4' },
  { path: '/order-tracking', changefreq: 'monthly', priority: '0.4' },
];

// @desc    Generate dynamic XML sitemap including all ACTIVE products
// @route   GET /api/sitemap.xml & GET /sitemap.xml
// @access  Public
exports.getSitemap = async (req, res) => {
  try {
    const siteUrl = getSiteUrl();
    const today = new Date().toISOString().split('T')[0];

    const products = await Product.find({ status: 'ACTIVE' })
      .select('slug name images updatedAt')
      .sort({ updatedAt: -1 })
      .lean();

    const urls = [];

    // 1. Public static pages
    for (const page of STATIC_PAGES) {
      urls.push(
        `  <url>\n` +
          `    <loc>${escapeXml(`${siteUrl}${page.path}`)}</loc>\n` +
          `    <lastmod>${today}</lastmod>\n` +
          `    <changefreq>${page.changefreq}</changefreq>\n` +
          `    <priority>${page.priority}</priority>\n` +
          `  </url>`
      );
    }

    // 2. Active product detail pages
    for (const product of products) {
      if (!product.slug) continue;
      const lastmod = product.updatedAt
        ? new Date(product.updatedAt).toISOString().split('T')[0]
        : today;

      const primaryImage = product.images?.find((img) => isValidHttpUrl(img?.url));
      const imageXml = primaryImage
        ? `\n    <image:image>\n` +
          `      <image:loc>${escapeXml(primaryImage.url.trim())}</image:loc>\n` +
          `      <image:title>${escapeXml(product.name || 'GT Clothing Hub Product')}</image:title>\n` +
          `    </image:image>`
        : '';

      urls.push(
        `  <url>\n` +
          `    <loc>${escapeXml(`${siteUrl}/product/${encodeURIComponent(product.slug)}`)}</loc>\n` +
          `    <lastmod>${lastmod}</lastmod>\n` +
          `    <changefreq>weekly</changefreq>\n` +
          `    <priority>0.8</priority>${imageXml}\n` +
          `  </url>`
      );
    }

    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
      `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
      `${urls.join('\n')}\n` +
      `</urlset>\n`;

    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(xml);
  } catch (error) {
    console.error('[Sitemap Generation Error]:', error.message);
    return res.status(500).set('Content-Type', 'application/xml; charset=utf-8').send(
      '<?xml version="1.0" encoding="UTF-8"?><error>Failed to generate sitemap</error>'
    );
  }
};

// @desc    Generate dynamic llms.txt with live categories and active products
// @route   GET /api/llms.txt & GET /llms.txt
// @access  Public
exports.getLlmsTxt = async (req, res) => {
  try {
    const siteUrl = getSiteUrl();

    const [categories, products] = await Promise.all([
      Category.find({ isActive: true }).select('name slug description').sort({ name: 1 }).lean(),
      Product.find({ status: 'ACTIVE' })
        .select('name slug price mainSection subSection seoDescription description')
        .sort({ isFeatured: -1, updatedAt: -1 })
        .limit(100)
        .lean(),
    ]);

    const lines = [
      '# GT Clothing Hub',
      '',
      '> Indian print-on-demand streetwear e-commerce store specializing in 240 GSM heavyweight super-combed cotton oversized drop-shoulder tees, regular-fit tees, and minimalist graphic apparel.',
      '',
      'GT Clothing Hub prints every garment on demand in India with pan-India delivery, Razorpay online payments (UPI, Cards, Net Banking), Cash on Delivery (COD) on eligible pincodes, and a 7-day return policy for defective or damaged products.',
      '',
      '## Key Pages',
      `- [Home](${siteUrl}/): Main storefront featuring streetwear drops, new arrivals, and brand overview.`,
      `- [Shop Catalog](${siteUrl}/shop): Full product catalog with filters for fit, section, category, size, and price.`,
      `- [Categories](${siteUrl}/categories): Browse apparel collections by category.`,
      `- [Size Guide](${siteUrl}/size-guide): Sizing measurements for oversized and regular-fit t-shirts.`,
      `- [Order Tracking](${siteUrl}/order-tracking): Track order fulfillment and courier delivery status.`,
      `- [About](${siteUrl}/about): Brand story, 240 GSM cotton quality standard, and print-on-demand sustainability.`,
      `- [Contact](${siteUrl}/contact): Customer support contact information.`,
      `- [FAQ](${siteUrl}/faq): Answers on fulfillment timelines, fabric GSM, payments, and returns.`,
      '',
      '## Store Policies',
      `- [Shipping & Delivery Policy](${siteUrl}/shipping-policy): Production takes 1-2 business days, quality check 1 day, and pan-India courier transit 2-4 business days.`,
      `- [Return & Refund Policy](${siteUrl}/return-policy): Returns accepted within 7 days of delivery for defective or damaged items.`,
      `- [Privacy Policy](${siteUrl}/privacy-policy): Customer data privacy and usage terms.`,
      `- [Terms & Conditions](${siteUrl}/terms): Store terms of service.`,
      '',
    ];

    if (categories.length > 0) {
      lines.push('## Categories');
      for (const cat of categories) {
        const desc = cat.description ? `: ${cat.description.replace(/\s+/g, ' ').trim()}` : '';
        lines.push(`- [${cat.name}](${siteUrl}/shop?category=${encodeURIComponent(cat.slug || cat.name)})${desc}`);
      }
      lines.push('');
    }

    if (products.length > 0) {
      lines.push('## Active Products');
      for (const product of products) {
        if (!product.slug) continue;
        const rawDesc = (product.seoDescription || product.description || '').replace(/\s+/g, ' ').trim();
        const shortDesc = rawDesc.length > 140 ? `${rawDesc.slice(0, 137)}...` : rawDesc;
        const meta = [product.mainSection, product.subSection, `₹${product.price}`].filter(Boolean).join(' • ');
        lines.push(
          `- [${product.name}](${siteUrl}/product/${encodeURIComponent(product.slug)}): ${meta}${shortDesc ? ` — ${shortDesc}` : ''}`
        );
      }
      lines.push('');
    }

    lines.push(
      '## Sitemaps & Machine-Readable Endpoints',
      `- [Dynamic XML Sitemap](${siteUrl}/api/sitemap.xml): Live sitemap containing public pages and all active product URLs.`,
      `- [Static XML Sitemap](${siteUrl}/sitemap.xml): Core storefront sitemap.`,
      `- [Static llms.txt](${siteUrl}/llms.txt): Static store overview for AI crawlers.`
    );

    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(`${lines.join('\n')}\n`);
  } catch (error) {
    console.error('[llms.txt Generation Error]:', error.message);
    return res.status(500).set('Content-Type', 'text/plain; charset=utf-8').send(
      'Failed to generate llms.txt\n'
    );
  }
};
