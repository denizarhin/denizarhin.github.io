import itch from './itch.json';
import { hasCover } from './images';

// Games, in the order the site shows them. Images come from src/data/images.ts
// (cover first, then screenshots), downloaded from each game's itch.io page.

type Text = { tr: string; en: string };

export interface Game {
  slug: string;
  title: string;
  itch: string;
  source?: string;
  inDevelopment?: boolean;
  /** The game's own colour, sampled from its art. Accents only; the CTA stays blue. */
  hue: string;
  tags: { tr: string[]; en: string[] };
  pitch: Text;
  /** Download size shown beside the play button, from itch.io. */
  download: string;
}

export interface FeaturedGame extends Game {
  facts: { label: Text; value: Text }[];
}

export const featured: FeaturedGame = {
  slug: 'too-many-presents',
  title: 'Too Many Presents',
  itch: 'https://d3xs.itch.io/too-many-presents',
  hue: '#f5c04a',
  tags: {
    tr: ['Birinci şahıs', 'Artımlı · Rahatlatıcı', 'Tek oyuncu', 'Unity'],
    en: ['First-person', 'Incremental · Cozy', 'Single player', 'Unity'],
  },
  pitch: {
    tr: 'Noel Baba, Noel arifesinde hediye fabrikasına kilitlendi; anahtar beş kat aşağıda, hediye yığınının dibindeki Altın Hediye’de. Paketleri aç, oyuncakları neşeye çevir, geliştir ve kazarak in.',
    en: 'Santa is locked in his gift factory on Christmas Eve, and the key is in the Golden Gift at the bottom of a pile five floors down. Unwrap, turn toys into Joy, upgrade, and dig your way down.',
  },
  download: 'Windows · 72 MB',
  facts: [
    { label: { tr: 'Tür', en: 'Genre' }, value: { tr: 'Artımlı · Simülasyon', en: 'Incremental · Simulation' } },
    { label: { tr: 'Oyuncu', en: 'Players' }, value: { tr: 'Tek oyuncu', en: 'Single player' } },
    { label: { tr: 'Kontrol', en: 'Input' }, value: { tr: 'Klavye/fare, gamepad', en: 'Keyboard/mouse, gamepad' } },
    { label: { tr: 'Motor', en: 'Engine' }, value: { tr: 'Unity', en: 'Unity' } },
  ],
};

const curated: Game[] = [
  {
    slug: 'kapalicarsi',
    title: 'Kapalıçarşı',
    itch: 'https://d3xs.itch.io/kapalicarsi',
    source: 'https://github.com/d3xsz/Kapalicarsi',
    inDevelopment: true,
    hue: '#e5484d',
    tags: { tr: ['3v3 saklambaç', 'Çevrim içi · LAN', '6 oyuncuya kadar'], en: ['3v3 hide-and-seek', 'Online · LAN', 'Up to 6 players'] },
    pitch: {
      tr: 'Kapalıçarşı’nın gerçek planından çıkarılmış haritada iki takım parasını tezgâhlara saklıyor, sonra kalabalığa karışıp rakibin parasını arıyor.',
      en: 'On a map cut from the Grand Bazaar’s real plan, two teams hide their money in the stalls, then blend into the crowd to hunt down the other team’s.',
    },
    download: 'Windows · macOS',
  },
  {
    slug: 'son-hasat',
    title: 'Son Hasat',
    itch: 'https://d3xs.itch.io/son-hasat',
    hue: '#b69cff',
    tags: { tr: ['Birinci şahıs', 'Gerilim · Bulmaca', '1–4 oyuncu, LAN co-op'], en: ['First-person', 'Tension · Puzzle', '1–4 players, LAN co-op'] },
    pitch: {
      tr: 'Sisli bir adada mahsur kalan oyuncular, yeraltı ve rüya bölgelerinde bulmaca çözerek ilerliyor. Arkadaşlarınla LAN üzerinden ya da tek başına oynanıyor.',
      en: 'Stranded on a foggy island, players push through underground and dream areas by solving puzzles. Play with friends over LAN, or alone.',
    },
    download: 'Windows · 142 MB',
  },
  {
    slug: 'eggous',
    title: 'Eggous',
    itch: 'https://d3xs.itch.io/eggous',
    inDevelopment: true,
    hue: '#7ed957',
    tags: { tr: ['Sosyal çıkarım', 'Fizik platform', '2–8 oyuncu, çevrim içi'], en: ['Social deduction', 'Physics platformer', '2–8 players, online'] },
    pitch: {
      tr: 'Oyuncular yuvaya ulaşmak için saman balyalarını üst üste diziyor; aralarında gizli bir sabotajcı var.',
      en: 'Players stack hay bales to build a path to the nest, with a secret saboteur among them.',
    },
    download: 'Windows · 47 MB',
  },
  {
    slug: 'polar-clash',
    title: 'Polar Clash',
    itch: 'https://d3xs.itch.io/polar-clash',
    source: 'https://github.com/d3xsz/Polar-Clash',
    hue: '#3fd8f0',
    tags: { tr: ['Yerel versus', 'Arcade · Fizik', '2 oyuncu, tek klavye'], en: ['Local versus', 'Arcade · Physics', '2 players, one keyboard'] },
    pitch: {
      tr: 'Arenanın iki yanında birer mıknatıs: ipini kullanıp topları çek, it ve rakibinin tarafına gönder.',
      en: 'A magnet on each side of the arena: use your rope to pull and push the balls over to your rival’s side.',
    },
    download: 'Windows · 48 MB',
  },
  {
    slug: 'takipci-avi',
    title: 'Takipçi Avı',
    itch: 'https://d3xs.itch.io/takipci-avi',
    hue: '#ff5fa2',
    tags: { tr: ['Yerel versus', 'Sosyal medya parodisi', '2 oyuncu'], en: ['Local versus', 'Social media parody', '2 players'] },
    pitch: {
      tr: 'Biri Influencer olup fareyle kalp topluyor, diğeri Hacker olup klavyeyle pop-up yağdırıyor. Her turda roller değişiyor.',
      en: 'One player is the Influencer collecting hearts with the mouse, the other a Hacker flooding the screen with pop-ups. Roles swap every round.',
    },
    download: 'Windows · 52 MB',
  },
  {
    slug: 'shadebound',
    title: 'SHADEBOUND',
    itch: 'https://d3xs.itch.io/shadebound',
    hue: '#ff7a59',
    tags: { tr: ['2D piksel art', 'Gizlilik · Bulmaca', 'Tek oyuncu'], en: ['2D pixel art', 'Stealth · Puzzle', 'Single player'] },
    pitch: {
      tr: 'İnsan ve gölge formu arasında geçerek güvenlik kameralarına yakalanmadan ilerle.',
      en: 'Switch between human and shadow form to slip past the security cameras.',
    },
    download: 'Windows · 31 MB',
  },
  {
    slug: 'aeternus-depth',
    title: 'Aeternus Depth',
    itch: 'https://d3xs.itch.io/aeternus-depth',
    hue: '#3ccf9a',
    tags: { tr: ['Roguelite', 'Lovecraft korku', 'Tek oyuncu'], en: ['Roguelite', 'Lovecraftian horror', 'Single player'] },
    pitch: {
      tr: 'Mariana Çukuru’na inen bir dalgıç zindanları temizleyip Cthulhu ile yüzleşiyor; oyun izometrik, 2D ve FPS kamera arasında geçiyor.',
      en: 'A diver descends the Mariana Trench, clears its dungeons and faces Cthulhu, switching between isometric, 2D and FPS cameras.',
    },
    download: 'Windows · 151 MB',
  },
];

// Games published on itch.io that are not written up above yet: added by
// scripts/sync-itch.mjs (runs before every build and daily), shown first as the
// newest, with their itch.io description, until they get a proper entry here.
const AUTO_HUES = ['#7aa8ff', '#f59e6b', '#c18cff', '#5fd4b0', '#ffb84d'];
const known = new Set([featured.slug, ...curated.map((g) => g.slug)]);
const auto: Game[] = (itch as { slug: string; title: string; url: string; description: string }[])
  .filter((g) => !known.has(g.slug) && hasCover(g.slug))
  .map((g, i) => ({
    slug: g.slug,
    title: g.title,
    itch: g.url,
    hue: AUTO_HUES[i % AUTO_HUES.length],
    tags: { tr: [], en: [] },
    pitch: { tr: g.description, en: g.description },
    download: '',
  }));

export const games: Game[] = [...auto, ...curated];
