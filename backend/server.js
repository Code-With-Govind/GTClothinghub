const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const ensureAdminAndInitialData = require('./utils/seedAdmin');
const checkProductionSafety = require('./middleware/productionGuard');
const { apiLimiter } = require('./middleware/rateLimiterMiddleware');
const errorHandler = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Run Production Safety Check before startup
checkProductionSafety();

// Connect Database & Ensure Admin Credentials
connectDB().then(() => {
  ensureAdminAndInitialData();
});

const app = express();

// Security Headers
app.use(helmet());

// CORS Configuration
const isProduction = process.env.NODE_ENV === 'production';
const normalizeOrigin = (url) => (url || '').trim().replace(/\/+$/, '');
const allowedOrigins = [
  'https://gt-clothinghub.vercel.app',
  ...(process.env.FRONTEND_URL ? [normalizeOrigin(process.env.FRONTEND_URL)] : []),
  ...(!isProduction ? ['http://localhost:5173', 'http://localhost:3000'] : []),
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, Render health checks, webhooks)
      if (!origin) {
        return callback(null, true);
      }
      const normalized = normalizeOrigin(origin);
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      if (!isProduction) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

// Apply General Rate Limiter
app.use('/api/', apiLimiter);

// JSON & URL Body Parsers with Raw Body preservation for Webhook verification
app.use(
  express.json({
    limit: '10mb',
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// Mount Health Check Endpoint
app.use('/health', require('./routes/healthRoutes'));

// Mount Public SEO Endpoints (root & /api)
const seoRoutes = require('./routes/seoRoutes');
app.use('/', seoRoutes);
app.use('/api', seoRoutes);

// Mount API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/cart', require('./routes/orderRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/pod', require('./routes/podRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/custom-designs', require('./routes/customDesignRoutes'));

// Global Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`[POD E-Commerce Server Running]: Port ${PORT}`);
  console.log(`[API Base URL]: http://localhost:${PORT}/api`);
  console.log(`[Health Endpoint]: http://localhost:${PORT}/health`);
  console.log(`==================================================\n`);

  // Automatic background Qikink tracking & AWB sync every 15 minutes
  const { runAutoTrackingSync } = require('./controllers/podController');
  const SYNC_INTERVAL_MS = 15 * 60 * 1000;
  setInterval(() => {
    runAutoTrackingSync().catch((err) => {
      console.warn('[Auto Tracking Sync Timer Error]:', err.message);
    });
  }, SYNC_INTERVAL_MS);
});

// Handle Unhandled Promise Rejections
process.on('unhandledRejection', (err) => {
  console.error(`[Unhandled Promise Rejection]: ${err.message}`);
  // Keep server running or gracefully shut down if critical
});
