# Instructions for coding agents

circle-design is the design system shared by the Circle workbench and the circle-hub console: `tokens.json`, the foundation (`foundation/`), the components (`components/<id>/`), the showcase screens and the gallery that shows them. Node.js 24 runs everything directly, TypeScript included. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the human version and [CONVENTIONS.md](CONVENTIONS.md) before you touch a component.

## Commands

```bash
npm ci                            # once
node serve.mjs 8791               # the gallery; reload to see a change, restart after changing lib/
npm test                          # the markup functions
npm run typecheck
node lint.mjs [id ...]            # every component against CONVENTIONS.md
node check.mjs [id ...]           # with serve.mjs running: every page, dark and light at 1280 px, dark only at 960 and 375
npm run package                   # the release package (needs the IBM Plex font packages)
```

## Rules

- A component defines only the classes in its `meta.json`. Another component's class is composed with and placed, never redrawn; `lint.mjs` reminds you where a rule does.
- `markup.ts` takes every word from the caller and writes no `style`, event attribute or `<script>`: the console's Content-Security-Policy refuses them.
- Interface words follow `pages/wording.html`. Do not translate a product's words.
- A change a product sees is recorded in `pages/changes.html` with its version; versions follow README 发布. Never move or delete a pushed tag.
- Check a change in both themes and at 375, 960 and 1280 px. Say what you ran; do not report that checks pass unless you ran them.

## Rules for git

- Do not commit or push unless the user asked you to.
- Pushing your own task branch to the owner's private `nas` remote is already allowed. Pushing to GitHub still needs the user's request.
- Everything pushed to GitHub is public, and a merged branch keeps its earlier commits. Replace the names of companies and customers before that, in files, commit messages, pull requests and issues. If earlier commits contain such a name, squash the work onto a new branch from `origin/main`. Such names may stay in a branch that goes only to `nas`.
- Stage explicit paths. Never `git add -A` or `git add .`, and never `git commit -a`.
- Do not reset, checkout over, stash or delete files you did not create. Look at `git status` and `git diff` before you touch a file that is already modified.
