// Sync games from the itch.io profile into the site.
//
// Reads the public profile page (no API key needed), then for every game:
// - records title, link and short description in src/data/itch.json
// - downloads the cover and screenshots into src/assets/games/<slug>/
//   when that folder has none yet (games already in the repo keep theirs)
//
// Runs before every build (npm run build) and on the daily scheduled deploy,
// so a game published on itch.io appears on the site by itself. It never fails
// the build: on a network error it keeps the last itch.json and moves on.

import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROFILE = 'https://d3xs.itch.io';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'src/data/itch.json');
const ASSETS = join(ROOT, 'src/assets/games');
const MAX_SHOTS = 10;
const UA = 'Mozilla/5.0 (portfolio itch.io sync)';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, as = 'text') {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.ok) return as === 'text' ? res.text() : Buffer.from(await res.arrayBuffer());
    if (res.status === 429 || res.status >= 500) {
      await sleep(1500 * attempt);
      continue;
    }
    throw new Error(`${res.status} ${url}`);
  }
  throw new Error(`gave up on ${url}`);
}

const decode = (s) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

function meta(html, prop) {
  const tag = html.match(new RegExp(`<meta[^>]*["']${prop}["'][^>]*>`, 'i'))?.[0];
  return tag ? decode(tag.match(/content="([^"]*)"/i)?.[1] ?? '') : '';
}

function parseProfile(html) {
  const games = [];
  // the game title links, whatever order their attributes come in
  for (const m of html.matchAll(/<a([^>]*game_link[^>]*)>([^<]+)<\/a>/g)) {
    const href = m[1].match(/href="(https:\/\/d3xs\.itch\.io\/([a-z0-9-]+))"/);
    if (!href || !/class="[^"]*title/.test(m[1])) continue;
    if (!games.some((g) => g.slug === href[2])) games.push({ url: href[1], slug: href[2], title: decode(m[2]) });
  }
  return games;
}

// The first real paragraph of the game's description, as plain text, cut at a
// sentence end near 240 characters (itch pages here carry no short summary)
function firstParagraph(html) {
  const start = html.indexOf('formatted_description');
  if (start < 0) return '';
  for (const m of html.slice(start).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const text = decode(m[1].replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ');
    if (text.length < 40) continue;
    if (text.length <= 260) return text;
    const cut = text.slice(0, 260);
    const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    return end > 80 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
  }
  return '';
}

function parseGame(html) {
  const list = html.slice(html.indexOf('screenshot_list'));
  const shots = [...list.matchAll(/href="(https:\/\/img\.itch\.zone\/[^"]+\/original\/[^"]+)"/g)].map((m) => m[1]);
  return {
    cover: meta(html, 'og:image'),
    description: firstParagraph(html),
    shots: [...new Set(shots)].slice(0, MAX_SHOTS),
  };
}

const ext = (url) => (url.match(/\.(png|jpe?g|gif|webp)(?:$|\?)/i)?.[1] ?? 'png').toLowerCase().replace('jpeg', 'jpg');

async function hasImages(slug) {
  const dir = join(ASSETS, slug);
  if (!existsSync(dir)) return false;
  return (await readdir(dir)).some((f) => f.startsWith('cover.'));
}

async function main() {
  let previous = [];
  try {
    previous = JSON.parse(await readFile(DATA, 'utf8'));
  } catch {}

  let games;
  try {
    games = parseProfile(await get(PROFILE));
  } catch (err) {
    console.warn(`[sync-itch] profile unavailable (${err.message}); keeping ${previous.length} known games`);
    return;
  }
  if (!games.length) {
    console.warn('[sync-itch] no games found on the profile; keeping the previous list');
    return;
  }

  const out = [];
  for (const g of games) {
    const known = previous.find((p) => p.slug === g.slug);
    let info = { description: known?.description ?? '' };
    const needImages = !(await hasImages(g.slug));
    if (needImages || !known) {
      try {
        await sleep(400);
        const page = parseGame(await get(g.url));
        info = { description: page.description };
        if (needImages && page.cover) {
          const dir = join(ASSETS, g.slug);
          await mkdir(dir, { recursive: true });
          await writeFile(join(dir, `cover.${ext(page.cover)}`), await get(page.cover, 'buffer'));
          let n = 1;
          for (const shot of page.shots) {
            await writeFile(join(dir, `s${String(n++).padStart(2, '0')}.${ext(shot)}`), await get(shot, 'buffer'));
          }
          console.log(`[sync-itch] ${g.slug}: cover + ${page.shots.length} screenshots`);
        }
      } catch (err) {
        console.warn(`[sync-itch] ${g.slug}: ${err.message}`);
      }
    }
    out.push({ slug: g.slug, title: g.title, url: g.url, description: info.description });
  }

  await writeFile(DATA, JSON.stringify(out, null, 2) + '\n');
  console.log(`[sync-itch] ${out.length} games on itch.io`);
}

main().catch((err) => console.warn(`[sync-itch] skipped: ${err.message}`));
