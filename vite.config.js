// Eigener Port, damit dieses Projekt neben netzschwinger-nyc (Port 5173) laufen kann.
// Seiten: index.html (Welt 1 selbst spielen), zuschauen.html (Bots lernen), welt2.html (Welt 2 selbst spielen), zuschauen2.html (Welt 2 zuschauen).
export default {
  server: { port: 5174, strictPort: true },
  build: { rollupOptions: { input: ['index.html', 'zuschauen.html', 'welt2.html', 'zuschauen2.html'] } },
};
