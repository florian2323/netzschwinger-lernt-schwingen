// Eigener Port, damit dieses Projekt neben netzschwinger-nyc (Port 5173) laufen kann.
// Zwei Seiten: index.html (selbst spielen) und zuschauen.html (Bots lernen).
export default {
  server: { port: 5174, strictPort: true },
  build: { rollupOptions: { input: ['index.html', 'zuschauen.html'] } },
};
