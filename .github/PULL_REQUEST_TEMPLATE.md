## What and why

<!-- One paragraph. The problem, then what this changes. Link the issue if there is one. Say which product is affected: the workbench (Circle), the console (circle-hub) or both. -->

## How it was checked

- [ ] `npm test`, `npm run typecheck` and `node lint.mjs` pass; skipped tests are named here, because a skip is not a pass
- [ ] `node check.mjs` with `node serve.mjs 8791` running: every page touched, both themes, three widths, 0 problems
- [ ] A change a product sees (markup, a class, a custom property, an export) is recorded in `pages/changes.html` with its version, and the version follows README 发布
- [ ] Every commit is signed off (`git commit -s`), as the contributor terms in CONTRIBUTING.md require

<!-- A new or changed component follows CONVENTIONS.md: its meta.json, a demo for every form, no class of another component redrawn. -->
