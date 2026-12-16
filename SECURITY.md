# Security policy

circle-design is a library of styles, markup functions and small scripts that the Circle workbench and the circle-hub console load. It runs no server and holds no data. A weakness here shows up in a product, so a report about one usually belongs to the product as well.

## Report a vulnerability

Please do not open a public issue for a security problem.

Use GitHub's private reporting: open the repository's **Security** tab and choose **Report a vulnerability**. If that option is not available, open an issue that says only that you have a security report and ask for a private way to send it. Do not put details in the issue.

Include the component or file, the smallest reproduction, the impact, the version or commit, and the product it reaches. Do not upload passwords, tokens or real business content.

Reports are handled on a best-effort basis. There is no guaranteed response time at this stage.

## Supported versions

Fixes go into the latest commit on `main` and the next release. Nothing older is patched.

## What counts

- Markup that a caller's text can break out of: `h()` writing an attribute or element it should have escaped, or `raw()` reached with text from a caller.
- A component script that runs code or follows a link taken from page content.
- A stylesheet or script that the console's Content-Security-Policy would have to loosen (inline styles, `data:` images, event attributes), which `lint.mjs` and `h()` refuse.
- A release package whose contents differ from the tagged commit, or whose SHA-256 does not match the release notes.
