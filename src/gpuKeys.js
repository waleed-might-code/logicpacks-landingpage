// /docs/gpu and /docs/gpu/<provider>: quick starts for running GPUs on your own provider key (lp 1.0.46).
// Pictures in public/gpu-keys/: Modal's are its real dashboard (names, amounts and avatars covered with solid boxes);
// the others come from each provider's public pages and docs until we take dashboard pictures (`shot.from`).
// Modal comes first: it has a free monthly allowance (Waleed 2026-12-29: "for modal its free so prefer getting user to add that").

export const GPU_KEYS_LEAD = 'Run LogicPacks GPUs on your own provider account. The provider bills you directly, and our credits are never used.';

export const GPU_PROVIDERS = [
  {
    slug: 'modal',
    name: 'Modal',
    free: 'Modal has a free monthly allowance, so start here.',
    freeMore: 'The allowance comes with Modal\'s Starter plan. Modal asks for a payment method before it unlocks the full monthly amount.',
    key: 'a token id (`ak-...`) and a token secret (`as-...`)',
    home: 'https://modal.com',
    docs: [['Modal: API tokens', 'https://modal.com/docs/reference/cli/token'], ['Modal pricing', 'https://modal.com/pricing']],
    steps: [
      { text: 'Sign in at [modal.com](https://modal.com), then open **Settings** (the gear at the top right).', img: 'modal-1-settings.webp', w: 960, h: 326, alt: 'Modal dashboard with the Settings gear marked' },
      { text: 'In the Settings menu, open **API tokens**.', img: 'modal-2-api-tokens.webp', w: 960, h: 561, alt: 'Modal Settings with API tokens marked in the menu' },
      { text: 'Click **New token**. Modal shows the token id and the secret only once, so copy both.', img: 'modal-3-new-token.webp', w: 960, h: 306, alt: 'The New token button on Modal\'s API tokens page' },
    ],
    add: 'lp asks for the token id, then the secret.',
  },
  {
    slug: 'vast',
    name: 'Vast.ai',
    key: 'an API key',
    home: 'https://cloud.vast.ai',
    docs: [['Vast.ai: Keys', 'https://docs.vast.ai/guides/reference/keys']],
    steps: [
      { text: 'Sign in at [cloud.vast.ai](https://cloud.vast.ai).' },
      { text: 'Open [Keys](https://cloud.vast.ai/manage-keys/) and pick the **API Keys** tab.' },
      { text: 'Click **+New**, give the key a name and press **Save**. Then copy the key.', img: 'vast-2-new-key.webp', w: 555, h: 560, alt: 'Vast.ai Create API Key dialog', from: 'Vast.ai docs' },
    ],
  },
  {
    slug: 'runpod',
    name: 'RunPod',
    key: 'an API key',
    home: 'https://console.runpod.io',
    docs: [['RunPod: Manage credentials', 'https://docs.runpod.io/get-started/credentials']],
    steps: [
      { text: 'Sign in at [console.runpod.io](https://console.runpod.io).', img: 'runpod-1-signin.webp', w: 360, h: 434, alt: 'RunPod sign-in', from: 'RunPod sign-in page' },
      { text: 'Open the **Credentials** page and pick the **API Keys** tab.' },
      { text: 'Click **Create API Key**, name it and click **Create**. Copy it right away: RunPod does not show it again.', img: 'runpod-2-create-key.webp', w: 565, h: 570, alt: 'RunPod docs: create an API key', from: 'RunPod docs' },
    ],
  },
  {
    slug: 'lambda',
    name: 'Lambda',
    key: 'a Cloud API key',
    home: 'https://cloud.lambda.ai',
    docs: [['Lambda Cloud API', 'https://docs.lambda.ai/api/cloud']],
    steps: [
      { text: 'Sign in at [cloud.lambda.ai](https://cloud.lambda.ai).' },
      { text: 'Open the **API keys** page in the Lambda Cloud dashboard.', img: 'lambda-1-api-keys.webp', w: 760, h: 162, alt: 'Lambda docs: visit the API keys page, generate a key, copy it', from: 'Lambda docs' },
      { text: 'Click **Generate API key**, name it, then copy the key.' },
    ],
  },
];

export const gpuProvider = (slug) => GPU_PROVIDERS.find((p) => p.slug === slug);
export const gpuKeyPath = (p) => `/docs/gpu/${p.slug}`;

export const gpuKeyCmds = (p) => ({
  add: `lp gpu keys add ${p.slug}`,
  test: `lp gpu keys test ${p.slug}`,
  launch: `lp gpu launch --provider ${p.slug}`,
  run: `lp gpu run --provider ${p.slug} -- python train.py`,
  sdk: `lpc.gpu.launch(provider="${p.slug}")`,
});

export const GPU_KEYS_BILLING = 'On your own key, the provider bills your account and LogicPacks credits are never charged. Your spend cap and auto-stop still apply, so a box you forget stops on its own.';
export const GPU_KEYS_MANAGE = '`lp gpu keys ls` lists your keys (masked), and `lp gpu keys rm <provider>` removes one.';

export function gpuKeyMarkdown(slug, site = 'https://logicpacks.io') {
  const p = gpuProvider(slug);
  const c = gpuKeyCmds(p);
  const steps = p.steps.map((s, i) => `${i + 1}. ${s.text}${s.img ? `\n\n   ![${s.alt}](${site}/gpu-keys/${s.img})${s.from ? ` (picture: ${s.from})` : ''}` : ''}`).join('\n');
  return `# ${p.name}: your own GPU key

${p.free ? `${p.free} ${p.freeMore}\n\n` : ''}You need ${p.key}. Needs lp 1.0.46 or newer.

## Get your key in 3 steps

${steps}

## Add it to lp

\`\`\`sh
${c.add}
${c.test}
\`\`\`

${p.add ?? 'lp asks for the key.'} ${GPU_KEYS_MANAGE}

## First launch

\`\`\`sh
${c.launch}
${c.run}
\`\`\`

Python SDK:

\`\`\`python
import logicpacks as lpc
${c.sdk}
\`\`\`

## Billing

${GPU_KEYS_BILLING}

## ${p.name} docs

${p.docs.map(([t, u]) => `- [${t}](${u})`).join('\n')}

Other providers: ${GPU_PROVIDERS.filter((x) => x !== p).map((x) => `[${x.name}](${site}${gpuKeyPath(x)})`).join(', ')}.
`;
}

export function gpuKeysIndexMarkdown(site = 'https://logicpacks.io') {
  return `# Your own GPU key

${GPU_KEYS_LEAD} Needs lp 1.0.46 or newer.

${GPU_PROVIDERS.map((p) => `- [${p.name}](${site}${gpuKeyPath(p)})${p.free ? `: ${p.free}` : ''} Markdown: ${site}${gpuKeyPath(p)}.md`).join('\n')}

${GPU_KEYS_BILLING}
`;
}
