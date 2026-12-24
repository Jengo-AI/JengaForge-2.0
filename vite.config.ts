import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {guidePages, renderGuide, renderRobots, renderRootMeta, renderSitemap} from './scripts/public-discovery.mjs';

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env };
  const publicRelease = env.VITE_FIREBASE_RELEASE === 'production' && env.VITE_FIREBASE_PROJECT_ID === 'jengaforge-v2-production';
  // Set only after the privacy/consent setup in docs/POST_LAUNCH.md has been verified.
  const clarityProject = env.VITE_CLARITY_GUIDE_CONSENT_READY === 'true' ? env.VITE_CLARITY_PROJECT_ID ?? '' : '';
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'public-discovery',
        transformIndexHtml(html) {
          return html.replace('<!-- PUBLIC_DISCOVERY_META -->', renderRootMeta(publicRelease));
        },
        apply: 'build',
        closeBundle(error?: Error) {
          if (error) return;
          const dir = path.resolve(import.meta.dirname, 'dist');
          fs.mkdirSync(path.join(dir, 'guides'), {recursive: true});
          fs.writeFileSync(path.join(dir, 'robots.txt'), renderRobots(publicRelease));
          const sitemap = renderSitemap(publicRelease);
          if (sitemap) fs.writeFileSync(path.join(dir, 'sitemap.xml'), sitemap);
          for (const page of guidePages) {
            fs.writeFileSync(path.join(dir, page.path.slice(1)), renderGuide(page, publicRelease, clarityProject));
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
