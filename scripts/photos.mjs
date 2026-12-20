// Downloads the card photos listed in src/site/photos.js from Unsplash, already resized and
// compressed (AVIF + WebP), into public/photos/. Called by scripts/pages.mjs before the pages are
// written. Files that already exist are kept, so this only downloads what is missing.
// If Unsplash can't be reached, the build still succeeds: the cards just show a plain colour.
import { mkdir, writeFile, stat } from 'node:fs/promises';
import { photos, photoSizes, photoFile } from '../src/site/photos.js';

const PUBLIC = new URL('../public', import.meta.url);
const FORMATS = [
  { ext: 'avif', q: 50 },
  { ext: 'webp', q: 70 },
];

const exists = (url) => stat(url).then((s) => s.size > 1000, () => false);
const fileUrl = (path) => new URL(`${PUBLIC.pathname}${path}`, 'file://');
const source = (p, size, fmt) => {
  const q = new URLSearchParams({ w: size.w, h: size.h, fit: 'crop', fm: fmt.ext, q: fmt.q });
  if (p.crop) q.set('crop', p.crop);
  for (const [k, v] of Object.entries(p.params || {})) q.set(k, v);
  return `https://images.unsplash.com/${p.id}?${q}`;
};

async function download(from, to) {
  const res = await fetch(from, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1000) throw new Error('empty image');
  await writeFile(to, buf);
}

// Returns the set of "group/key" photos whose files are all present.
export async function fetchPhotos() {
  await mkdir(fileUrl('/photos'), { recursive: true });

  const jobs = [];
  for (const [group, items] of Object.entries(photos)) {
    for (const [key, p] of Object.entries(items)) {
      for (const size of photoSizes[group]) {
        for (const fmt of FORMATS) {
          jobs.push({ id: `${group}/${key}`, from: source(p, size, fmt), to: fileUrl(photoFile(group, key, size.w, fmt.ext)) });
        }
      }
    }
  }

  const missing = [];
  for (const job of jobs) if (!(await exists(job.to))) missing.push(job);

  if (missing.length) {
    // One quick check first, so an offline build doesn't wait on every file.
    let online = true;
    try {
      await fetch('https://images.unsplash.com/', { method: 'HEAD', signal: AbortSignal.timeout(5000) });
    } catch {
      online = false;
    }
    if (online) {
      const queue = [...missing];
      const worker = async () => {
        for (let job = queue.shift(); job; job = queue.shift()) {
          try {
            await download(job.from, job.to);
          } catch (e) {
            console.warn(`[photos] ${job.id}: ${e.message}`);
          }
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
    } else {
      console.warn(`[photos] Unsplash not reachable: ${missing.length} photo files missing, cards show a plain colour.`);
    }
  }

  const ready = new Set(jobs.map((j) => j.id));
  for (const job of jobs) if (!(await exists(job.to))) ready.delete(job.id);
  console.log(`[photos] ${ready.size} of ${new Set(jobs.map((j) => j.id)).size} photos ready`);
  return ready;
}
