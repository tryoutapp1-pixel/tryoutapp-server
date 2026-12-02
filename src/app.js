const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const { RENEWED_TOKEN_HEADER } = require('./utils/accessToken');

const app = express();

// Order matters: security headers, CORS, body parsing, routes, 404, errors.
app.use(helmet());
// The SPA runs on another origin; it must be allowed to read the renewed token.
app.use(cors({ exposedHeaders: [RENEWED_TOKEN_HEADER] }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ success: true, message: 'API is running' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
