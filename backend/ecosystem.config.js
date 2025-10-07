module.exports = {
  apps: [
    {
      name: 'promise-tracker-backend',
      script: 'server.js',
      instances: 'max', // Use all available CPU cores
      exec_mode: 'cluster', // Enable cluster mode
      env: {
        NODE_ENV: 'development',
        PORT: 5000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      // Logging
      log_file: './logs/combined.log',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      // Auto restart
      autorestart: true,
      max_memory_restart: '1G',
      // Graceful shutdown
      kill_timeout: 5000,
      // Health check
      health_check: {
        enabled: true,
        url: 'http://localhost:5000/api/health',
        interval: 30000, // 30 seconds
        timeout: 5000,
      },
    },
  ],
};