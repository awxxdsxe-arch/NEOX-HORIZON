// Restore the original MIT-licensed Strada runtime assets omitted from this fork.
// Pinned to a source commit whose runtime modules match this repository.
import { createHash } from 'node:crypto';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const sourceRepo = 'Leonxlnx/Strada';
const sourceCommit = '49c6e860c5370dbeac152e8b1a59f57cb88c219a';
const api = `https://api.github.com/repos/${sourceRepo}/git/trees/${sourceCommit}?recursive=1`;
const response = await fetch(api, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'NEOX-HORIZON-asset-restore' } });
if (!response.ok) throw new Error(`Could not read source asset manifest: HTTP ${response.status}`);
const manifest = await response.json();
if (!Array.isArray(manifest.tree)) throw new Error('Source asset manifest is incomplete');
const assets = manifest.tree.filter(item => item.type === 'blob' && item.path.startsWith('public/'));
const missing = [];
for (const item of assets) {
  const destination = resolve(process.cwd(), item.path);
  try { await access(destination); } catch { missing.push({ ...item, destination }); }
}
let cursor = 0;
async function worker() {
  while (cursor < missing.length) {
    const item = missing[cursor++];
    const url = `https://raw.githubusercontent.com/${sourceRepo}/${sourceCommit}/${item.path}`;
    const fileResponse = await fetch(url);
    if (!fileResponse.ok) throw new Error(`Asset download failed: ${item.path} (HTTP ${fileResponse.status})`);
    const bytes = Buffer.from(await fileResponse.arrayBuffer());
    if (bytes.length !== item.size) throw new Error(`Asset size mismatch: ${item.path}`);
    const gitHash = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
    if (gitHash !== item.sha) throw new Error(`Asset integrity check failed: ${item.path}`);
    await mkdir(dirname(item.destination), { recursive: true });
    await writeFile(item.destination, bytes);
    console.log(`[assets] restored ${item.path} (${bytes.length} bytes)`);
  }
}
await Promise.all(Array.from({ length: 6 }, () => worker()));
console.log(`[assets] ${missing.length} missing public assets restored; ${assets.length - missing.length} existing files preserved.`);
