import { audit } from '@/lib/auth/request';
import { checkUser } from '@/lib/auth/session';
import { DOCUMENT_URL } from '@/lib/cms/blocks';
import { newFilename, storeFile } from '@/lib/cms/files';
import { DOCUMENT_MAX_MB } from '@/lib/cms/upload-rules';
import { isOwnRequest, PRIVATE_HEADERS, readUpload } from '@/lib/cms/uploads';
import t from '@/locales/fr/cms.json';

const answer = (body: object, status = 200) => Response.json(body, { status, headers: PRIVATE_HEADERS });

/** Receives the PDF of an article. */
export async function POST(request: Request) {
  if (!isOwnRequest(request)) return answer({ error: t.form.forbidden }, 403);
  const user = await checkUser('editor');
  if (typeof user === 'string') return answer({ error: user === 'signedOut' ? t.media.upload.signedOut : t.form.forbidden }, 403);
  const form = await readUpload(request, DOCUMENT_MAX_MB);
  if (typeof form === 'string') return answer({ error: t.form.errors[form].replace('{max}', String(DOCUMENT_MAX_MB)) }, 400);
  const file = form.get('file');
  if (!(file instanceof File) || !file.size) return answer({ error: t.form.errors.fileMissing }, 400);
  const content = Buffer.from(await file.arrayBuffer());
  if (!content.subarray(0, 5).equals(Buffer.from('%PDF-'))) return answer({ error: t.form.errors.notPdf }, 400);
  try {
    const filename = newFilename(file.name.replace(/\.pdf$/i, ''), 'pdf');
    await storeFile('documents', filename, content);
    await audit({ username: user.username, entity: 'document', entityId: filename, action: 'DOCUMENT_UPLOAD', details: filename });
    return answer({ url: DOCUMENT_URL + filename });
  } catch (error) {
    console.error('Document not saved:', error);
    return answer({ error: t.articles.blocks.pdf.failed }, 500);
  }
}
