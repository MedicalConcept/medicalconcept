import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { cacheLife } from 'next/cache';
import sharp from 'sharp';
import { instagramCode } from './blocks';
import { dataPath } from './data-path';
import { storeCover } from './embeds';

/**
 * Latest posts of the company's Instagram account (Instagram API with Instagram
 * Login). Photos are copied to the server: Meta's image links expire, and
 * visitors' browsers never have to contact Instagram.
 *
 * INSTAGRAM_ACCESS_TOKEN is the first token. Tokens die after 60 days, so the
 * site renews it weekly and keeps the current one in .data/ (never committed).
 */
export interface InstagramPost {
  id: string;
  caption: string;
  permalink: string;
  timestamp: string;
  isVideo: boolean;
}

export interface InstagramFeed {
  username: string;
  posts: InstagramPost[];
}

interface State extends InstagramFeed {
  /** Hash of the .env token this state started from: a new .env token wins. */
  source: string;
  token: string;
  renewedAt: number;
}

interface ApiMedia {
  id: string;
  caption?: string;
  media_type: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
}

const API = process.env.INSTAGRAM_API_URL || 'https://graph.instagram.com';
const POSTS = 4;
const RENEW_AFTER = 7 * 24 * 3600 * 1000;

const dataDir = () => dataPath('instagram');
const stateFile = () => path.join(dataDir(), 'state.json');
const imageFile = (id: string) => path.join(dataDir(), `${id}.webp`);

/** Post photo stored on the server, or null. */
export async function readInstagramImage(id: string): Promise<Buffer | null> {
  if (!/^\d{1,30}$/.test(id)) return null;
  return readFile(imageFile(id)).catch(() => null);
}

async function callApi<T>(endpoint: string, params: Record<string, string>, token?: string): Promise<T> {
  const res = await fetch(`${API}/${endpoint}?${new URLSearchParams(params)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: { message?: string; code?: number } } | null;
    throw new Error(`${endpoint} ${res.status}: ${body?.error?.message ?? 'no details'} (code ${body?.error?.code ?? '-'})`);
  }
  return res.json() as Promise<T>;
}

async function saveState(state: State) {
  const temp = `${stateFile()}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(state), { mode: 0o600 });
  await rename(temp, stateFile());
}

/** Stores a 4:5 copy of the photo; false when it cannot be fetched. */
async function storeImage(media: ApiMedia): Promise<boolean> {
  const file = imageFile(media.id);
  if (await stat(file).catch(() => null)) return true;
  const url = media.thumbnail_url || media.media_url;
  if (!url) return false;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return false;
    const image = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(640, 800, { fit: 'cover' })
      .webp({ quality: 78 })
      .toBuffer();
    await writeFile(file, image);
    return true;
  } catch {
    return false;
  }
}

async function removeOldImages(keep: InstagramPost[]) {
  const wanted = new Set(keep.map((p) => `${p.id}.webp`));
  for (const name of await readdir(dataDir())) {
    // Pages cached a little earlier may still show recently dropped posts.
    const file = path.join(dataDir(), name);
    if (!/^\d+\.webp$/.test(name) || wanted.has(name)) continue;
    const info = await stat(file).catch(() => null);
    if (info && Date.now() - info.mtimeMs > 30 * 24 * 3600 * 1000) await unlink(file).catch(() => {});
  }
}

/** Refreshed about every hour. Keeps the last known posts when Instagram fails. */
export async function getInstagramFeed(): Promise<InstagramFeed | null> {
  'use cache';
  const envToken = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  if (!envToken) {
    cacheLife('minutes');
    return null;
  }

  const source = createHash('sha256').update(envToken).digest('hex');
  const saved = await readFile(stateFile(), 'utf8').then((s) => JSON.parse(s) as State, () => null);
  let state: State =
    saved?.source === source
      ? saved
      : { source, token: envToken, renewedAt: Date.now(), username: saved?.username ?? '', posts: saved?.posts ?? [] };

  try {
    await mkdir(dataDir(), { recursive: true });

    if (Date.now() - state.renewedAt > RENEW_AFTER) {
      try {
        const renewed = await callApi<{ access_token: string }>('refresh_access_token', {
          grant_type: 'ig_refresh_token',
          access_token: state.token,
        });
        state = { ...state, token: renewed.access_token, renewedAt: Date.now() };
        await saveState(state);
      } catch (error) {
        // Still valid for weeks: retried at the next refresh.
        console.error('[instagram] token renewal failed:', error instanceof Error ? error.message : 'unknown error');
      }
    }

    const [me, media] = await Promise.all([
      callApi<{ username: string }>('me', { fields: 'username' }, state.token),
      callApi<{ data: ApiMedia[] }>(
        'me/media',
        { fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp', limit: String(POSTS * 2) },
        state.token
      ),
    ]);

    const stored = await Promise.all(media.data.map(storeImage));
    const posts = media.data
      .filter((m, i) => stored[i] && m.permalink.startsWith('https://www.instagram.com/'))
      .slice(0, POSTS)
      .map((m) => ({
        id: m.id,
        caption: (m.caption ?? '').replace(/\s+/g, ' ').trim().slice(0, 300),
        permalink: m.permalink,
        timestamp: m.timestamp,
        isVideo: m.media_type === 'VIDEO',
      }));

    state = { ...state, username: me.username, posts };
    await saveState(state);
    await removeOldImages(posts);
    cacheLife('hours');
  } catch (error) {
    console.error('[instagram] feed update failed:', error instanceof Error ? error.message : 'unknown error');
    cacheLife('minutes');
  }

  return state.posts.length ? { username: state.username, posts: state.posts } : null;
}

/** What an article keeps of a post, so that it survives the four latest ones shown on the blog. */
export type LinkedPost = InstagramPost;

const LIST_FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
const LIST_MS = 60_000;
let latest: { at: number; media: ApiMedia[] } | null = null;
/** Answers to pasted links, including "not ours", so that typing doesn't call Instagram each time. */
const asked = new Map<string, { at: number; media: ApiMedia | null }>();

async function currentToken() {
  const envToken = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  if (!envToken) return null;
  const saved = await readFile(stateFile(), 'utf8').then((s) => JSON.parse(s) as State, () => null);
  return saved?.source === createHash('sha256').update(envToken).digest('hex') ? saved.token : envToken;
}

const toPost = (m: ApiMedia): LinkedPost => ({
  id: m.id, caption: (m.caption ?? '').replace(/\s+/g, ' ').trim().slice(0, 300), permalink: m.permalink, timestamp: m.timestamp, isVideo: m.media_type === 'VIDEO',
});

async function latestMedia() {
  if (latest && Date.now() - latest.at < LIST_MS) return latest.media;
  const token = await currentToken();
  if (!token) return [];
  const { data } = await callApi<{ data: ApiMedia[] }>('me/media', { fields: LIST_FIELDS, limit: '24' }, token);
  latest = { at: Date.now(), media: data };
  return data;
}

/** The account's recent posts, for choosing one in the editor. */
export async function getRecentPosts(): Promise<LinkedPost[]> {
  const media = await latestMedia();
  await mkdir(dataDir(), { recursive: true });
  const stored = await Promise.all(media.map(storeImage));
  return media.filter((_, index) => stored[index]).map(toPost);
}

/** The post at this address, if it is one of the account's. Keeps its picture for the article. */
export async function findPost(url: string): Promise<LinkedPost | null> {
  const code = instagramCode(url);
  if (!code) return null;
  const known = asked.get(code);
  let media = known && Date.now() - known.at < 5 * LIST_MS ? known.media : undefined;
  if (media === undefined) {
    const isIt = (m: ApiMedia) => instagramCode(m.permalink) === code;
    media = (await latestMedia()).find(isIt) ?? null;
    const token = media ? null : await currentToken();
    let after = '';
    for (let page = 0; token && !media && page < 10; page++) {
      const answer = await callApi<{ data: ApiMedia[]; paging?: { cursors?: { after?: string }; next?: string } }>(
        'me/media', { fields: LIST_FIELDS, limit: '100', ...(after && { after }) }, token
      );
      media = answer.data.find(isIt) ?? null;
      after = answer.paging?.next ? answer.paging.cursors?.after ?? '' : '';
      if (!after) break;
    }
    if (asked.size > 200) asked.clear();
    asked.set(code, { at: Date.now(), media });
  }
  if (!media) return null;
  const found = media;
  await mkdir(dataDir(), { recursive: true });
  await storeCover(`ig-${found.id}`, async () => ((await storeImage(found)) ? readInstagramImage(found.id) : null));
  return toPost(found);
}
