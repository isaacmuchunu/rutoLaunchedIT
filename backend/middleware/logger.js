const morgan = require('morgan');

// Custom Morgan format for better logging
const logFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" - :response-time ms';

// Create logger middleware
const logger = morgan(logFormat, {
  skip: (req, res) => {
    // Skip logging for health checks and static files
    return req.url === '/api/health' || req.url.startsWith('/uploads/');
  },
  stream: {
    write: (message) => {
      // In production, you might want to use a proper logging service
      console.log(message.trim());
    }
  }
});

// Request logging middleware with additional info
const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      user: req.user ? req.user._id : 'anonymous'
    };

    // Log slow requests (>1000ms)
    if (duration > 1000) {
      console.warn('SLOW REQUEST:', JSON.stringify(logData));
    }

    // Log errors
    if (res.statusCode >= 400) {
      console.error('ERROR REQUEST:', JSON.stringify(logData));
    }
  });

  next();
};

module.exports = {
  logger,
  requestLogger
};