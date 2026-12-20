import { FUNDERS } from './team';
// /grants (Waleed 2026-12-06): free compute now, the other grant programs by request. Single source for the page and its
// markdown twin. Rules: only compute is live; no invented numbers, users or partners; no place names, no hosting-location
// words; short copy. Numbers come from src/machines.js (GUEST_FREE) and src/gpu.js (the grant form on /gpu).
import { GUEST_FREE, FRONT } from './machines';
import { MAIL, TALK } from './talk';

// Requests go to the deploy API's waitlist (CORS open, rate-limited there): {email, source: 'grant-<program>', note}.
// The node stores email, country, source and the one-line note (deployd waitlist.note, 2026-12-06), nothing is sent.
// Admin on the node: lpdeploy.py admin waitlist-grants | waitlist-rm <email>.
// With TALK: {program, text, email?} to the queue people get an answer from; the old address files into the same queue.
export const GRANT_API = TALK ? 'https://deploy.logicpacks.io/v1/grants' : 'https://deploy.logicpacks.io/v1/waitlist';
export const NOTE_MAX = 300;

export const GRANTS_HERO = {
  kicker: 'Grants',
  title: 'Free compute for everyone. Instant.',
  lead: 'Live today: a free Linux workspace with no card, and GPU grants for your idea. More grant programs open by request.',
};

// What is live right now (compute only).
export const LIVE_NOW = [
  {
    id: 'machine',
    sprite: 'terminal',
    title: 'A free Linux workspace',
    body: `1 ${GUEST_FREE.size} workspace, ${GUEST_FREE.minutes} minutes a day. No card, no form.`,
    cmd: FRONT,
    links: [['Open in browser', '/m'], ['How it works', '/machines']],
  },
  {
    id: 'gpu',
    sprite: 'gpu',
    title: 'A GPU grant',
    body: 'GPU credits for your idea, 60 by default. A person reads every request.',
    links: [['Apply for a GPU', '/gpu#apply'], ['GPU prices', '/gpu']],
  },
];

export const BY_REQUEST = 'By request, limited: a few grants for a few people. Contact us; it may take longer.';

// One card per program. `source` is the waitlist tag; `live` only for compute. Waleed 2026-12-06 (cut list): only live or
// by-request programs (agentic, media and ads go to a few people by request: "limited"); no "coming soon" lines.
export const PROGRAMS = [
  {
    id: 'compute',
    source: 'grant-compute',
    title: 'Compute & GPUs',
    by: 'LogicPacks',
    byUrl: '/',
    sprite: 'server',
    status: 'live',
    body: 'Free Linux workspaces, in your browser or over ssh, and GPU grants for your idea.',
    links: [['Get a workspace', '/m'], ['Apply for a GPU', '/gpu#apply']],
  },
  {
    id: 'agents',
    source: 'grant-agents',
    title: 'Automation & agentic grants',
    by: 'DoLess',
    byUrl: 'https://doless.work',
    byLabel: 'doless.work',
    sprite: 'bot',
    status: 'request',
    body: 'Paid AI coding agents (Claude Code, Codex, OpenCode) as API credits through LogicPacks keys: your own capped key, never a shared login.',
  },
  {
    id: 'media',
    source: 'grant-media',
    title: 'Video & image generation credits',
    by: '70mm',
    byUrl: 'https://70mm.waleeds.world',
    byLabel: '70mm',
    sprite: 'box',
    status: 'request',
    body: 'Credits on 70mm for the video and image models below, hosted and open.',
  },
  {
    id: 'ads',
    source: 'grant-ads',
    title: 'Ads grants',
    sub: 'Google, Meta and more',
    sprite: 'key',
    status: 'request',
    body: 'Ad credits for your launch.',
  },
];

// 70mm's models, from the 70mm codebase (p300-comfybox, 2026-12-06):
// - hosted: web/app/src/content/pricing.models.json `partners` with credits: true (groups video / image);
// - open: the live 70mm catalog (/v1/catalog, provider = our own GPUs) families with text/image-to-video, video edit,
//   text-to-image or image edit entries, named with FAMILY_NAMES from web/app/src/lib/studio/engines.ts. Utility entries
//   (depth maps, segmentation, line art) are left out. A display name never carries a reseller's name.
export const MODELS = {
  video: {
    hosted: ['Kling', 'Seedance', 'Veo', 'Wan 3', 'Hailuo', 'Runway Gen-4', 'Luma Ray', 'Vidu', 'PixVerse', 'Grok Imagine', 'HappyHorse'],
    open: ['Wan 2.2', 'Wan 2.1', 'LTX-2.5', 'LTX-2.3', 'LTX-2', 'LTX Video', 'Hunyuan Video 1.5', 'Hunyuan Video', 'Kandinsky 5', 'MiniMax H3',
      'Capybara', 'HuMo', 'Live Portrait', 'Stable Video', 'Bernini (video edit)', 'VOID Inpaint'],
  },
  image: {
    hosted: ['Gemini Image', 'GPT Image', 'Seedream', 'Ideogram', 'Recraft', 'Krea', 'Bria'],
    open: ['FLUX 3', 'FLUX.2', 'FLUX.1', 'FLUX Kontext', 'Qwen Image', 'Qwen Image Edit', 'HiDream', 'Z-Image', 'Ideogram 4', 'Krea 2',
      'Chroma', 'SD 3.5', 'SDXL', 'Kandinsky 5', 'OmniGen 2', 'Ernie Image', 'LongCat', 'LongCat Edit', 'Lumina', 'Mage Flow', 'Ming Image',
      'Ovis Image', 'PixelDiT', 'Lens', 'Anima', 'NewBie Anime', 'Boogu', 'Capybara', 'FireRed', 'JoyAI Edit', 'Bernini (image edit)'],
  },
};
const count = (g) => g.hosted.length + g.open.length;
export const MODEL_COUNT = { video: count(MODELS.video), image: count(MODELS.image) };
MODEL_COUNT.total = MODEL_COUNT.video + MODEL_COUNT.image;

// Samples: our own renders. The 70mm film = 70mm's own landing film (a still, then Kling 3.0 image to video). The other
// clips and stills are 70mm's model test renders (one prompt per model). Files in public/grants/media/: re-encoded, no
// metadata, posters for every clip.
const M = '/grants/media';
export const MEDIA = {
  film: { src: `${M}/70mm-film`, w: 1280, h: 720, model: 'Kling 3.0', what: '70mm landing film, image to video' },
  videos: [
    { src: `${M}/wan22`, model: 'Wan 2.2', what: 'image to video' },
    { src: `${M}/ltx2`, model: 'LTX-2', what: 'text to video' },
    { src: `${M}/hunyuan-video`, model: 'Hunyuan Video', what: 'text to video' },
    { src: `${M}/kandinsky5`, model: 'Kandinsky 5', what: 'text to video' },
  ],
  images: [
    { src: `${M}/flux2.webp`, model: 'FLUX.2', alt: 'A rowing boat at sunset with gulls, rendered by FLUX.2' },
    { src: `${M}/lens.webp`, model: 'Lens', alt: 'A snow leopard on a rock under pink peaks, rendered by Lens' },
    { src: `${M}/flux1.webp`, model: 'FLUX.1', alt: 'A hawk landing on a gloved hand, rendered by FLUX.1' },
    { src: `${M}/ernie-image.webp`, model: 'Ernie Image', alt: 'A camel caravan in the desert at dusk, rendered by Ernie Image' },
    { src: `${M}/omnigen.webp`, model: 'OmniGen 2', alt: 'A fox leaping through a snowy birch forest, rendered by OmniGen 2' },
    { src: `${M}/chroma.webp`, model: 'Chroma', alt: 'A woman in a red dress above the clouds, rendered by Chroma' },
  ],
};

export const FORM = {
  title: 'Request a grant',
  lead: TALK ? 'The grant, and one line about what you are building. We read every request.' : 'Your email, the grant, and one line about what you are building. We read every request.',
  done: 'Request received. We review every grant request by hand; it may take a while.',
  stored: TALK && !MAIL ? 'You get a private link with our answer.' : MAIL ? 'We mail you once to confirm your email, then when we reply or decide.' : 'We store your email and your project line only. Nothing is sent to you until we answer.',
};

// Coordinator 2026-12-06: one spelling everywhere (src/team.js FUNDERS).
export const GRANTS_BY = `Grants by ${FUNDERS}.`;

export const GRANT_OPTIONS = PROGRAMS.map((p) => [p.id, p.status === 'soon' ? `${p.title} (coming soon)` : p.title]);
export const sourceFor = (id) => (PROGRAMS.find((p) => p.id === id) || PROGRAMS[0]).source;
