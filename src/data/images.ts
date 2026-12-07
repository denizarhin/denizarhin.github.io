import type { ImageMetadata } from 'astro';

// Every game image in src/assets/games/<slug>/: cover.png is the itch.io cover,
// s*.{jpg,png} are its screenshots. All downloaded from the game's own itch.io page.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/games/*/*.{jpg,png}', { eager: true });

const bySlug: Record<string, { cover?: ImageMetadata; shots: { name: string; src: ImageMetadata }[] }> = {};
for (const [path, mod] of Object.entries(files)) {
  const [, slug, name] = path.match(/games\/([^/]+)\/([^/]+)$/)!;
  const entry = (bySlug[slug] ??= { shots: [] });
  if (name.startsWith('cover.')) entry.cover = mod.default;
  else entry.shots.push({ name, src: mod.default });
}
for (const entry of Object.values(bySlug)) entry.shots.sort((a, b) => a.name.localeCompare(b.name));

/** The owner's chosen order where it differs from file order. */
const ORDER: Record<string, string[]> = {
  'son-hasat': ['s4.jpg', 's1.jpg', 's5.jpg', 's6.jpg', 's3.jpg'],
};

export const hasCover = (slug: string) => Boolean(bySlug[slug]?.cover);

export function coverFor(slug: string): ImageMetadata {
  const cover = bySlug[slug]?.cover;
  if (!cover) throw new Error(`No cover.png for ${slug}`);
  return cover;
}

/** Screenshots only, without the cover. */
export function shotsFor(slug: string): ImageMetadata[] {
  const entry = bySlug[slug];
  if (!entry) return [];
  const order = ORDER[slug];
  if (!order) return entry.shots.map((s) => s.src);
  return order.map((n) => entry.shots.find((s) => s.name === n)!.src);
}
