module.exports = {
  apps: [
    {
      name: 'eduhub-api',
      script: 'dist/server.js',
      cwd: './api',
      instances: 1,
      autorestart: true,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
    },
    {
      name: 'eduhub-worker',
      script: 'dist/worker.js',
      cwd: './api',
      instances: 1,
      autorestart: true,
      max_memory_restart: '256M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
