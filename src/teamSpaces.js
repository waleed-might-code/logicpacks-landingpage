// Team and agency spaces: prompts and commands for /spaces, its markdown twin and docs/spaces.md.
// Truth rule: every command here was run on api.logicpacks.io with throwaway lpqa_ accounts (2026-12-05).
// The 1.0.22 set (space new/members/role/leave/remove, offboard, key give) shows only once LIVE.spaces122 is flipped
// after lp 1.0.22 is out (PyPI, 2026-12-06 10:00 UTC) and re-checked.
export const SPACE_PROMPTS = [
  'Use logicpacks.io to make a space for my agency and add Ahmed and Sara',
  'Use logicpacks.io to let Sara use our Stripe test key for a week, without her seeing it',
  'Use logicpacks.io to remove Ahmed from our agency space and take back his key',
];

export function spaceCommands(v122) {
  if (v122)
    return [
      ['Make a space', ['logicpacks login --handle youragency', 'logicpacks space new agency-clients --private', 'logicpacks push ./client-onboarding --space agency-clients']],
      ['Invite people (they accept)', ['logicpacks space invite agency-clients @ahmed --role editor', 'logicpacks space invite agency-clients @sara --role viewer', 'logicpacks space members agency-clients']],
      ['Join, as Ahmed or Sara', ['logicpacks invites', 'logicpacks accept <invite-id>', 'logicpacks pack use agency-clients/client-onboarding']],
      ['Share a key they can use but not see', ['logicpacks key add STRIPE_SECRET_KEY --hosts api.stripe.com', 'logicpacks key give @sara STRIPE_SECRET_KEY --for 7d', 'logicpacks host up', 'logicpacks run --keys STRIPE_SECRET_KEY -- <command>   # on Sara\'s machine']],
      ['Leave or remove', ['logicpacks space leave agency-clients   # as a member', 'logicpacks space remove agency-clients @ahmed', 'logicpacks revoke STRIPE_SECRET_KEY --from ahmed', 'logicpacks offboard @ahmed   # everything of yours at once']],
    ];
  return [
    ['Make a space (your first push creates it)', ['logicpacks login --handle youragency', 'logicpacks push ./client-onboarding --space agency-clients']],
    ['Invite people (they accept)', ['logicpacks share agency-clients @ahmed --role write', 'logicpacks share agency-clients @sara --role read']],
    ['Join, as Ahmed or Sara', ['logicpacks invites', 'logicpacks invite accept <invite-id>', 'logicpacks pack use agency-clients/client-onboarding']],
    ['Share a key they can use but not see', ['logicpacks key add STRIPE_SECRET_KEY --hosts api.stripe.com', 'logicpacks share STRIPE_SECRET_KEY @sara --ttl 7d', 'logicpacks host up', 'logicpacks run --keys STRIPE_SECRET_KEY -- <command>   # on Sara\'s machine']],
    ['Remove someone', ['logicpacks unshare agency-clients @ahmed', 'logicpacks revoke STRIPE_SECRET_KEY --from ahmed']],
  ];
}

export function teamSpacesMarkdown(v122) {
  return [
    '## Spaces for teams and agencies',
    '',
    "A space is your team's or agency's shared packs, the keys they may use, and the members who can see them. Members' agents use those keys without ever seeing them, and you can take any member's access away with one command. Spaces are private by default. You need an @handle (`logicpacks login`), but there is nothing to pay.",
    '',
    'Space pages are opening in stages. Once yours is open (https://logicpacks.io/u), you invite people, accept invites and set who sees a space there, signed in, and these commands point you to it.',
    '',
    'Ask your agent, for example:',
    '',
    ...SPACE_PROMPTS.map((p) => `- "${p}"`),
    '',
    ...spaceCommands(v122).flatMap(([t, cmds]) => [`### ${t}`, '', '```sh', ...cmds, '```', '']),
  ].join('\n');
}
