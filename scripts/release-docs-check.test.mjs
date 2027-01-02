import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateReleaseDocs } from './release-docs-check.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function toPosix(value) {
  return value.split(sep).join('/');
}

function fixtureFilter(src) {
  const rel = toPosix(relative(REPO_ROOT, src));
  if (!rel) return true;
  if (
    rel === '.git' ||
    rel.startsWith('.git/') ||
    rel === '.github' ||
    rel.startsWith('.github/') ||
    rel === 'node_modules' ||
    rel.startsWith('node_modules/') ||
    rel === 'vendor' ||
    rel.endsWith('/vendor') ||
    rel.includes('/vendor/') ||
    rel === '.blood' ||
    rel.endsWith('/.blood') ||
    rel.includes('/.blood/')
  ) {
    return false;
  }
  const isDirectory = statSync(src).isDirectory();
  if (rel === 'tools') return true;
  if (rel.startsWith('tools/')) return rel === 'tools/package-public.ps1';
  if (isDirectory) return true;
  return ['.md', '.blood', '.svg'].includes(extname(rel));
}

function createFixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'release-docs-check-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(REPO_ROOT, dir, { recursive: true, filter: fixtureFilter });
  return dir;
}

function replaceIn(root, relPath, from, to) {
  const abs = join(root, relPath);
  const before = readFileSync(abs, 'utf8');
  assert.ok(before.includes(from), `fixture mutation target not found in ${relPath}: ${from}`);
  writeFileSync(abs, before.replace(from, to), 'utf8');
}

const POST_BASELINE_TEST_FILES = [
  'apps/bdiscord/rate_limit_scope_v022_tests.blood',
  'apps/bdiscord/guild_members_guard_v022_tests.blood',
  'apps/bdiscord/oauth2_lifecycle_v022_tests.blood',
];

function removePostBaselineTests(root) {
  for (const rel of POST_BASELINE_TEST_FILES) {
    rmSync(join(root, rel), { force: true });
  }
}

function addExtraPureTests(root, n = 2) {
  const lines = ['namespace bdiscord;', ''];
  for (let i = 1; i <= n; i += 1) {
    lines.push(`test "release-docs fixture extra ${i}" { assert true }`);
  }
  writeFileSync(join(root, 'apps/bdiscord/release_docs_extra_tests.blood'), `${lines.join('\n')}\n`, 'utf8');
}

test('validates development docs against the documented published baseline and badge', (t) => {
  const root = createFixture(t);
  const result = validateReleaseDocs(root);
  assert.deepEqual(result.errors, []);
  assert.equal(result.summary.tag, 'v0.21.0-preview');
  assert.equal(result.summary.previousTag, 'v0.20.0-preview');
  assert.equal(result.summary.tests.total, 1133);
  assert.equal(result.summary.tests.pure, 1111);
  assert.equal(result.summary.tests.native, 22);
  assert.equal(result.summary.badge, 'offline-tests-1111.svg');
  assert.equal(result.summary.releasePrep, false);
  assert.equal(result.summary.mode, 'development');
  assert.ok(result.summary.sourceTests.total >= result.summary.tests.total);
  assert.ok(result.summary.sourceTests.pure >= result.summary.tests.pure);
  assert.ok(result.summary.sourceTests.native >= result.summary.tests.native);
  assert.equal(result.summary.sourceTests.total, result.summary.sourceTests.pure + result.summary.sourceTests.native);
  assert.match(result.summary.publishedDate, /^\d{4}-\d{2}-\d{2}$/);
});

test('development state accepts extra source tests while checking documented baseline consistency', (t) => {
  const root = createFixture(t);
  addExtraPureTests(root, 2);
  const withExtra = validateReleaseDocs(root);
  assert.deepEqual(withExtra.errors, []);
  assert.equal(withExtra.summary.tests.total, 1133);
  assert.equal(withExtra.summary.mode, 'development');
  assert.ok(withExtra.summary.sourceTests.total >= withExtra.summary.tests.total);
  assert.equal(withExtra.summary.sourceTests.total, withExtra.summary.sourceTests.pure + withExtra.summary.sourceTests.native);
  // Removing the synthetic file confirms the +2 pure-test contribution and that the
  // development tree still validates against the documented baseline.
  rmSync(join(root, 'apps/bdiscord/release_docs_extra_tests.blood'), { force: true });
  const withoutExtra = validateReleaseDocs(root);
  assert.deepEqual(withoutExtra.errors, []);
  assert.equal(withExtra.summary.sourceTests.total, withoutExtra.summary.sourceTests.total + 2);
  assert.equal(withExtra.summary.sourceTests.pure, withoutExtra.summary.sourceTests.pure + 2);
});

test('release-prep mode rejects source counts that do not match documented totals', (t) => {
  const root = createFixture(t);
  addExtraPureTests(root, 2);
  const result = validateReleaseDocs(root, { releasePrep: true });
  assert.ok(result.errors.length > 0);
  assert.ok(result.errors.some((error) => /test totals \(release-prep\): source declarations .* do not match documented counts/i.test(error)));
  assert.equal(result.summary.releasePrep, true);
  assert.equal(result.summary.mode, 'release-prep');
});

test('release-prep mode passes when source inventory matches the documented baseline', (t) => {
  const root = createFixture(t);
  removePostBaselineTests(root);
  const result = validateReleaseDocs(root, { releasePrep: true });
  assert.deepEqual(result.errors, []);
  assert.equal(result.summary.tests.total, 1133);
  assert.equal(result.summary.tests.pure, 1111);
  assert.equal(result.summary.tests.native, 22);
  assert.equal(result.summary.sourceTests.total, 1133);
  assert.equal(result.summary.sourceTests.pure, 1111);
  assert.equal(result.summary.sourceTests.native, 22);
  assert.equal(result.summary.mode, 'release-prep');
});

test('detects source test inventory below the published baseline', (t) => {
  const root = createFixture(t);
  removePostBaselineTests(root);
  replaceIn(
    root,
    'apps/bdiscord/limits_tests.blood',
    'test "merged rate books carry global and per-route cooldowns to another client"',
    '// removed test "merged rate books carry global and per-route cooldowns to another client"',
  );
  const result = validateReleaseDocs(root);
  assert.ok(result.errors.length > 0);
  assert.ok(
    result.errors.some(
      (error) => /test inventory: source declarations 1132 total = 1110 pure\/offline \+ 22 strict native are below published baseline 1133 total = 1111 pure\/offline \+ 22 strict native/i.test(error),
    ),
  );
});

test('detects stale publication status wording', (t) => {
  const root = createFixture(t);
  replaceIn(
    root,
    'README.md',
    'published as a GitHub pre-release on **Blood 0.0.30** (published 2027-01-02)',
    'prepared for GitHub pre-release on **Blood 0.0.30** and awaits owner approval; it is not yet published',
  );
  replaceIn(
    root,
    'docs/release-notes-0.21.0-preview.md',
    'published as a GitHub pre-release on 2027-01-02',
    'release candidate prepared for the v0.21.0-preview GitHub pre-release',
  );
  const result = validateReleaseDocs(root);
  assert.ok(result.errors.length > 0);
  assert.ok(result.errors.some((error) => /stale publication-status|publication status/i.test(error)));
});

test('detects stale test totals in README against the published baseline', (t) => {
  const root = createFixture(t);
  replaceIn(root, 'README.md', '1133/1133 unique tests', '1100/1100 unique tests');
  const result = validateReleaseDocs(root);
  assert.ok(result.errors.length > 0);
  assert.ok(result.errors.some((error) => /README\.md:16: stale\/incorrect unique test total 1100\/1100 unique tests \(expected 1133\/1133\)/i.test(error)));
});

test('detects offline badge mismatch against the pure/offline inventory', (t) => {
  const root = createFixture(t);
  replaceIn(root, 'README.md', 'offline-tests-1111.svg', 'offline-tests-1133.svg');
  const result = validateReleaseDocs(root);
  assert.ok(result.errors.length > 0);
  assert.ok(result.errors.some((error) => /badge reconciliation: offline-tests-1133\.svg must match the 1111 pure\/offline/i.test(error)));
});

test('detects incorrect previous published versions', (t) => {
  const root = createFixture(t);
  replaceIn(root, 'docs/QUICKSTART.md', 'previous published **v0.20.0-preview**', 'previous published **v0.19.0-preview**');
  replaceIn(root, 'docs/INSTALL.md', '**Previous published `v0.20.0-preview` release', '**Previous published `v0.19.0-preview` release');
  replaceIn(root, 'apps/bdiscord/scaffold.blood', 'if tag == "v0.20.0-preview"', 'if tag == "v0.19.0-preview"');
  const result = validateReleaseDocs(root);
  assert.ok(result.errors.length > 0);
  assert.ok(result.errors.some((error) => /previous versions: docs\/QUICKSTART\.md must identify v0\.20\.0-preview/i.test(error)));
  assert.ok(result.errors.some((error) => /previous versions: apps\/bdiscord\/scaffold\.blood must map historical tag v0\.20\.0-preview/i.test(error)));
});

test('detects stale API current-limitations totals and deferred-feature claims', (t) => {
  const root = createFixture(t);
  replaceIn(
    root,
    'docs/API.md',
    'The published `v0.21.0-preview` pre-release (2027-01-02, Blood 0.0.30) baseline suite passes',
    'The current suite passes **736/736** for the published `v0.21.0-preview` baseline',
  );
  replaceIn(
    root,
    'docs/API.md',
    'Component validation is structural and does not replace server-side',
    'It does not implement OAuth2 role connections, guild widget PNG, outgoing webhook events or target_users_file multipart; component validation is structural and does not replace server-side',
  );
  const result = validateReleaseDocs(root);
  assert.ok(result.errors.length > 0);
  assert.ok(result.errors.some((error) => /api docs: stale current-suite total 736\/736/i.test(error)));
  assert.ok(result.errors.some((error) => /api docs: stale v0\.16-era 736\/736/i.test(error)));
  assert.ok(result.errors.some((error) => /api docs: current limitations still claim deferred\/unimplemented feature/i.test(error)));
});

test('detects missing API stability and deprecation posture', (t) => {
  const root = createFixture(t);
  replaceIn(root, 'docs/API.md', '## Public API stability and deprecation policy', '## API notes');
  const result = validateReleaseDocs(root);
  assert.ok(result.errors.length > 0);
  assert.ok(result.errors.some((error) => /api docs: docs\/API\.md must include "## Public API stability and deprecation policy"/i.test(error)));
});

test('detects incorrect and missing release-note links', (t) => {
  const root = createFixture(t);
  replaceIn(
    root,
    'README.md',
    '[v0.21.0-preview release notes](docs/release-notes-0.21.0-preview.md)',
    '[v0.21.0-preview release notes](docs/release-notes-0.20.0-preview.md)',
  );
  replaceIn(
    root,
    'docs/QUICKSTART.md',
    '[release-notes-0.21.0-preview.md](release-notes-0.21.0-preview.md)',
    '[release-notes-0.21.0-preview.md](release-notes-0.21.0-missing.md)',
  );
  const result = validateReleaseDocs(root);
  assert.ok(result.errors.length > 0);
  assert.ok(result.errors.some((error) => /release-note links:.*label .*v0\.21\.0-preview release notes.*expected release-notes-0\.21\.0-preview\.md/i.test(error)));
  assert.ok(result.errors.some((error) => /release-note links: docs\/QUICKSTART\.md links to missing release-notes-0\.21\.0-missing\.md/i.test(error)));
});
