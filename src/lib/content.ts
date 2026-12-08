import type { Case } from '../components/Case';

export type { Case };

export interface Post {
  id: string;
  title: string;
  description: string;
  video_url: string | null;
  image_url: string | null;
  post_link?: string | null;
  permalink?: string | null;
  slug?: string;
  created_at: string;
}

export type CaseInput = Omit<Case, 'id' | 'created_at'>;
export type PostInput = Omit<Post, 'id' | 'created_at'>;

/** True only on `npm run dev` — the admin API does not exist in the static build. */
export const isAdminAvailable = import.meta.env.DEV;

const byNewest = <T extends { created_at: string }>(a: T, b: T) =>
  b.created_at.localeCompare(a.created_at);

async function loadCollection<T extends { created_at: string }>(name: 'cases' | 'posts'): Promise<T[]> {
  // no-store so edits made in the admin show up immediately.
  const response = await fetch(`/data/${name}.json`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Falha ao carregar ${name}.json (HTTP ${response.status}).`);
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error(`${name}.json não contém uma lista.`);
  }
  return (data as T[]).sort(byNewest);
}

export const getCases = () => loadCollection<Case>('cases');
export const getPosts = () => loadCollection<Post>('posts');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Finds a case by id (UUID) or by its liveUrl slug. */
export async function getCase(idOrSlug: string): Promise<Case | undefined> {
  const cases = await getCases();
  return UUID_RE.test(idOrSlug)
    ? cases.find((c) => c.id === idOrSlug)
    : cases.find((c) => c.liveUrl === idOrSlug) ?? cases.find((c) => c.id === idOrSlug);
}

export async function getPostById(id: string) {
  return (await getPosts()).find((p) => p.id === id);
}

export async function getPostBySlug(slug: string) {
  const posts = await getPosts();
  return posts.find((p) => p.slug === slug) ?? posts.find((p) => p.id === slug);
}

/** Path used to open a case page. */
export const casePath = (c: Pick<Case, 'id' | 'liveUrl'>) => `/cases/${c.liveUrl || c.id}`;

/** Relative file names are assumed to live in public/images. */
export function normalizeMediaUrl(url: string | null | undefined): string | null {
  const value = url?.trim();
  if (!value) return null;
  if (/^(https?:)?\/\//.test(value) || value.startsWith('/') || value.startsWith('blob:')) {
    return value;
  }
  return `/images/${value}`;
}

// ---------- Admin (dev only) ----------

async function adminRequest<T>(method: string, path: string, body?: BodyInit, contentType?: string): Promise<T> {
  if (!isAdminAvailable) {
    throw new Error('O painel admin só funciona rodando localmente (npm run dev).');
  }
  const response = await fetch(`/__admin/${path}`, {
    method,
    body,
    headers: contentType ? { 'Content-Type': contentType } : undefined,
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `Erro HTTP ${response.status}`);
  }
  return data;
}

const json = (value: unknown) => JSON.stringify(value);

export const createCase = (input: CaseInput) =>
  adminRequest<Case>('POST', 'cases', json(input), 'application/json');
export const updateCase = (id: string, input: Partial<CaseInput>) =>
  adminRequest<Case>('PUT', `cases/${encodeURIComponent(id)}`, json(input), 'application/json');
export const deleteCase = (id: string) =>
  adminRequest<{ ok: true }>('DELETE', `cases/${encodeURIComponent(id)}`);

export const createPost = (input: PostInput) =>
  adminRequest<Post>('POST', 'posts', json(input), 'application/json');
export const updatePost = (id: string, input: Partial<PostInput>) =>
  adminRequest<Post>('PUT', `posts/${encodeURIComponent(id)}`, json(input), 'application/json');
export const deletePost = (id: string) =>
  adminRequest<{ ok: true }>('DELETE', `posts/${encodeURIComponent(id)}`);

/** Saves a file into public/images and returns its public URL. */
export async function uploadFile(file: File): Promise<string> {
  const { url } = await adminRequest<{ url: string }>(
    'POST',
    `upload?name=${encodeURIComponent(file.name)}`,
    file,
    file.type || 'application/octet-stream',
  );
  return url;
}
