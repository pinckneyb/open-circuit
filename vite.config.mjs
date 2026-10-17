const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

export default {
  base: process.env.BASE_PATH || '/',
  build: { outDir: 'dist' },
  server: { host: '0.0.0.0', port, strictPort: true, allowedHosts: true },
  preview: { host: '0.0.0.0', port, strictPort: true, allowedHosts: true },
};
