const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Proxy API requests to Electron backend if needed
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://localhost:9000', // Electron API port if you add one
      changeOrigin: true,
    })
  );
};