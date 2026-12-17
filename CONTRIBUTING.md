# Contributing to circle-design

Thanks for helping. This page is what you need to make a change that can be merged. Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

circle-design is the design system shared by the Circle workbench and the circle-hub console: the tokens, the foundation, the components with their markup functions, and the showcase screens. It is the one place the two products' interface rules live. Read the [README](README.md) (in Chinese) and [CONVENTIONS.md](CONVENTIONS.md), the rules every component follows, first.

## Before you start

- **Bugs.** Open an issue with the bug report form. Say the component or page, the version, where it shows (theme, width, browser or the desktop app) and what you expected.
- **Ideas and larger changes.** Open an issue first and describe the page that needs it. A new component, a new token or a change to the foundation is easier to agree on before the code exists than after.
- **Security.** Anything that may involve a vulnerability follows [SECURITY.md](SECURITY.md), not a public issue.
- **The products.** The workbench lives in [circle](https://github.com/circle-platforms/circle) and the console in [circle-hub](https://github.com/circle-platforms/circle-hub). Both install a released package of this library; a change they need to follow is a new minor version (README, 发布).

## Set up

circle-design needs Node.js 24 or newer. The gallery needs no dependencies; the tests, the type check, the page check and the package do.

```bash
git clone https://github.com/circle-platforms/circle-design
cd circle-design
npm ci
node serve.mjs 8791        # the gallery at http://127.0.0.1:8791
```

## Test

```bash
npm test                   # the markup functions
npm run typecheck
node lint.mjs              # every component against CONVENTIONS.md: 0 errors; read every reminder
node check.mjs [id ...]    # with serve.mjs running: every page, both themes, three widths
```

The `Check` workflow runs all four, builds the package and installs it into both products' `main`. `check.mjs` needs Playwright's Chromium. The font files come from the IBM Plex packages; without them two tests skip, and a skip is not a pass.

## Make a change

- A component's files, class names and demos follow [CONVENTIONS.md](CONVENTIONS.md). A component draws only its own classes; another's class is composed with, never redrawn.
- Markup functions are TypeScript run directly by Node 24 (erasable syntax only). Words come from the caller: no Chinese in `markup.ts`.
- Interface words follow the 用语 page (`pages/wording.html`); `lint.mjs` checks the ones it can.
- A change a product sees (markup, a class name, a custom property's meaning, an export) is recorded in `pages/changes.html` with the version it ships in.

## Releases

Releases follow README 发布: the product check on a local machine, the version in `package.json`, an annotated tag whose message is the release notes, and `release.yml` publishing the package. A pushed tag is never moved or deleted.

## Commit messages

One short imperative sentence in English, capitalised, with no prefix and no full stop, for example `Give a plain field the library's 8 px corner`. Put the why in the commit body or the pull request. Stage explicit paths; never `git add -A`, `git add .` or `git commit -a`.

## Pull requests

- Keep a pull request to one change.
- Run the checks and say so in the description: what changed, why, which product is affected and what was actually verified.
- Never commit credentials, internal addresses, real business content or absolute paths from your machine. Demos use synthetic content.
- Submitting a pull request accepts the [Contributor terms](#contributor-terms).
- Fill in the checklist in the template.

## Security

Do not open a public issue for a vulnerability. See [SECURITY.md](SECURITY.md).

## Contributor terms

circle-design is open source today, and the people behind it may later offer it under commercial terms as well, next to the open-source version. So that this stays possible without asking every contributor again, every contribution (code, tests, documentation, design, translations, synthetic samples) is accepted on the terms below. There is no separate form to sign: submitting a contribution means you accept them.

### License to the project

You keep the copyright in your contribution. By submitting it you grant qingshanfeihu, the Circle project and any person or organization that later takes over the maintenance of circle-design (together, the project owner) a perpetual, worldwide, non-exclusive, royalty-free, irrevocable copyright license, with the right to sublicense through several tiers, to reproduce, prepare derivative works of, publicly display, publicly perform, distribute and otherwise use your contribution and derivative works of it, under the Apache License 2.0, under CC BY 4.0, or under any other terms the project owner chooses, including commercial, proprietary and dual-license terms.

You also grant the project owner and every recipient of circle-design a patent license on the terms of section 3 of the Apache License 2.0 for the patent claims you can license that your contribution infringes by itself or combined with circle-design.

You confirm that you may grant these rights: if your employer or anyone else holds rights in your work, you have their permission or they have waived those rights. If the contribution includes work by others, say so in the pull request and name the license it comes under. These terms do not transfer your copyright, and they do not oblige the project owner to use your contribution.

If you cannot agree to these terms, do not submit the contribution.

## License

circle-design's code is released under the [Apache License 2.0](LICENSE). The written design specifications (the rules, wording and explanations in the pages, CONVENTIONS.md and the components' meta.json) derive from circle-hub's original design specification under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), as [NOTICE](NOTICE) says. A contribution is released under the license of the part it changes, in addition to the terms above. The Circle and circle-hub names and logos are trademarks that no license here covers. The icons are Lucide's, under the ISC License (`vendor/lucide/LICENSE`).
