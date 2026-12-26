import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import {createServer} from 'http';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  const httpServer = createServer(app);

  if (!IS_PROD) {
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrEnabled,
        ws: hmrEnabled ? {server: httpServer} : false,
        watch: hmrEnabled ? {} : null,
      },
      appType: 'spa',
    });
    if (!hmrEnabled) {
      // Unregister any stale dev-mode Service Worker that may have been cached earlier.
      app.get('/dev-sw.js', (_req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.end(
          `self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',async()=>{const ks=await caches.keys();await Promise.all(ks.map((k)=>caches.delete(k)));await self.registration.unregister();});`,
        );
      });
      // Stub vite-plugin-pwa's virtual dev entry point so cached HTML tabs never call import.meta.hot.send().
      app.use('/@vite-plugin-pwa/pwa-entry-point-loaded', (_req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.end('export default function registerDevSW() {}');
      });
      // Vite 8 middlewareMode still injects /@vite/client that tries to connect
      // to port 24678 even when hmr/ws are false. Skip WS connect, stub createConnection,
      // guard send(), avoid SendBeforeConnectError, and prevent browser/proxy caching.
      app.use('/@vite/client', async (_req: Request, res: Response, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed?.code) {
            next();
            return;
          }
          const patched = transformed.code
            .replace('transport.connect(createHMRHandler(handleMessage));', 'void 0;')
            .replace(
              'else throw new SendBeforeConnectError("send was called before connect");',
              'else return;',
            )
            .replace(
              /createConnection:\s*\(\)\s*=>\s*new WebSocket\([^)]*\)/g,
              'createConnection: () => ({ readyState: 3, addEventListener() {}, removeEventListener() {}, send() {}, close() {} })',
            )
            .replace('ws.send(JSON.stringify(data));', 'ws?.send(JSON.stringify(data));');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.end(patched);
        } catch {
          next();
        }
      });
    }
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).end();
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
