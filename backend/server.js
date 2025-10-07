const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const csrf = require('csrf');
const compression = require('compression');
const swaggerUi = require('swagger-ui-express');
const config = require('./config');
const swaggerSpecs = require('./config/swagger');
const { logger, httpLogger } = require('./config/logger');

const app = express();

const csrfProtection = csrf();

// CSRF verification middleware
const verifyCsrf = (req, res, next) => {
  // Skip CSRF for auth routes and csrf-token
  if (req.path.startsWith('/api/auth') || req.path === '/api/csrf-token') {
    return next();
  }
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const token = req.headers['x-csrf-token'] || req.body._csrf;
    if (!token || !csrfProtection.verify(config.CSRF_SECRET, token)) {
      return res.status(403).json({ error: 'Invalid CSRF token' });
    }
  }
  next();
};

// Compression middleware
app.use(compression());

// Logging middleware
app.use(httpLogger);

// Security middleware
app.use(helmet());
app.use(cookieParser());
app.use(cors({
  origin: config.FRONTEND_URL,
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW,
  max: config.RATE_LIMIT_MAX
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: `${config.MAX_FILE_SIZE}mb` }));
app.use(express.urlencoded({ extended: true, limit: `${config.MAX_FILE_SIZE}mb` }));

// CSRF protection for state-changing requests
app.use('/api', verifyCsrf);

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/promises', require('./routes/promises'));
app.use('/api/users', require('./routes/users'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/votes', require('./routes/votes'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/subscriptions', require('./routes/subscriptions'));
app.use('/api/uploads', require('./routes/uploads'));
app.use('/api/exports', require('./routes/exports'));
app.use('/api/admin', require('./routes/admin'));

// CSRF token endpoint
app.get('/api/csrf-token', (req, res) => {
  const token = csrfProtection.create(config.CSRF_SECRET);
  res.cookie('csrf-token', token, {
    httpOnly: false, // Allow client to read
    secure: config.NODE_ENV === 'production',
    sameSite: 'strict'
  });
  res.json({ csrfToken: token });
});

// Health check
app.get('/api/health', (req, res) => {
  const healthcheck = {
    uptime: process.uptime(),
    message: 'OK',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    environment: config.NODE_ENV,
  };
  res.status(200).json(healthcheck);
});

// Readiness check
app.get('/api/ready', (req, res) => {
  if (mongoose.connection.readyState === 1) {
    res.status(200).json({ status: 'ready' });
  } else {
    res.status(503).json({ status: 'not ready' });
  }
});

// Metrics endpoint (basic)
app.get('/api/metrics', (req, res) => {
  const memUsage = process.memoryUsage();
  const metrics = {
    uptime: process.uptime(),
    memory: {
      rss: `${Math.round(memUsage.rss / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)} MB`,
      external: `${Math.round(memUsage.external / 1024 / 1024)} MB`,
    },
    cpu: process.cpuUsage(),
    pid: process.pid,
    version: process.version,
  };
  res.json(metrics);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Connect to MongoDB
mongoose.connect(config.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  logger.info('Connected to MongoDB');
  app.listen(config.PORT, () => {
    logger.info(`Server running on port ${config.PORT}`);
  });
})
.catch((error) => {
  logger.error('MongoDB connection error:', error);
  logger.info('Starting server without database connection for development...');
  app.listen(config.PORT, () => {
    logger.info(`Server running on port ${config.PORT} (without database)`);
  });
});

module.exports = app;