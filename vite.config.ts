import path from "path"
import type { IncomingMessage, ServerResponse } from "http"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv, type Plugin } from "vite"
import { inspectAttr } from 'plugin-inspect-react-code'

function nekoAiProxyPlugin(): Plugin {
  const createHandler = (env: Record<string, string>) => {
    return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
      if (req.url !== '/api/chat' || req.method !== 'POST') {
        return next();
      }

      const apiKey = env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY || '';
      const baseUrl = (env.OPENROUTER_BASE_URL || process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/+$/, '');
      const model = env.OPENROUTER_MODEL || process.env.OPENROUTER_MODEL || 'google/gemma-4-26b-a4b-it:free';

      if (!apiKey) {
        res.statusCode = 503;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Server API key not configured' }));
        return;
      }

      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');

        const upstream = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
            'HTTP-Referer': req.headers.origin || 'http://localhost:4173',
            'X-Title': 'Kibo Electronics - Neko AI',
          },
          body: JSON.stringify({
            model: body.model || model,
            messages: body.messages || [],
            temperature: 0.5,
          }),
        });

        const text = await upstream.text();
        res.statusCode = upstream.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(text);
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Proxy error' }));
      }
    };
  };

  return {
    name: 'neko-ai-proxy',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      server.middlewares.use(createHandler(env));
    },
    configurePreviewServer(server) {
      const env = loadEnv('production', process.cwd(), '');
      server.middlewares.use(createHandler(env));
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [inspectAttr(), react(), nekoAiProxyPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
