import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  configFile: false,
  build: {
    outDir: 'www',
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(process.cwd(), 'www/app.js'),
      output: {
        entryFileNames: 'app.bundle.js',
        format: 'es'
      }
    }
  }
});
