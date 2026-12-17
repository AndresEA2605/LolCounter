import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const opggMiddleware = () => ({
  name: 'opgg-data-middleware',
  configureServer(server: import('vite').ViteDevServer) {
    server.middlewares.use('/api/opgg', async (req, res, next) => {
      try {
        const requestUrl = new URL(req.url ?? '', 'http://localhost');
        const parts = requestUrl.pathname.split('/').filter(Boolean);
        const kind = parts[0];
        const subject = parts[1];
        const lane = parts[2];
        let target: string;
        if (kind === 'tier' && parts.length === 2 && subject && /^[a-z]+$/.test(subject)) {
          const position = subject === 'all' ? '' : `position=${subject}&`;
          target = `https://op.gg/lol/champions?${position}region=global&tier=emerald_plus&type=ranked`;
        } else if (subject && lane && (kind === 'counters' || kind === 'build')) {
          target = `https://op.gg/lol/champions/${encodeURIComponent(subject)}/${kind}/${encodeURIComponent(lane)}?region=global&type=ranked&tier=emerald_plus`;
        } else {
          res.statusCode = 400;
          res.end('Invalid OP.GG request');
          return;
        }
        const response = await fetch(target, {
          headers: {
            'accept': 'text/html',
            'accept-language': 'en-US,en;q=0.9',
            'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
          },
          redirect: 'follow',
        });
        const html = await response.text();
        res.statusCode = response.ok ? 200 : response.status;
        res.setHeader('content-type', 'text/html; charset=utf-8');
        res.setHeader('cache-control', 'public, max-age=900');
        res.setHeader('access-control-allow-origin', '*');
        res.end(html);
      } catch (error) {
        next(error);
      }
    });
  },
  configurePreviewServer(server: import('vite').PreviewServer) {
    server.middlewares.use('/api/opgg', async (req, res, next) => {
      try {
        const requestUrl = new URL(req.url ?? '', 'http://localhost');
        const parts = requestUrl.pathname.split('/').filter(Boolean);
        const kind = parts[0];
        const subject = parts[1];
        const lane = parts[2];
        let target: string;
        if (kind === 'tier' && parts.length === 2 && subject && /^[a-z]+$/.test(subject)) {
          const position = subject === 'all' ? '' : `position=${subject}&`;
          target = `https://op.gg/lol/champions?${position}region=global&tier=emerald_plus&type=ranked`;
        } else if (subject && lane && (kind === 'counters' || kind === 'build')) {
          target = `https://op.gg/lol/champions/${encodeURIComponent(subject)}/${kind}/${encodeURIComponent(lane)}?region=global&type=ranked&tier=emerald_plus`;
        } else {
          res.statusCode = 400;
          res.end('Invalid OP.GG request');
          return;
        }
        const response = await fetch(target, {
          headers: {
            'accept': 'text/html',
            'accept-language': 'en-US,en;q=0.9',
            'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
          },
          redirect: 'follow',
        });
        const html = await response.text();
        res.statusCode = response.ok ? 200 : response.status;
        res.setHeader('content-type', 'text/html; charset=utf-8');
        res.setHeader('cache-control', 'public, max-age=900');
        res.setHeader('access-control-allow-origin', '*');
        res.end(html);
      } catch (error) {
        next(error);
      }
    });
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), opggMiddleware()],
  build: {
    rollupOptions: {
      output: {
        // React estable en su propio chunk: cambia el código de la app sin
        // invalidar la caché del framework en cada deploy.
        manualChunks(id) {
          const normalizedId = id.replaceAll('\\', '/');
          if (
            normalizedId.includes('/node_modules/react/') ||
            normalizedId.includes('/node_modules/react-dom/') ||
            normalizedId.includes('/node_modules/scheduler/')
          ) {
            return 'react';
          }
        },
      },
    },
  },
})
