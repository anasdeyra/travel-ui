// Screenshots every component state for the review in docs/dev/ux.md.
// `npm run shots` (all) or `npm run shots -- search` (ids starting with a prefix). Open screenshots/index.html.
// Starts its own Storybook on port 6007, or uses the one at STORYBOOK_URL.
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const out = 'screenshots';
const prefix = process.argv[2] ?? '';
const base = process.env.STORYBOOK_URL ?? 'http://localhost:6007';
// Never shoot a Storybook we did not ask for: it may be another checkout's.
if (!process.env.STORYBOOK_URL && (await fetch(base).catch(() => null))) {
  console.error(`Something already runs at ${base}. Stop it, or set STORYBOOK_URL=${base} to use it.`);
  process.exit(1);
}
const server = process.env.STORYBOOK_URL
  ? null
  : spawn('npx', ['storybook', 'dev', '-p', '6007', '--exact-port', '--ci'], { stdio: 'ignore' });

async function storyIndex() {
  for (let i = 0; i < 120; i++) {
    if (server && server.exitCode !== null) throw new Error('Storybook did not start. Run `npm run storybook` to see why.');
    try {
      const response = await fetch(`${base}/index.json`);
      if (response.ok) return Object.values((await response.json()).entries);
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`No Storybook at ${base}`);
}

// The stories that get the extra states: each popover or fold open, submit, dark and phone.
const MAIN = /--(default|traveler|agent)$/;
const OPENERS = ':is([aria-haspopup], [aria-expanded="false"], [role="combobox"], summary):visible';
const shots = [];
const failures = [];

async function shoot(browser, id, name, { width = 1000, globals = '', act } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  try {
    await page.goto(`${base}/iframe.html?id=${id}&viewMode=story${globals}`);
    await page.waitForSelector('#storybook-root > *', { timeout: 30000 });
    await page.waitForTimeout(900); // lets the play function finish
    const openers = await page.locator(OPENERS).count();
    if (act) {
      await act(page);
      await page.waitForTimeout(300);
    }
    // An open popover is placed against the viewport, so a full-page shot would misplace it.
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: !act, animations: 'disabled' });
    shots.push(name);
    return openers;
  } catch (error) {
    failures.push(`${name}: ${error.message.split('\n')[0]}`);
    return 0;
  } finally {
    await page.close();
  }
}

async function open(page, index) {
  // By keyboard: a sticky bar over the control does not block it. The handle survives the list changing on open.
  const opener = await page.locator(OPENERS).nth(index).elementHandle();
  await opener.press((await opener.getAttribute('role')) === 'combobox' ? 'ArrowDown' : 'Enter');
}

try {
  const ids = (await storyIndex()).filter((entry) => entry.type === 'story' && !entry.id.startsWith('foundations') && entry.id.startsWith(prefix)).map((entry) => entry.id);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out);
  const browser = await chromium.launch();
  const queue = [...ids];
  const worker = async () => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      const openers = await shoot(browser, id, id);
      if (!MAIN.test(id)) continue;
      await shoot(browser, id, `${id}__dark`, { globals: '&globals=scheme:dark' });
      await shoot(browser, id, `${id}__phone`, { width: 390 });
      if (/^(search|traveler)-/.test(id)) await shoot(browser, id, `${id}__submit`, { act: (page) => page.locator('[type="submit"]').first().click() });
      for (let i = 0; i < openers; i++) await shoot(browser, id, `${id}__open-${i + 1}`, { act: (page) => open(page, i) });
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  await browser.close();
  const figures = shots.sort().map((name) => `<figure><figcaption>${name}</figcaption><a href="${name}.png"><img loading="lazy" src="${name}.png"></a></figure>`);
  writeFileSync(
    `${out}/index.html`,
    `<!doctype html><meta charset="utf-8"><title>Screenshots</title><style>body{display:flex;flex-wrap:wrap;gap:16px;background:#888;font:13px sans-serif}figure{margin:0;width:460px;background:#fff}img{width:100%}</style>${figures.join('')}`,
  );
  console.log(`${shots.length} screenshots in ${out}/index.html`);
  if (failures.length) {
    console.error(`${failures.length} failed:\n${failures.join('\n')}`);
    process.exitCode = 1;
  }
} finally {
  server?.kill();
}
