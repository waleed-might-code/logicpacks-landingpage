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
    add: 'lp asks for the Modal token id (`ak-...`), then the token secret (`as-...`). Both stay hidden, and lp tests the key after saving it.',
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

// lp 1.0.46 (lp-core f06850b8): Modal runs a command (a job); Vast, RunPod and Lambda give a box with SSH (launch).
// `run` works on all four. Leaving out --yes (or --max-usd) only shows the price and starts nothing.
export const gpuKeyCmds = (p) => {
  const job = p.slug === 'modal';
  const g = job ? 'T4' : '<gpu>';
  const m = job ? 30 : 60;
  return {
    add: `lp gpu keys add ${p.slug}`,
    launch: [
      `lp gpu prices --provider ${p.slug}${job ? ' --gpu T4' : ''}`,
      job ? `lp gpu launch --provider modal --gpu T4 --minutes 30 --max-usd 2 --yes -- python train.py` : `lp gpu launch --provider ${p.slug} --gpu <gpu> --minutes 60 --max-usd 2 --yes`,
      `lp gpu run --provider ${p.slug} --gpu ${g} --minutes ${m} --up train.py --max-usd 2 --yes -- python train.py`,
    ],
    launchNote: job
      ? 'GPU names are Modal\'s own: T4, L4, A10, L40S, A100-40GB, A100-80GB, H100. `launch` also takes `--notebook nb.ipynb`, `--up PATH` and `--out DIR`.'
      : 'Pick a GPU from the prices list. `launch` gives you a box with SSH. `run` uploads `--up` files to /work, runs the command with live output, copies ./out back and removes the box at the end, also on Ctrl-C.',
    sdk: job
      ? ['lpc.gpu.keys.add("modal")', 'lpc.gpu.job("python train.py", gpu="T4", minutes=10, provider="modal", max_usd=0.5)', 'lpc.gpu.job("python train.py", gpu="T4", minutes=10, provider="modal", max_usd=0.5, confirm=True)']
      : [`lpc.gpu.keys.add("${p.slug}")`, `lpc.gpu.price("RTX 4090", minutes=60, provider="${p.slug}")`, `lpc.gpu.launch("RTX 4090", minutes=60, provider="${p.slug}", max_usd=2, confirm=True)`],
    sdkNote: job
      ? 'Without `confirm=True` the job only shows the price. With it, the job stops at `minutes` or at `max_usd`.'
      : 'Use any GPU name from `lp gpu prices`. Without `confirm=True`, `launch` only prints the price and the exact call that starts it. With it, `max_usd` is required and must cover all of `minutes`; the box stops at `minutes`. If your own box is already running, `launch` reuses it.',
  };
};

export const GPU_KEYS_YES = 'Leave out `--yes` to see the price first: nothing starts.';
export const GPU_KEYS_ADD = 'lp asks for the key. It stays hidden, and lp tests it after saving.';
export const GPU_KEYS_BILLING = 'On your own key, the provider bills your account and LogicPacks credits are never charged. Your spend cap (`--max-usd`) and auto-stop (`--minutes`) still apply, so a box you forget stops on its own.';
export const GPU_KEYS_MANAGE = '`lp gpu keys ls` lists your keys (masked), `lp gpu keys test <provider>` checks one again and `lp gpu keys rm <provider>` removes one. For scripts, `--stdin` reads the values one per line (`--no-test` skips the check).';
export const GPU_KEYS_STATUS = '`lp gpu status` shows what is running and `lp gpu stop <id>` stops it.';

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
\`\`\`

${p.add ?? GPU_KEYS_ADD} ${GPU_KEYS_MANAGE}

## First launch

\`\`\`sh
${c.launch.join('\n')}
\`\`\`

${GPU_KEYS_YES} ${c.launchNote} ${GPU_KEYS_STATUS}

Python SDK:

\`\`\`python
import logicpacks as lpc
${c.sdk.join('\n')}
\`\`\`

${c.sdkNote}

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
