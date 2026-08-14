require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const orderRoutes = require('./routes/orders');
const returnRoutes = require('./routes/returns');
const productRoutes = require('./routes/products');
const verifyRoutes = require('./routes/verify');
const adminRoutes = require('./routes/admin');
const faqRoutes = require('./routes/faq');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 4000;

// Rate limiting — tighten on sensitive endpoints
const standardLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false });
const verifyLimiter  = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { success: false, message: 'Too many verification attempts. Please try again in 15 minutes.' } });
const faqLimiter     = rateLimit({ windowMs: 60 * 1000, max: 10, message: { success: false, message: 'Too many requests. Please slow down.' } });

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));
app.use(standardLimiter);

// Routes
app.use('/api/orders', orderRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/products', productRoutes);
app.use('/api/verify', verifyLimiter, verifyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/faq', faqLimiter, faqRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Northstar Support API is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found' });
});

app.use(errorHandler);

// Only start listening when run directly — not when required by tests
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ Northstar Support API running on http://localhost:${PORT}`);
    if (!process.env.RESEND_API_KEY)   console.log('  ℹ️  RESEND_API_KEY not set — emails will be logged only');
    if (!process.env.OPENAI_API_KEY)   console.log('  ℹ️  OPENAI_API_KEY not set — FAQ will use keyword search only');
  });
}

module.exports = app;
