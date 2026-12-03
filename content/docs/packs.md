# Packs

{{STATUS}}

A **pack** is one job an agent can finish and prove. It is a folder inside a space.

```text
<pack>/pack.yaml          name, version, category, summary, needs: {env: [NAMES], tools: [...]}, tested_with: [models], license/rights
<pack>/spec/SPEC.md       goal, steps, edge cases, don'ts (distilled)
<pack>/spec/source.md     the conversation or notes it came from (redacted: no secrets, no customer data)
<pack>/code/              reusable scripts and snippets
<pack>/outcome/checks.yaml + fixtures/   what "done" means: command checks, assertions, an optional rubric
<pack>/refs/              links to media and references (URLs and a rights note), never large binaries
```

## Spec, code, tested outcome

- **Spec**: the conversation in which a person explained the job, distilled into steps and edge cases an agent can follow.
- **Code**: what did the work last time, so the next agent starts from what worked.
- **Tested outcome**: checks the agent runs itself. Done means the checks pass, not that the agent says so.

## Commands

```sh
lp pack find "invoice"                       # search packs in the spaces you can read
lp pack use integrations/stripe              # fetch the pack and show its spec and needs
lp pack check integrations/stripe            # run outcome/checks.yaml and report pass or fail
```

If a pack needs keys (`needs.env`), run its code with `lp run -- <command>`. See https://logicpacks.io/keys.md
