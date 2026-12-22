// Vercel runs this on every deploy: node build/build.mjs
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { render } from './render.mjs';

const read = async (n) => JSON.parse(await readFile(join('content', n + '.json'), 'utf8'));
// Drafts and photo requests appear only on Vercel preview deployments, or locally with --preview.
const preview = process.env.VERCEL_ENV === 'preview' || process.argv.includes('--preview');
const pages = render({
  site: await read('site'), brands: await read('brands'), projects: await read('projects'), photos: await read('photos'),
  preview, optimize: Boolean(process.env.VERCEL)
});
await rm('dist', { recursive: true, force: true });
await cp('static', 'dist', { recursive: true });
for (const [path, html] of Object.entries(pages)) {
  const file = join('dist', path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
console.log(`Built ${Object.keys(pages).length} files${preview ? ' (owner preview)' : ''}`);
