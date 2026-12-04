// "Built with LogicPacks": the products made with packs, and the badge they carry (public/badge/*.svg).
export const BUILT_WITH = [
  { name: 'bringit', url: 'https://bringit.now', what: 'tell it what you want; it finds a store that has it and gets it to your door the same day' },
  { name: 'DoLess', url: 'https://doless.work', what: 'an AI browser that automates web tasks' },
];
export const BADGE_HTML = '<a href="https://logicpacks.io"><img src="https://logicpacks.io/badge/built-with-logicpacks-dark.svg" alt="Built with LogicPacks" width="176" height="28"></a>';

export default function BuiltWith() {
  return (
    <div data-testid="built-with" className="mt-10 border-t border-line pt-8">
      <a href="https://logicpacks.io" aria-label="Built with LogicPacks">
        <img src="/badge/built-with-logicpacks-dark.svg" alt="Built with LogicPacks" width="176" height="28" />
      </a>
      <ul className="mt-5 space-y-2 text-[15px] text-muted">
        {BUILT_WITH.map((p) => (
          <li key={p.name}>
            <a href={p.url} className="text-ink underline decoration-line underline-offset-4">{p.name}</a>: {p.what}.
          </li>
        ))}
      </ul>
      <p className="mt-5 text-[12px] text-faint">
        Badge for your project (light version: /badge/built-with-logicpacks-light.svg): <code className="break-all font-mono">{BADGE_HTML}</code>
      </p>
    </div>
  );
}
