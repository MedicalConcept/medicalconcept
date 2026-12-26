import { checkUser } from '@/lib/auth/session';
import { PRIVATE_HEADERS } from '@/lib/cms/uploads';
import { getRecentPosts } from '@/lib/instagram';
import t from '@/locales/fr/cms.json';

const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeZone: 'Africa/Tunis' });

/** The recent Instagram posts, for choosing one in the article editor. */
export async function GET() {
  if (typeof (await checkUser('editor')) === 'string') return Response.json({ error: t.media.upload.signedOut }, { status: 403, headers: PRIVATE_HEADERS });
  try {
    const posts = await getRecentPosts();
    return Response.json({ posts: posts.map((post) => ({ ...post, date: date.format(new Date(post.timestamp)) })) }, { headers: PRIVATE_HEADERS });
  } catch (error) {
    console.error('[instagram] posts not listed:', error instanceof Error ? error.message : 'unknown error');
    return Response.json({ error: t.articles.blocks.instagram.failed }, { status: 502, headers: PRIVATE_HEADERS });
  }
}
