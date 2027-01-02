#!/usr/bin/env node
/*
 * Release-preparation documentation validation.
 *
 * Usage:
 *   node scripts/release-docs-check.mjs --check [--release-prep] [--root DIR] [--json]
 *   node scripts/release-docs-check.mjs --help
 *
 * The check is read-only. Default development mode validates that current-facing docs and the
 * README badge agree with the documented published baseline from docs/TESTING.md and that source
 * test declarations are not below that baseline (development branches may carry additional tests).
 * --release-prep requires source declarations to exactly match the documented counts so stale
 * release-preparation totals fail. Both modes validate:
 *   - current-facing publication status wording and publication date;
 *   - documented published baseline totals/badge/docs consistency;
 *   - immediate previous published version references and scaffold/history mapping;
 *   - current API documentation stability/deprecation posture and stale limitation totals;
 *   - release-notes Markdown links (existence and link-text/target version agreement).
 *
 * Historical records (older release notes, docs/history, M7 planning guides and historical
 * migration records) are intentionally excluded from the status scan so preserved evidence is
 * never rewritten by this check.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IGNORED_DIRS = new Set(['.git', '.blood', 'vendor', 'node_modules']);

const HISTORICAL_MARKDOWN_EXCLUSIONS = [
  /^docs\/history\//,
  /^docs\/M7/,
  /^docs\/MIGRATION-0\.0\./,
  /^docs\/LIVE-VERIFICATION/,
  /^docs\/V020-SHARED-STATE-PROPOSAL\.md$/,
];

const STALE_HARD_PATTERNS = [
  /awaits owner approval/i,
  /awaiting owner approval/i,
  /pending owner approval/i,
  /pending approval/i,
  /not yet merged/i,
  /not yet tagged/i,
  /not yet published/i,
  /candidate awaits/i,
  /release candidate prepared/i,
  /prepared for github pre-release/i,
  /prepared as a github pre-release candidate/i,
  /prepared for the `?v?[0-9][^`\s]*`? github pre-release/i,
];

const STALE_CURRENT_VERSION_PATTERN =
  /release candidate|release-candidate|prepared for .*?(?:github )?pre-release|pending approval|not yet (?:merged|tagged|published)/i;

const HISTORICAL_WORDING_NOTE =
  /original (?:immutable )?tagged snapshot retains historical release-candidate wording/i;

function stripHistoricalWordingNote(line) {
  return line.replace(
    /original (?:immutable )?tagged snapshot retains historical release-candidate wording[^.]*\.?/gi,
    '',
  );
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPosix(value) {
  return value.split(sep).join('/');
}

function readText(root, relPath) {
  const abs = join(root, relPath);
  if (!existsSync(abs)) return null;
  return readFileSync(abs, 'utf8');
}

function walkFiles(root, extension) {
  const out = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        walk(join(dir, entry.name));
      } else if (entry.isFile() && entry.name.endsWith(extension)) {
        out.push(join(dir, entry.name));
      }
    }
  }
  walk(root);
  return out.sort();
}

function listMarkdownFiles(root) {
  return walkFiles(root, '.md').map((abs) => ({
    abs,
    rel: toPosix(relative(root, abs)),
  }));
}

function isScannedStatusDoc(rel, currentNotesRel) {
  if (rel === currentNotesRel) return true;
  if (rel.startsWith('docs/release-notes-')) return false;
  if (HISTORICAL_MARKDOWN_EXCLUSIONS.some((rx) => rx.test(rel))) return false;
  return true;
}

function parseReleaseIdentity(root, options = {}) {
  const packageText = readText(root, 'apps/bdiscord/package.blood');
  const versionMatch = packageText?.match(/version:\s*"([0-9]+\.[0-9]+\.[0-9]+)"/);
  if (!versionMatch) {
    throw new Error('cannot determine current version from apps/bdiscord/package.blood');
  }
  const version = versionMatch[1];

  const scaffoldText = readText(root, 'apps/bdiscord/scaffold.blood') ?? '';
  const tagMatch = scaffoldText.match(/SCAFFOLD_DEFAULT_TAG:\s*str\s*=\s*"([^"]+)"/);
  const tag = options.releaseTag || tagMatch?.[1] || `v${version}-preview`;

  let previousTag = options.previousTag || null;
  if (!previousTag) {
    const preview = tag.match(/^v(\d+)\.(\d+)\.0-preview$/);
    if (preview && Number(preview[2]) > 0) {
      const major = preview[1];
      const minor = String(Number(preview[2]) - 1).padStart(2, '0');
      previousTag = `v${major}.${minor}.0-preview`;
    }
  }
  return {
    version,
    tag,
    tagNoV: tag.replace(/^v/, ''),
    previousTag,
    previousVersion: previousTag ? previousTag.replace(/^v/, '').replace(/-preview$/, '') : null,
    currentNotesRel: `docs/release-notes-${tag.replace(/^v/, '')}.md`,
    scaffoldText,
  };
}

function countTests(root) {
  const files = walkFiles(root, '.blood').filter((abs) => {
    const rel = toPosix(relative(root, abs));
    return rel.startsWith('apps/') || rel.startsWith('examples/');
  });
  let total = 0;
  let native = 0;
  for (const abs of files) {
    const text = readFileSync(abs, 'utf8');
    total += (text.match(/^\s*test\s+"/gm) || []).length;
    native += (text.match(/@tag\("native"\)\s*\r?\n\s*test\s+"/g) || []).length;
  }
  return { files: files.length, total, native, pure: total - native };
}

function checkPublicationStatus(root, identity, errors, warnings) {
  const { tag, version, currentNotesRel } = identity;
  const notes = readText(root, currentNotesRel);
  if (notes === null) {
    errors.push(`publication status: missing current release notes ${currentNotesRel}`);
    return { publishedDate: null };
  }

  const dateMatch =
    notes.match(/published as a GitHub (?:pre-)?release on (\d{4}-\d{2}-\d{2})/i) ||
    notes.match(/published(?: on)?[^\n]{0,40}?(\d{4}-\d{2}-\d{2})/i);
  if (!dateMatch) {
    errors.push(`publication status: ${currentNotesRel} must state the publication date`);
    return { publishedDate: null };
  }
  const publishedDate = dateMatch[1];
  if (!new RegExp(`published as a GitHub (?:pre-)?release on ${escapeRegExp(publishedDate)}`, 'i').test(notes)) {
    errors.push(`publication status: ${currentNotesRel} must state "published as a GitHub pre-release on ${publishedDate}"`);
  }
  if (!HISTORICAL_WORDING_NOTE.test(notes)) {
    errors.push(
      `publication status: ${currentNotesRel} must document that the original tagged snapshot retains historical release-candidate wording where applicable`,
    );
  }

  const currentVersionRx = new RegExp(`\\b${escapeRegExp(version)}\\b`);
  const markdown = listMarkdownFiles(root);
  for (const { abs, rel } of markdown) {
    if (!isScannedStatusDoc(rel, currentNotesRel)) continue;
    const text = readFileSync(abs, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const checkedLine = stripHistoricalWordingNote(line);
      const hard = STALE_HARD_PATTERNS.find((rx) => rx.test(checkedLine));
      if (hard) {
        errors.push(`${rel}:${i + 1}: stale publication-status wording: ${line.trim().slice(0, 180)}`);
        continue;
      }
      if (checkedLine.includes(tag) || currentVersionRx.test(checkedLine)) {
        const stale = checkedLine.match(STALE_CURRENT_VERSION_PATTERN);
        if (stale) {
          errors.push(`${rel}:${i + 1}: current-version line still uses stale status wording (${stale[0]}): ${line.trim().slice(0, 180)}`);
        }
      }
    }
  }

  const requiredStatus = [
    {
      file: 'README.md',
      ok: (text) =>
        new RegExp(`published as a GitHub (?:pre-)?release`, 'i').test(text) &&
        text.includes(publishedDate) &&
        text.includes(tag) &&
        HISTORICAL_WORDING_NOTE.test(text),
      message: `README.md must state published status/date for ${tag} and document historical tagged-snapshot wording`,
    },
    {
      file: 'CHANGELOG.md',
      ok: (text) => /published GitHub (?:pre-)?release/i.test(text) && text.includes(publishedDate) && text.includes(tag),
      message: `CHANGELOG.md must record published status/date for ${tag}`,
    },
    {
      file: 'docs/INSTALL.md',
      ok: (text) => text.includes(tag) && /published/i.test(text) && /previous published/i.test(text),
      message: `docs/INSTALL.md must describe ${tag} as published`,
    },
    {
      file: 'docs/QUICKSTART.md',
      ok: (text) => text.includes(tag) && /published (?:pre-)?release/i.test(text),
      message: `docs/QUICKSTART.md must describe ${tag} as published`,
    },
    {
      file: 'docs/MIGRATION.md',
      ok: (text) => text.includes(tag) && text.includes(publishedDate) && new RegExp(`published`, 'i').test(text),
      message: `docs/MIGRATION.md must record publication date for ${tag}`,
    },
    {
      file: 'docs/PLATFORM-SUPPORT.md',
      ok: (text) => text.includes(tag) && /published pre-release/i.test(text) && text.includes(publishedDate),
      message: `docs/PLATFORM-SUPPORT.md must describe ${tag} as published on ${publishedDate}`,
    },
    {
      file: 'docs/ROADMAP.md',
      ok: (text) => /Current published pre-release status/i.test(text) && text.includes(tag) && text.includes(publishedDate),
      message: `docs/ROADMAP.md must show current published status and date for ${tag}`,
    },
    {
      file: 'docs/V1-BACKLOG.md',
      ok: (text) => new RegExp(`Published \\\`${escapeRegExp(tag)}\\\``).test(text) && text.includes(publishedDate),
      message: `docs/V1-BACKLOG.md must show published status for ${tag}`,
    },
    {
      file: 'docs/TESTING.md',
      ok: (text) =>
        new RegExp(`published as a GitHub (?:pre-)?release`, 'i').test(text) &&
        text.includes(publishedDate) &&
        HISTORICAL_WORDING_NOTE.test(text),
      message: `docs/TESTING.md must record published status/date and historical tagged-snapshot wording`,
    },
    {
      file: 'docs/PERFORMANCE.md',
      ok: (text) => text.includes(tag) && new RegExp(`published ${escapeRegExp(publishedDate)}`, 'i').test(text),
      message: `docs/PERFORMANCE.md must record published status for ${tag}`,
    },
    {
      file: 'docs/index.md',
      ok: (text) =>
        new RegExp(`published as a GitHub (?:pre-)?release`, 'i').test(text) &&
        text.includes(publishedDate) &&
        HISTORICAL_WORDING_NOTE.test(text),
      message: `docs/index.md must record published status/date and historical tagged-snapshot wording`,
    },
    {
      file: 'SECURITY.md',
      ok: (text) => text.includes(tag) && /published pre-release/i.test(text) && text.includes(publishedDate),
      message: `SECURITY.md must list ${tag} as a published pre-release with date`,
    },
    {
      file: 'docs/API.md',
      ok: (text) => text.includes(tag) && /published/i.test(text) && text.includes(publishedDate),
      message: `docs/API.md must record published status/date for ${tag}`,
    },
    {
      file: 'docs/COMPATIBILITY.md',
      ok: (text) => text.includes(tag) && /published pre-release/i.test(text) && text.includes(publishedDate),
      message: `docs/COMPATIBILITY.md must record published status for ${tag}`,
    },
    {
      file: 'docs/THREAT-MODEL.md',
      ok: (text) => text.includes(tag) && /published/i.test(text) && text.includes(publishedDate),
      message: `docs/THREAT-MODEL.md must record published status/date for ${tag}`,
    },
  ];
  for (const check of requiredStatus) {
    const text = readText(root, check.file);
    if (text === null) {
      errors.push(`publication status: missing ${check.file}`);
    } else if (!check.ok(text)) {
      errors.push(`publication status: ${check.message}`);
    }
  }
  return { publishedDate };
}

function checkPreviousVersion(root, identity, errors) {
  const { previousTag, previousVersion, version, tag, scaffoldText } = identity;
  if (!previousTag) {
    errors.push('previous versions: cannot determine immediate previous published tag; pass --previous-tag');
    return;
  }

  const immediatePrevious = new RegExp(
    `previous published[ \\t\`*]{0,8}${escapeRegExp(previousTag)}`,
    'i',
  );
  const previousChecks = [
    { file: identity.currentNotesRel, rx: immediatePrevious },
    { file: 'README.md', rx: immediatePrevious },
    { file: 'docs/INSTALL.md', rx: immediatePrevious },
    { file: 'docs/QUICKSTART.md', rx: immediatePrevious },
    { file: 'docs/MIGRATION.md', rx: immediatePrevious },
    { file: 'docs/TESTING.md', rx: new RegExp(`Published \\\`${escapeRegExp(previousTag)}\\\``) },
  ];
  for (const check of previousChecks) {
    const text = readText(root, check.file);
    if (text === null) {
      errors.push(`previous versions: missing ${check.file}`);
    } else if (!check.rx.test(text)) {
      errors.push(`previous versions: ${check.file} must identify ${previousTag} as the immediate previous published version`);
    }
  }

  const mainBlood = readText(root, 'apps/bdiscord/main.blood') ?? '';
  if (!mainBlood.includes(`VERSION_TRIPLE: str = "${version}"`)) {
    errors.push(`previous versions: apps/bdiscord/main.blood VERSION_TRIPLE must be ${version}`);
  }
  if (!scaffoldText.includes(`SCAFFOLD_DEFAULT_TAG: str = "${tag}"`)) {
    errors.push(`previous versions: apps/bdiscord/scaffold.blood SCAFFOLD_DEFAULT_TAG must be ${tag}`);
  }
  if (!scaffoldText.includes(`tag == "${previousTag}"`)) {
    errors.push(`previous versions: apps/bdiscord/scaffold.blood must map historical tag ${previousTag}`);
  }
  const preflight = readText(root, 'examples/music-bot-production/preflight.blood') ?? '';
  if (!preflight.includes(`core/voice/production ${version}`)) {
    errors.push(`previous versions: production preflight must expect core/voice/production ${version}`);
  }
  const packagePublic = readText(root, 'tools/package-public.ps1') ?? '';
  if (!packagePublic.includes(`[string]$Version = "${tag.replace(/^v/, '')}"`)) {
    errors.push(`previous versions: tools/package-public.ps1 default version must be ${tag.replace(/^v/, '')}`);
  }

  const currentDocs = [
    'README.md',
    'docs/INSTALL.md',
    'docs/QUICKSTART.md',
    'docs/MIGRATION.md',
    'docs/TESTING.md',
    identity.currentNotesRel,
  ];
  for (const rel of currentDocs) {
    const text = readText(root, rel);
    if (!text) continue;
    for (const [index, line] of text.split(/\r?\n/).entries()) {
      for (const clause of line.split(/[.;]/)) {
        if (/previous published/i.test(clause) && clause.includes(tag) && !clause.includes(previousTag)) {
          errors.push(`${rel}:${index + 1}: current tag ${tag} is mislabeled as a previous published version`);
        }
      }
    }
  }
  if (previousVersion && previousVersion === version) {
    errors.push('previous versions: previous version equals current version');
  }
}

function formatTestCounts(c) {
  return `${c.total} total = ${c.pure} pure/offline + ${c.native} strict native`;
}

function parsePublishedBaselineCounts(root, identity, errors) {
  const testing = readText(root, 'docs/TESTING.md');
  if (testing === null) {
    errors.push('published baseline: missing docs/TESTING.md');
    return null;
  }
  const row = new RegExp(
    `\\| Published \\\`${escapeRegExp(identity.tag)}\\\` \\| \\*\\*(\\d+)\\*\\* \\| \\*\\*(\\d+)\\*\\* \\| \\*\\*(\\d+)\\*\\* \\|`,
  ).exec(testing);
  if (!row) {
    errors.push(
      `published baseline: docs/TESTING.md release table row must record Published \`${identity.tag}\` counts (total, pure/offline, strict native)`,
    );
    return null;
  }
  const baseline = { total: Number(row[1]), pure: Number(row[2]), native: Number(row[3]) };
  if (baseline.pure + baseline.native !== baseline.total) {
    errors.push(
      `published baseline: docs/TESTING.md row for ${identity.tag} has inconsistent totals (${baseline.total} total != ${baseline.pure} pure/offline + ${baseline.native} strict native)`,
    );
    return null;
  }
  return baseline;
}

function checkCountsAndBadge(root, identity, baseline, source, releasePrep, errors) {
  const { total, pure, native } = baseline;
  const { tag, currentNotesRel } = identity;

  if (releasePrep) {
    if (source.total !== total || source.pure !== pure || source.native !== native) {
      errors.push(
        `test totals (release-prep): source declarations ${formatTestCounts(source)} do not match documented counts ${formatTestCounts(baseline)}`,
      );
    }
  } else if (source.total < total || source.pure < pure || source.native < native) {
    errors.push(
      `test inventory: source declarations ${formatTestCounts(source)} are below published baseline ${formatTestCounts(baseline)} (baseline tests may have been removed)`,
    );
  }

  const countDocs = [
    'README.md',
    currentNotesRel,
    'docs/TESTING.md',
    'docs/PLATFORM-SUPPORT.md',
    'docs/MIGRATION.md',
    'docs/ROADMAP.md',
    'docs/V1-BACKLOG.md',
    'docs/index.md',
    'docs/API.md',
    'docs/COMPATIBILITY.md',
  ];
  for (const rel of countDocs) {
    const text = readText(root, rel);
    if (text === null) {
      errors.push(`test totals: missing ${rel}`);
      continue;
    }
    if (!text.includes(`${total}/${total}`)) {
      errors.push(
        `test totals: ${rel} must state the documented published baseline total ${total}/${total} (documented: ${formatTestCounts(baseline)}; source: ${formatTestCounts(source)})`,
      );
    }
  }
  const mustShowBreakdown = ['README.md', currentNotesRel, 'docs/TESTING.md'];
  for (const rel of mustShowBreakdown) {
    const text = readText(root, rel) ?? '';
    if (!text.includes(`${pure}/${pure}`) || !text.includes(`${native}/${native}`)) {
      errors.push(`test totals: ${rel} must state ${pure}/${pure} pure/offline and ${native}/${native} strict native for the documented baseline`);
    }
  }
  const testing = readText(root, 'docs/TESTING.md') ?? '';
  const testingRow = new RegExp(
    `\\| Published \\\`${escapeRegExp(tag)}\\\` \\| \\*\\*${total}\\*\\* \\| \\*\\*${pure}\\*\\* \\| \\*\\*${native}\\*\\* \\|`,
  );
  if (!testingRow.test(testing)) {
    errors.push(
      `test totals: docs/TESTING.md release table row must read | Published \`${tag}\` | **${total}** | **${pure}** | **${native}** |`,
    );
  }

  const currentVersionRx = new RegExp(`\\b${escapeRegExp(identity.version)}\\b`);
  for (const { abs, rel } of listMarkdownFiles(root)) {
    if (!isScannedStatusDoc(rel, currentNotesRel)) continue;
    const lines = readFileSync(abs, 'utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (!line.includes(tag) && !currentVersionRx.test(line)) continue;
      if (/previous published|historical|baseline/i.test(line)) continue;
      for (const match of line.matchAll(/(\d+)\/(\d+) unique tests/g)) {
        if (Number(match[1]) !== total || Number(match[2]) !== total) {
          errors.push(`${rel}:${i + 1}: stale/incorrect unique test total ${match[0]} (expected ${total}/${total})`);
        }
      }
      for (const match of line.matchAll(/(\d+)\/(\d+) pure\/offline/g)) {
        if (Number(match[1]) !== pure || Number(match[2]) !== pure) {
          errors.push(`${rel}:${i + 1}: stale/incorrect pure/offline test total ${match[0]} (expected ${pure}/${pure})`);
        }
      }
      for (const match of line.matchAll(/(\d+)\/(\d+) strict native/g)) {
        if (Number(match[1]) !== native || Number(match[2]) !== native) {
          errors.push(`${rel}:${i + 1}: stale/incorrect strict native test total ${match[0]} (expected ${native}/${native})`);
        }
      }
    }
  }

  const readme = readText(root, 'README.md') ?? '';
  const badgeMatches = [...readme.matchAll(/<img src="docs\/assets\/badges\/offline-tests-(\d+)\.svg" alt="([^"]*)">/g)];
  if (badgeMatches.length !== 1) {
    errors.push(`badge reconciliation: README.md must reference exactly one offline-tests-<count>.svg badge (found ${badgeMatches.length})`);
  } else {
    const [, badgeCount, alt] = badgeMatches[0];
    if (Number(badgeCount) !== pure) {
      errors.push(`badge reconciliation: offline-tests-${badgeCount}.svg must match the ${pure} pure/offline test count (${total} unique includes ${native} strict native)`);
    }
    if (!alt.includes(`${pure} of ${pure} pure/offline tests passing`)) {
      errors.push(`badge reconciliation: README offline badge alt text must state "${pure} of ${pure} pure/offline tests passing"`);
    }
    if (!alt.includes(`${total}/${total} unique tests passed`)) {
      errors.push(`badge reconciliation: README offline badge alt text must state "${total}/${total} unique tests passed"`);
    }
    if (!alt.includes(`${native} strict native`)) {
      errors.push(`badge reconciliation: README offline badge alt text must state "${native} strict native"`);
    }
    const badgeRel = `docs/assets/badges/offline-tests-${pure}.svg`;
    const badgeSvg = readText(root, badgeRel);
    if (badgeSvg === null) {
      errors.push(`badge reconciliation: missing ${badgeRel}`);
    } else if (!badgeSvg.includes(`OFFLINE TESTS: ${pure} PASSING`) || !badgeSvg.includes(`>${pure} PASSING<`)) {
      errors.push(`badge reconciliation: ${badgeRel} content must report ${pure} PASSING`);
    }
  }
  if (!/Badge reconciliation/i.test(testing) || !testing.includes(`offline-tests-${pure}.svg`)) {
    errors.push('badge reconciliation: docs/TESTING.md must reconcile the offline-tests badge with the pure/offline and unique counts');
  }

  const versionBadge = `docs/assets/badges/version-${tag}.svg`;
  if (!readme.includes(`version-${tag}.svg`)) {
    errors.push(`badge reconciliation: README.md must reference version-${tag}.svg`);
  }
  const versionSvg = readText(root, versionBadge);
  if (versionSvg === null) {
    errors.push(`badge reconciliation: missing ${versionBadge}`);
  } else if (!versionSvg.includes(`VERSION: ${tag.toUpperCase()}`)) {
    errors.push(`badge reconciliation: ${versionBadge} content must report VERSION: ${tag.toUpperCase()}`);
  }
}

function extractMarkdownSection(text, heading) {
  const headingRx = new RegExp(`^## ${escapeRegExp(heading)}\\s*$`, 'm');
  const match = headingRx.exec(text);
  if (!match) return null;
  const rest = text.slice(match.index + match[0].length);
  const next = rest.search(/^## /m);
  return next === -1 ? rest : rest.slice(0, next);
}

function checkApiDocsPosture(root, counts, errors) {
  const api = readText(root, 'docs/API.md');
  if (api === null) return;
  const stability = extractMarkdownSection(api, 'Public API stability and deprecation policy');
  if (stability === null) {
    errors.push('api docs: docs/API.md must include "## Public API stability and deprecation policy"');
  } else {
    if (!/stability tiers/i.test(stability)) {
      errors.push('api docs: stability section must document stability tiers');
    }
    if (!/deprecation policy/i.test(stability)) {
      errors.push('api docs: stability section must document a deprecation policy');
    }
    if (!/additive/i.test(stability) || !/defaulted fields/i.test(stability)) {
      errors.push('api docs: stability section must document additive compatibility and defaulted fields');
    }
  }
  const limits = extractMarkdownSection(api, 'Current status and known limitations');
  if (limits === null) {
    errors.push('api docs: docs/API.md must include "## Current status and known limitations"');
    return;
  }
  if (!limits.includes(`${counts.total}/${counts.total} unique tests`)) {
    errors.push(`api docs: current limitations must state the documented published baseline unique total ${counts.total}/${counts.total}`);
  }
  if (!limits.includes(`${counts.pure}/${counts.pure} pure/offline`) || !limits.includes(`${counts.native}/${counts.native} strict native`)) {
    errors.push(
      `api docs: current limitations must state ${counts.pure}/${counts.pure} pure/offline and ${counts.native}/${counts.native} strict native`,
    );
  }
  const currentSuite = limits.match(/current suite passes[^0-9]{0,20}(\d+)\/(\d+)/i);
  if (currentSuite && (Number(currentSuite[1]) !== counts.total || Number(currentSuite[2]) !== counts.total)) {
    errors.push(
      `api docs: stale current-suite total ${currentSuite[1]}/${currentSuite[2]} in current limitations (expected ${counts.total}/${counts.total})`,
    );
  }
  if (/\b736\/736\b/.test(limits)) {
    errors.push('api docs: stale v0.16-era 736/736 test claim in current limitations');
  }
  const staleDeferred = limits.match(
    /does not implement[^\n.]*(?:OAuth2 role connections|guild widget PNG|outgoing webhook events|target_users_file)/i,
  );
  if (staleDeferred) {
    errors.push(`api docs: current limitations still claim deferred/unimplemented feature: ${staleDeferred[0].trim().slice(0, 180)}`);
  }
}

function checkReleaseNoteLinks(root, identity, errors) {
  const { tag, currentNotesRel } = identity;
  const currentNotesTarget = currentNotesRel;
  const currentNotesBase = currentNotesRel.replace(/^docs\//, '');
  const required = new Map([
    ['README.md', currentNotesTarget],
    ['docs/index.md', currentNotesBase],
    ['docs/INSTALL.md', currentNotesBase],
    ['docs/QUICKSTART.md', currentNotesBase],
    ['docs/MIGRATION.md', currentNotesBase],
  ]);
  for (const [rel, target] of required) {
    const text = readText(root, rel);
    if (text === null) {
      errors.push(`release-note links: missing ${rel}`);
      continue;
    }
    if (!new RegExp(`\\]\\(${escapeRegExp(target)}(?:#[^)]*)?\\)`).test(text)) {
      errors.push(`release-note links: ${rel} must link to current release notes ${target}`);
    }
  }

  const allMarkdown = listMarkdownFiles(root);
  for (const { abs, rel } of allMarkdown) {
    const text = readFileSync(abs, 'utf8');
    for (const match of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
      const label = match[1];
      const rawTarget = match[2].trim();
      if (!rawTarget || rawTarget.startsWith('#') || /^https?:\/\//i.test(rawTarget) || /^[a-z]+:/i.test(rawTarget)) {
        continue;
      }
      const targetNoFrag = rawTarget.split('#')[0].trim();
      if (!targetNoFrag) continue;
      const base = targetNoFrag.split('/').pop();
      if (!/release-notes-/i.test(base) && !/release notes/i.test(label)) continue;
      const resolved = resolve(dirname(abs), targetNoFrag);
      if (!existsSync(resolved) || !statSync(resolved).isFile()) {
        errors.push(`release-note links: ${rel} links to missing ${rawTarget}`);
        continue;
      }
      if (/release-notes-/i.test(base)) {
        const labelVersion = label.replace(/\.md\b/g, '').match(/v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)/);
        if (labelVersion) {
          const expectedBase = `release-notes-${labelVersion[1]}.md`;
          if (base !== expectedBase) {
            errors.push(
              `release-note links: ${rel} label "${label.trim()}" points to ${rawTarget} (expected ${expectedBase})`,
            );
          }
        }
      }
    }
  }
  if (!tag) errors.push('release-note links: current release tag is empty');
}

export function validateReleaseDocs(root = ROOT, options = {}) {
  const errors = [];
  const warnings = [];
  const releasePrep = Boolean(options.releasePrep);
  let identity;
  try {
    identity = parseReleaseIdentity(root, options);
  } catch (error) {
    return { errors: [error.message], warnings, summary: null };
  }

  const { publishedDate } = checkPublicationStatus(root, identity, errors, warnings);
  checkPreviousVersion(root, identity, errors);
  const sourceCounts = countTests(root);
  const baselineCounts = parsePublishedBaselineCounts(root, identity, errors);
  const documented = baselineCounts ?? sourceCounts;
  checkCountsAndBadge(root, identity, documented, sourceCounts, releasePrep, errors);
  checkApiDocsPosture(root, documented, errors);
  checkReleaseNoteLinks(root, identity, errors);

  const summary = {
    tag: identity.tag,
    version: identity.version,
    previousTag: identity.previousTag,
    publishedDate,
    tests: documented,
    sourceTests: sourceCounts,
    badge: `offline-tests-${documented.pure}.svg`,
    releasePrep,
    mode: releasePrep ? 'release-prep' : 'development',
  };
  return { errors, warnings, summary };
}

function printHelp() {
  console.log(
    [
      'Release-preparation documentation validator',
      '',
      'Usage:',
      '  node scripts/release-docs-check.mjs --check [--release-prep] [--root DIR] [--json]',
      '  node scripts/release-docs-check.mjs --help',
      '',
      'Default development mode validates that the current-facing docs and badge agree with the',
      'documented published baseline and that source test declarations are not below that baseline.',
      '--release-prep additionally requires source test declarations to exactly match the documented',
      'counts (fail on stale release-preparation totals). Also detects stale publication status,',
      'incorrect previous versions, API documentation/stability posture drift and incorrect or missing',
      'release-note links. Read-only.',
    ].join('\n'),
  );
}

function runCli(argv) {
  let checkFlag = false;
  let json = false;
  let releasePrep = false;
  let root = ROOT;
  let releaseTag = null;
  let previousTag = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      printHelp();
      return 0;
    }
    if (arg === '--check') {
      checkFlag = true;
    } else if (arg === '--release-prep') {
      releasePrep = true;
    } else if (arg === '--json') {
      json = true;
    } else if (arg === '--root') {
      root = resolve(argv[++i] || '');
    } else if (arg === '--release-tag') {
      releaseTag = argv[++i];
    } else if (arg === '--previous-tag') {
      previousTag = argv[++i];
    } else {
      console.error(`release-docs-check: unknown argument ${arg}`);
      return 2;
    }
  }
  if (!checkFlag) {
    printHelp();
    return 2;
  }
  const result = validateReleaseDocs(root, { releaseTag, previousTag, releasePrep });
  if (json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.errors.length > 0) {
    for (const error of result.errors) console.error(`release-docs-check: ${error}`);
    console.error(`release-docs-check: failed with ${result.errors.length} error(s)`);
  } else {
    const s = result.summary;
    console.log(
      `release-docs-check: ok (${s.tag} published ${s.publishedDate}; documented baseline ${s.tests.total} unique = ${s.tests.pure} pure/offline + ${s.tests.native} strict native; source ${s.sourceTests.total} unique = ${s.sourceTests.pure} pure/offline + ${s.sourceTests.native} strict native; badge ${s.badge}; previous ${s.previousTag}; mode ${s.mode})`,
    );
  }
  return result.errors.length === 0 ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = runCli(process.argv.slice(2));
}
