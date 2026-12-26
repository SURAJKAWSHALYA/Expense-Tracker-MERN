const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const connectDB = require('./config/db');
const { UPLOADS_ROOT } = require('./middleware/uploadMiddleware');

// Validate essential production secrets before connecting or accepting requests
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error('❌ Missing required environment variables: MONGO_URI and JWT_SECRET must be set.');
  process.exit(1);
}

// Connect to MongoDB
connectDB();

const errorHandler = require('./middleware/errorHandler');
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/authRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const goalRoutes = require('./routes/goalRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const searchRoutes = require('./routes/searchRoutes');
const billingRoutes = require('./routes/billingRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Render / reverse-proxy compatibility so rate limiting & req.ip read X-Forwarded-For accurately
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Regular Middlewares
const parseOriginList = (raw) =>
  String(raw || '')
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = new Set([
  ...(!isProduction ? ['http://localhost:5173', 'http://localhost:4173'] : []),
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'ionic://localhost',
  ...parseOriginList(process.env.CLIENT_URL),
  ...parseOriginList(process.env.CORS_ALLOWED_ORIGINS),
]);

app.use(express.json());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (allowedOrigins.has(normalizedOrigin)) return callback(null, true);
    if (
      !isProduction &&
      /^https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2|192\.168\.\d+\.\d+)(:\d+)?$/.test(normalizedOrigin)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
}));

// Static uploads directory for user profile pictures (respects UPLOADS_DIR when persistent disk is mounted)
app.use('/uploads', express.static(UPLOADS_ROOT, {
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
  }
}));

// API Routes
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/admin', adminRoutes);

// A simple POST route to test express.json() middleware (from Part 2)
app.post('/api/test-expense', (req, res) => {
  const { title, amount, category } = req.body;
  if (!title || !amount || !category) {
    return res.status(400).json({ error: 'Please provide title, amount, and category' });
  }
  res.status(201).json({ message: 'Expense received successfully!', receivedData: { title, amount, category } });
});

// Root Route
app.get('/', (req, res) => {
  res.send('Expense Tracker API Running');
});

// IMPORTANT: Error Middleware must always be the very LAST middleware!
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
