// Before a release: install the package this checkout would publish into Circle and circle-hub and run their tests.
//   node downstream.mjs --hub ../circle-hub --circle ../circle [--ref origin/main] [--full]
// Each product is checked out into a temporary worktree at --ref (default origin/main, fetched first; a local branch
// such as design-unify works too), its installed dependencies are copied from the given checkout and reinstalled from
// its lockfile, then this package replaces the circle-design it pins. A product whose manifest at that ref does not
// depend on circle-design is reported as skipped, not passed: none of its code uses the library there, so nothing was
// checked. Without --full it runs the fast checks; --full adds hub's whole unit suite and the workbench's interface
// suites. The last line, 产品检查：…, goes into the release notes as it is. Nothing is committed and the worktrees are
// removed at the end.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync, readdirSync, readFileSync, appendFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { ROOT } from './lib/render.mjs';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args[i + 1]; };
const full = args.includes('--full');
const ref = opt('ref', 'origin/main');
const products = { hub: opt('hub'), circle: opt('circle') };
if (!products.hub && !products.circle) { console.error('usage: node downstream.mjs --hub <circle-hub checkout> --circle <circle checkout> [--ref origin/main] [--full]'); process.exit(2); }

const run = (cmd, argv, cwd, extra = {}) => {
  const r = spawnSync(cmd, argv, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...extra });
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}` };
};
const tail = (text, n = 12) => text.trim().split('\n').slice(-n).map((l) => '    ' + l).join('\n');

// The tarball of this checkout's version, by name: pack.mjs leaves only that one in dist-pack/, and naming it here
// keeps an older tarball from ever being the one installed.
const { version } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
console.log('packing…');
execFileSync(process.execPath, [join(ROOT, 'pack.mjs')], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
const tgz = join(ROOT, 'dist-pack', `circle-design-${version}.tgz`);
if (!existsSync(tgz)) { console.error(`pack.mjs did not write ${tgz}`); process.exit(1); }
console.log(`  ${tgz}`);

const results = [];
const verdicts = [];
const check = (product, name, r) => { results.push([product, name, r.ok]); console.log(`  ${r.ok ? '✔' : '✖'} ${name}`); if (!r.ok) console.log(tail(r.out)); };

for (const [product, given] of Object.entries(products)) {
  if (!given) continue;
  const repo = resolve(given);
  const dir = mkdtempSync(join(tmpdir(), `circle-design-${product}-`));
  const before = results.length;
  console.log(`\n${product}: ${repo} at ${ref}`);
  try {
    if (ref.startsWith('origin/')) run('git', ['fetch', '-q', 'origin', ref.slice(7)], repo);
    const added = run('git', ['worktree', 'add', '--detach', '-f', dir, ref], repo);
    if (!added.ok) { check(product, `check out ${ref}`, added); continue; }
    const target = product === 'circle' ? join(dir, 'apps/workbench') : dir;
    const manifest = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'));
    const pinned = manifest.dependencies?.['circle-design'] ?? manifest.devDependencies?.['circle-design'];
    if (!pinned) {
      console.log(`  – skipped: at ${ref} it does not depend on circle-design, so none of its code uses the library and nothing was checked`);
      verdicts.push(`${product} 跳过（${ref} 上没有用组件库）`);
      continue;
    }
    console.log(`  pins ${pinned}`);
    // Copy what is installed (fast on APFS), then make it exactly the lockfile.
    const apps = product === 'circle' ? ['.', 'apps/desktop', 'apps/workbench'] : ['.'];
    for (const app of apps) {
      if (existsSync(join(repo, app, 'node_modules'))) run('cp', [process.platform === 'darwin' ? '-Rc' : '-R', join(repo, app, 'node_modules'), join(dir, app, 'node_modules')], dir);
      // The fast checks need the desktop app only for the type packages the workbench build checks: no native builds.
      // The interface suites (--full) drive real terminals through its node-pty, whose install scripts make the
      // terminal helper executable; without them a terminal suite waits for a process that never starts.
      const extra = app === 'apps/desktop' && !full ? ['--ignore-scripts'] : [];
      check(product, `npm ci (${app})`, run('npm', ['ci', '--prefer-offline', '--no-audit', '--no-fund', ...extra], join(dir, app)));
    }
    // --no-save: the product keeps its manifest and lockfile (they pin the published release); only node_modules changes.
    check(product, 'install this package', run('npm', ['install', tgz, '--no-save', '--no-audit', '--no-fund'], target));
    if (product === 'hub') {
      check(product, 'typecheck', run('npm', ['run', '-s', 'typecheck'], dir));
      check(product, 'console unit tests', run('node', ['--test', '--test-concurrency=8', ...readdirSync(join(dir, 'hub/server/console')).filter((f) => f.endsWith('.test.ts')).map((f) => `hub/server/console/${f}`)], dir));
      check(product, 'docs and CI checks', run('npm', ['run', '-s', 'test:docs'], dir));
      if (full) check(product, 'unit tests', run('npm', ['run', '-s', 'test:unit'], dir));
    } else {
      check(product, 'typecheck', run('npx', ['tsc', '--noEmit', '-p', 'tsconfig.json'], target));
      check(product, 'unit tests', run('npm', ['test'], target));
      check(product, 'build', run('npm', ['run', '-s', 'build'], target));
      if (full) check(product, 'interface suites', run('node', ['test/component-suites.mjs'], target));
    }
  } finally {
    const mine = results.slice(before);
    if (mine.length) {
      const bad = mine.filter(([, , ok]) => !ok).length;
      verdicts.push(`${product} ${mine.length - bad}/${mine.length} ${bad ? '失败' : '通过'}`);
      // The worktree goes away below: keep what the workbench's interface suites wrote, so a failure can be read.
      const evidence = join(dir, 'apps/desktop/artifacts/component-ui');
      if (bad && existsSync(evidence)) {
        const kept = mkdtempSync(join(tmpdir(), `circle-design-${product}-evidence-`));
        run('cp', ['-R', evidence, kept], dir);
        console.log(`  evidence kept in ${kept}`);
      }
    }
    run('git', ['worktree', 'remove', '--force', dir], repo);
    rmSync(dir, { recursive: true, force: true });
  }
}

const failed = results.filter(([, , ok]) => !ok);
const summary = `产品检查：circle-design ${version} 装进两个产品的 ${ref}（${full ? '--full' : '快速检查'}）：${verdicts.join('；')}`;
console.log(`\n${results.length - failed.length} / ${results.length} passed${results.length ? '' : ': nothing was checked'}`);
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
process.exit(failed.length ? 1 : 0);
