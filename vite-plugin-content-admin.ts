import type { Plugin, Connect } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

/**
 * Dev-only admin API. Persists portfolio content to JSON files in public/data
 * and uploaded images to public/images. Never included in the production build
 * (apply: 'serve'), so the deployed site is fully static and read-only.
 *
 * Routes:
 *   POST   /__admin/:collection          create item  -> returns item
 *   PUT    /__admin/:collection/:id      update item  -> returns item
 *   DELETE /__admin/:collection/:id      delete item
 *   POST   /__admin/upload?name=foo.png  raw file body -> { url: '/images/...' }
 */

const COLLECTIONS = ['cases', 'posts'] as const;
type Collection = (typeof COLLECTIONS)[number];
type Item = Record<string, unknown> & { id: string };

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const ALLOWED_UPLOAD_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.avif', '.mp4', '.webm',
]);

const isCollection = (value: string): value is Collection =>
  (COLLECTIONS as readonly string[]).includes(value);

export default function contentAdmin(): Plugin {
  let root = process.cwd();

  const dataFile = (collection: Collection) => path.join(root, 'public', 'data', `${collection}.json`);
  const imagesDir = () => path.join(root, 'public', 'images');

  async function readCollection(collection: Collection): Promise<Item[]> {
    try {
      const raw = await fs.readFile(dataFile(collection), 'utf8');
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Item[]) : [];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    }
  }

  // Write to a temp file then rename, so a crash never leaves half-written JSON.
  async function writeCollection(collection: Collection, items: Item[]) {
    const file = dataFile(collection);
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(items, null, 2)}\n`, 'utf8');
    await fs.rename(tmp, file);
  }

  function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      let size = 0;
      req.on('data', (chunk: Buffer) => {
        size += chunk.length;
        if (size > limit) {
          reject(new Error(`Arquivo maior que ${Math.round(limit / 1024 / 1024)}MB.`));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => resolve(Buffer.concat(chunks)));
      req.on('error', reject);
    });
  }

  function send(res: ServerResponse, status: number, body: unknown) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(body));
  }

  function safeFileName(original: string) {
    const ext = path.extname(original).toLowerCase();
    if (!ALLOWED_UPLOAD_EXT.has(ext)) {
      throw new Error(`Extensão não permitida: ${ext || '(nenhuma)'}`);
    }
    const base = path
      .basename(original, path.extname(original))
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'arquivo';
    return `${base}-${Date.now().toString(36)}${ext}`;
  }

  async function handleUpload(req: IncomingMessage, url: URL, res: ServerResponse) {
    const name = url.searchParams.get('name') ?? '';
    const fileName = safeFileName(name);
    const body = await readBody(req, MAX_UPLOAD_BYTES);
    if (body.length === 0) throw new Error('Arquivo vazio.');
    await fs.mkdir(imagesDir(), { recursive: true });
    await fs.writeFile(path.join(imagesDir(), fileName), body);
    send(res, 201, { url: `/images/${fileName}` });
  }

  async function handleCollection(
    req: IncomingMessage,
    res: ServerResponse,
    collection: Collection,
    id: string | undefined,
  ) {
    const items = await readCollection(collection);

    if (req.method === 'POST' && !id) {
      const input = JSON.parse((await readBody(req, 5 * 1024 * 1024)).toString('utf8')) as Record<string, unknown>;
      const item: Item = {
        ...input,
        id: randomUUID(),
        created_at: new Date().toISOString(),
      };
      items.push(item);
      await writeCollection(collection, items);
      return send(res, 201, item);
    }

    if (!id) return send(res, 405, { error: 'Método não suportado.' });
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return send(res, 404, { error: 'Item não encontrado.' });

    if (req.method === 'PUT') {
      const input = JSON.parse((await readBody(req, 5 * 1024 * 1024)).toString('utf8')) as Record<string, unknown>;
      // id and created_at are owned by the server.
      const updated: Item = { ...items[index], ...input, id, created_at: items[index].created_at };
      items[index] = updated;
      await writeCollection(collection, items);
      return send(res, 200, updated);
    }

    if (req.method === 'DELETE') {
      items.splice(index, 1);
      await writeCollection(collection, items);
      return send(res, 200, { ok: true });
    }

    return send(res, 405, { error: 'Método não suportado.' });
  }

  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (!req.url?.startsWith('/__admin/')) return next();

    const url = new URL(req.url, 'http://localhost');
    const [, , collection, id] = url.pathname.split('/');

    const run = async () => {
      if (collection === 'upload' && req.method === 'POST') {
        return handleUpload(req, url, res);
      }
      if (isCollection(collection)) {
        return handleCollection(req, res, collection, id ? decodeURIComponent(id) : undefined);
      }
      return send(res, 404, { error: 'Rota não encontrada.' });
    };

    run().catch((error: unknown) => {
      console.error('[content-admin] Erro:', error);
      send(res, 400, { error: error instanceof Error ? error.message : 'Erro desconhecido.' });
    });
  };

  return {
    name: 'content-admin',
    apply: 'serve',
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
