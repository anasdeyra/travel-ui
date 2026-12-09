// Downloads the carrier logos bundled with travel-ui (ADR 0005).
// Run by a human with `npm run logos` (network). Not part of CI.
import { createHash } from 'node:crypto';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const VERSION = '0.6.4';
const BASE = `https://cdn.jsdelivr.net/npm/soaring-symbols@${VERSION}/`;
const REPO_URL = 'https://github.com/soaring-symbols/soaring-symbols';
// Codes shared by two live entries: the human choice. Any other ambiguity throws.
const OVERRIDES = { AS: 'alaska-airlines', AV: 'avianca' };
// Codes removed on an owner's request. Skipped at selection, so `npm run logos` never brings them back.
const EXCLUDE = new Set([]);
const CODE_RE = /^[A-Z0-9]{2}$/;
const SLUG_RE = /^[a-z0-9-]+$/;
const FETCH_TIMEOUT_MS = 30_000;
const MAX_BYTES = 64 * 1024;
const OUT = fileURLToPath(new URL('../assets/carriers/', import.meta.url));
const CODES_FILE = fileURLToPath(new URL('../src/atoms/CarrierLogo/carrierCodes.ts', import.meta.url));

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

async function get(path) {
  const res = await fetch(BASE + path, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${res.status} ${BASE + path}`);
  return Buffer.from(await res.arrayBuffer());
}

/** Rejects anything that is not a plain, script-free SVG. Returns the problem, or null. */
function problem(buf) {
  const text = buf.toString('utf8');
  if (buf.length > MAX_BYTES) return `larger than ${MAX_BYTES} bytes`;
  if (!/^\s*(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/.test(text)) return 'does not start with <svg';
  if (/<script/i.test(text)) return 'contains <script';
  if (/\son\w+\s*=/i.test(text)) return 'contains an on* attribute';
  if (/<foreignObject/i.test(text)) return 'contains <foreignObject';
  if (/(?:href\s*=|url\()\s*["']?\s*(?:https?:|\/\/)/i.test(text)) return 'contains an external reference';
  if (/@import/i.test(text)) return 'contains @import';
  return null;
}

/** Runs `fn` over `items` with a small concurrency limit, keeping order. */
async function pool(items, fn, size = 12) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

// 1. Select entries.
const airlines = JSON.parse((await get('dist/airlines.json')).toString('utf8'));
const byCode = new Map();
for (const a of airlines) {
  if (!a.iata || a.cargo || a.ceased || a.defunct || a.iata_duplicate) continue;
  const code = a.iata.toUpperCase();
  if (EXCLUDE.has(code)) continue;
  // Code and slug end up in file paths, URLs and generated TypeScript: nothing else gets through.
  if (!CODE_RE.test(code)) throw new Error(`Invalid IATA code ${JSON.stringify(a.iata)} (slug ${JSON.stringify(a.slug)})`);
  if (typeof a.slug !== 'string' || !SLUG_RE.test(a.slug)) throw new Error(`Invalid slug ${JSON.stringify(a.slug)} for ${code}`);
  byCode.set(code, [...(byCode.get(code) ?? []), a]);
}
const selected = [];
for (const [code, entries] of [...byCode].sort(([a], [b]) => (a < b ? -1 : 1))) {
  let entry = entries[0];
  if (entries.length > 1) {
    entry = entries.find((e) => e.slug === OVERRIDES[code]);
    if (!entry) throw new Error(`Ambiguous IATA code ${code}: ${entries.map((e) => e.slug).join(', ')}. Add it to OVERRIDES.`);
  }
  selected.push([code, entry]);
}

// 2. Fetch marks.
const skipped = [];
const rejected = [];
const results = await pool(selected, async ([code, entry]) => {
  const assets = entry.assets ?? {};
  const mark = assets.icon?.color ? 'icon' : assets.logo?.color ? 'logo' : null;
  if (!mark) {
    skipped.push(code);
    return null;
  }
  const dir = `dist/airlines/${entry.slug}/`;
  const light = await get(`${dir}${mark}.svg`);
  let dark = 'none';
  let darkBuf = null;
  if (assets[mark].dark === true) {
    darkBuf = await get(`${dir}${mark}-dark.svg`); // a 404 here throws: catalog and files disagree
    dark = sha256(darkBuf) === sha256(light) ? 'same' : 'file';
  }
  for (const [name, buf] of [[`${code}.svg`, light], ...(dark === 'file' ? [[`${code}-dark.svg`, darkBuf]] : [])]) {
    const why = problem(buf);
    if (why) rejected.push(`${name}: ${why}`);
  }
  return { code, slug: entry.slug, mark, dark, light, darkBuf: dark === 'file' ? darkBuf : null };
});
if (rejected.length) throw new Error(`Rejected files, nothing written:\n${rejected.join('\n')}`);
const kept = results.filter(Boolean);

const [license, disclaimer] = await Promise.all([get('LICENSE'), get('DISCLAIMER.md')]);

// 3. Write.
await mkdir(OUT, { recursive: true });
for (const f of await readdir(OUT)) if (f.endsWith('.svg')) await rm(OUT + f);
const files = {};
for (const r of kept) {
  await writeFile(`${OUT}${r.code}.svg`, r.light);
  const entry = { slug: r.slug, mark: r.mark, dark: r.dark, bytes: r.light.length, sha256: sha256(r.light) };
  if (r.darkBuf) {
    await writeFile(`${OUT}${r.code}-dark.svg`, r.darkBuf);
    entry.darkBytes = r.darkBuf.length;
    entry.darkSha256 = sha256(r.darkBuf);
  }
  files[r.code] = entry;
}
const manifest = { source: 'soaring-symbols', version: VERSION, url: REPO_URL, files };
await writeFile(`${OUT}manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`);
await writeFile(`${OUT}LICENSE`, license);
await writeFile(`${OUT}DISCLAIMER.md`, disclaimer);
await writeFile(
  `${OUT}README.md`,
  `# Carrier logos

Airline logos for the \`CarrierLogo\` component, downloaded from [Soaring Symbols](${REPO_URL}) ${VERSION} by \`npm run logos\`. Do not edit the files by hand.

**These marks are trademarks of their owners.** They are not covered by the travel-ui MIT licence, nor by any licence from Soaring Symbols (only its code and catalog data are MIT, see \`LICENSE\`). Read \`DISCLAIMER.md\` before using them. See also \`docs/adr/0005-carrier-logos-from-soaring-symbols.md\`.

## Files

- \`<IATA>.svg\`: the light mark (the icon, or the logo when the airline has no icon). IATA code in upper case.
- \`<IATA>-dark.svg\`: the dark variant, only when the source ships one that differs from the light file.
- \`manifest.json\`: source version, and per code the source slug, mark type, dark class (\`file\`, \`same\` or \`none\`), sizes and sha256.
- \`LICENSE\`, \`DISCLAIMER.md\`: upstream copies.

## Update

\`npm run logos\` (needs the network). Change \`VERSION\` in \`scripts/download-carrier-logos.mjs\` to move to another release. The script also regenerates \`src/atoms/CarrierLogo/carrierCodes.ts\`.

## Removal request from an owner

Delete the code's SVG file(s), remove the code from \`src/atoms/CarrierLogo/carrierCodes.ts\` (and its entry in \`manifest.json\`), and publish. \`CarrierLogo\` then shows the text fallback for that carrier. The next \`npm run logos\` would bring the carrier back, so also add its IATA code to \`EXCLUDE\` in \`scripts/download-carrier-logos.mjs\` (skipped at selection).
`,
);

// 4. Generate the code lists.
const all = Object.keys(files);
const darkCodes = all.filter((c) => files[c].dark === 'file');
const tileCodes = all.filter((c) => files[c].dark === 'none');
const set = (codes) => `new Set('${codes.join(' ')}'.split(' '))`;
await mkdir(fileURLToPath(new URL('../src/atoms/CarrierLogo/', import.meta.url)), { recursive: true });
await writeFile(
  CODES_FILE,
  `// Generated by scripts/download-carrier-logos.mjs from soaring-symbols@${VERSION}. Do not edit.

/** IATA codes with a logo file \`<IATA>.svg\` in assets/carriers/. */
export const carrierCodes: ReadonlySet<string> = ${set(all)};

/** Subset of carrierCodes with a separate dark variant \`<IATA>-dark.svg\`. */
export const carrierDarkCodes: ReadonlySet<string> = ${set(darkCodes)};

/** Subset of carrierCodes with no dark variant: shown on the logo tile in the dark scheme. */
export const carrierTileCodes: ReadonlySet<string> = ${set(tileCodes)};
`,
);

// 5. Summary.
const bytes = kept.reduce((n, r) => n + r.light.length + (r.darkBuf?.length ?? 0), 0);
const same = all.length - darkCodes.length - tileCodes.length;
console.log(`soaring-symbols@${VERSION}: ${all.length} codes (${darkCodes.length} swap, ${same} dark-safe, ${tileCodes.length} tile)`);
console.log(`${all.length + darkCodes.length} SVG files, ${bytes} bytes`);
console.log(`skipped (no mark): ${skipped.sort().join(' ') || 'none'}`);
console.log(`logo-only: ${kept.filter((r) => r.mark === 'logo').map((r) => r.code).join(' ')}`);
