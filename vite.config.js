import {defineConfig} from 'vite';
// base relative : le dossier dist/ se publie tel quel sur GitHub Pages (ou n'importe quel sous-dossier).
export default defineConfig({
  base:'./',
  build:{chunkSizeWarningLimit:1600,rollupOptions:{output:{manualChunks:id=>id.includes('node_modules/phaser')?'phaser':undefined}}},
});
