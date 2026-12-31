#!/usr/bin/env node
/*
 * Blood compiler README badge: approved-design generator and drift guard.
 *
 * Why this exists
 * ---------------
 * docs/assets/badges/blood-0.0.26.svg is the approved Blood compiler badge:
 * a "for-the-badge" shield (BLOOD | <version>) with a #555555 label,
 * #c4122f value, white uppercase typography, square corners, a 28-unit
 * viewBox rendered at a responsive 23px height (width 108.223214 for a
 * six-character version such as 0.0.29) and the bold value text.
 *
 * During the Blood 0.0.28 and 0.0.29 compiler migrations a brand-new badge
 * file was hand-copied from the old default-style blood-0.0.25.svg instead
 * of being derived from the approved 0.0.26 template. That silently
 * regressed the README compiler badge to the small blue (20px, #007ec6,
 * title-case "Blood") default shield.
 *
 * This script makes the approved design the single source of truth:
 *
 *   node scripts/blood-badge.mjs             sync badge to the Blood version pinned in CI
 *   node scripts/blood-badge.mjs 0.0.30      sync badge to an explicit compiler version
 *   node scripts/blood-badge.mjs --check     read-only: fail on any drift or style regression
 *
 * Sync writes docs/assets/badges/blood-<version>.svg (repository-local) and
 * repoints only the Blood compiler badge anchor in README.md (release-tag
 * destination, local asset path and alt text). The logo, all other badges and
 * every other README line are left untouched.
 *
 * --check is read-only and is wired into CI (.github/workflows/ci.yml), so a
 * future compiler bump that updates the CI pin without regenerating the badge
 * (or regenerates it in the default shields style) fails the build.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CI_PATH = join(ROOT, '.github', 'workflows', 'ci.yml');
const README_PATH = join(ROOT, 'README.md');
const BADGES_REL_DIR = 'docs/assets/badges';
const BADGES_DIR = join(ROOT, BADGES_REL_DIR);
const APPROVED_TEMPLATE_VERSION = '0.0.26';
const APPROVED_TEMPLATE_PATH = join(BADGES_DIR, `blood-${APPROVED_TEMPLATE_VERSION}.svg`);
const COMPILER_RELEASE_BASE = 'https://github.com/anomalyco/blood/releases/tag/v';

/* Approved "for-the-badge" geometry, taken from docs/assets/badges/blood-0.0.26.svg. */
const BADGE = {
  label: 'BLOOD',
  labelBackground: '#555', // #555555
  valueBackground: '#c4122f',
  textColor: '#fff',
  fontFamily: 'Verdana,Geneva,DejaVu Sans,sans-serif',
  fontSize: 100,
  textY: 175,
  renderedHeight: 23,
  viewBoxHeight: 28,
  paddingUnits: 24, // 12 units each side of the text
  labelTextUnits: 41.25, // BLOOD (5 chars at 8.25 units/char)
  valueTextUnitsPerChar: 42.5 / 6, // "0.0.26" => 42.5 units
  textLengthScale: 10, // font-size 100 rendered with transform scale(.1)
};

const VERSION_RE = /^[0-9A-Za-z][0-9A-Za-z.+-]*$/;
const COMPILER_BADGE_ANCHOR_RE =
  /<a href="https:\/\/github\.com\/anomalyco\/blood\/releases\/tag\/v([^"]+)"><img src="(docs\/assets\/badges\/blood-([^"]+)\.svg)" alt="([^"]*)"><\/a>/;

/** Format a number like the approved shields-style template (trim trailing zeros). */
function num(value, maxDecimals = 4) {
  const fixed = value.toFixed(maxDecimals);
  const trimmed = fixed.includes('.') ? fixed.replace(/0+$/, '').replace(/\.$/, '') : fixed;
  return trimmed === '-0' ? '0' : trimmed;
}

/** Build the approved Blood compiler badge SVG for any compiler version. */
export function buildBloodBadge(version) {
  const v = String(version).trim();
  if (!VERSION_RE.test(v)) {
    throw new Error(`invalid compiler version "${version}" (expected e.g. 0.0.29)`);
  }
  const labelText = BADGE.labelTextUnits;
  const labelRect = labelText + BADGE.paddingUnits; // 65.25 for BLOOD
  const valueText = v.length * BADGE.valueTextUnitsPerChar; // 42.5 for six characters
  const valueRect = valueText + BADGE.paddingUnits; // 66.5 for 0.0.29
  const total = labelRect + valueRect; // 131.75 for 0.0.29
  const width = (total * BADGE.renderedHeight) / BADGE.viewBoxHeight; // 108.223214
  const labelX = (labelRect / 2) * BADGE.textLengthScale; // 326.25
  const valueX = (labelRect + valueRect / 2) * BADGE.textLengthScale; // 985
  const labelLength = labelText * BADGE.textLengthScale; // 412.5
  const valueLength = valueText * BADGE.textLengthScale; // 425
  const accessible = `${BADGE.label}: ${v}`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${num(width, 6)}" height="${BADGE.renderedHeight}" ` +
    `viewBox="0 0 ${num(total)} ${BADGE.viewBoxHeight}" role="img" aria-label="${accessible}">` +
    `<title>${accessible}</title>` +
    `<g shape-rendering="crispEdges">` +
    `<rect width="${num(labelRect)}" height="${BADGE.viewBoxHeight}" fill="${BADGE.labelBackground}"/>` +
    `<rect x="${num(labelRect)}" width="${num(valueRect)}" height="${BADGE.viewBoxHeight}" fill="${BADGE.valueBackground}"/>` +
    `</g>` +
    `<g fill="${BADGE.textColor}" text-anchor="middle" font-family="${BADGE.fontFamily}" ` +
    `text-rendering="geometricPrecision" font-size="${BADGE.fontSize}">` +
    `<text transform="scale(.1)" x="${num(labelX)}" y="${BADGE.textY}" textLength="${num(labelLength)}">${BADGE.label}</text>` +
    `<text transform="scale(.1)" x="${num(valueX)}" y="${BADGE.textY}" textLength="${num(valueLength)}" ` +
    `font-weight="bold">${v}</text>` +
    `</g></svg>`
  );
}

function normalize(text) {
  return text.replace(/\r\n/g, '\n').replace(/\n+$/, '');
}

function badgeRelPath(version) {
  return `${BADGES_REL_DIR}/blood-${version}.svg`;
}

/** All Blood compiler versions pinned in CI (Linux tarball / Windows zip). */
function ciPinnedVersions() {
  if (!existsSync(CI_PATH)) return [];
  const ci = readFileSync(CI_PATH, 'utf8');
  const versions = new Set();
  const re = /blood-(\d+\.\d+\.\d+)-(?:linux-x86_64\.tar\.gz|windows-x86_64\.zip)/g;
  for (const match of ci.matchAll(re)) versions.add(match[1]);
  return [...versions];
}

function readReadmeAnchor() {
  const readme = readFileSync(README_PATH, 'utf8');
  const matches = [...readme.matchAll(new RegExp(COMPILER_BADGE_ANCHOR_RE.source, 'g'))];
  if (matches.length !== 1) {
    return { readme, matches, anchor: null };
  }
  const m = matches[0];
  return {
    readme,
    matches,
    anchor: { hrefVersion: m[1], src: m[2], fileVersion: m[3], alt: m[4], raw: m[0] },
  };
}

function printHelp() {
  console.log(
    [
      'Blood compiler README badge generator / guard',
      '',
      'Usage:',
      '  node scripts/blood-badge.mjs            sync badge to the Blood version pinned in CI',
      '  node scripts/blood-badge.mjs <version>  sync badge to an explicit compiler version',
      '  node scripts/blood-badge.mjs --check    read-only verification (used by CI)',
      '  node scripts/blood-badge.mjs --help',
      '',
      'The approved design lives in docs/assets/badges/blood-0.0.26.svg:',
      'BLOOD (label #555555) | <version> (value #c4122f), white uppercase bold',
      'typography, square corners, 23px responsive height.',
    ].join('\n'),
  );
}

function sync(versionArg) {
  const pinned = ciPinnedVersions();
  if (pinned.length > 1) {
    throw new Error(`CI pins disagreeing Blood versions (${pinned.join(', ')}); fix .github/workflows/ci.yml first`);
  }
  const version = versionArg || pinned[0];
  if (!version) {
    throw new Error('no Blood version pinned in CI and none given; usage: node scripts/blood-badge.mjs <version>');
  }
  const svg = `${buildBloodBadge(version)}\n`;
  const relPath = badgeRelPath(version);
  const absPath = join(ROOT, relPath);
  const changed = [];

  const currentBadge = existsSync(absPath) ? normalize(readFileSync(absPath, 'utf8')) : null;
  if (currentBadge !== normalize(svg)) {
    writeFileSync(absPath, svg, 'utf8');
    changed.push(relPath);
  }

  const { readme, anchor } = readReadmeAnchor();
  if (!anchor) {
    throw new Error(
      'README.md does not contain exactly one Blood compiler badge anchor ' +
        `(expected <a href="${COMPILER_RELEASE_BASE}<version>"><img src="${badgeRelPath('<version>')}" alt="Blood <version>"></a>)`,
    );
  }
  const wanted =
    `<a href="${COMPILER_RELEASE_BASE}${version}">` +
    `<img src="${relPath}" alt="Blood ${version}"></a>`;
  if (anchor.raw !== wanted) {
    const next = readme.replace(anchor.raw, wanted);
    writeFileSync(README_PATH, next, 'utf8');
    changed.push('README.md');
  }

  if (changed.length === 0) {
    console.log(`Blood badge ${version}: already up to date (${relPath}, README.md).`);
  } else {
    console.log(`Blood badge ${version}: updated ${changed.join(', ')}.`);
  }
}

function check(versionArg) {
  const errors = [];
  const pinned = ciPinnedVersions();
  if (pinned.length === 0) {
    errors.push('.github/workflows/ci.yml does not pin a Blood compiler release (expected blood-<version>-linux-x86_64.tar.gz)');
  } else if (pinned.length > 1) {
    errors.push(`.github/workflows/ci.yml pins disagreeing Blood versions: ${pinned.join(', ')}`);
  }
  const pinnedVersion = pinned.length === 1 ? pinned[0] : null;
  if (versionArg && pinnedVersion && versionArg !== pinnedVersion) {
    errors.push(`CI pins Blood ${pinnedVersion} but --check was asked for ${versionArg}`);
  }
  const version = versionArg || pinnedVersion;

  /* The approved template must stay intact: it is the design source of truth. */
  if (!existsSync(APPROVED_TEMPLATE_PATH)) {
    errors.push(`approved template ${badgeRelPath(APPROVED_TEMPLATE_VERSION)} is missing`);
  } else if (normalize(readFileSync(APPROVED_TEMPLATE_PATH, 'utf8')) !== buildBloodBadge(APPROVED_TEMPLATE_VERSION)) {
    errors.push(
      `approved template ${badgeRelPath(APPROVED_TEMPLATE_VERSION)} no longer matches the canonical ` +
        'for-the-badge design (BLOOD | version, #555555/#c4122f, 23px, square corners)',
    );
  }

  const { matches, anchor } = readReadmeAnchor();
  if (matches.length === 0) {
    errors.push('README.md has no repository-local Blood compiler badge anchor');
  } else if (matches.length > 1) {
    errors.push(`README.md has ${matches.length} Blood compiler badge anchors; expected exactly 1`);
  }

  if (anchor && version) {
    if (anchor.hrefVersion !== version) {
      errors.push(`README.md compiler badge links to v${anchor.hrefVersion}, expected v${version} (CI pin)`);
    }
    if (anchor.fileVersion !== version) {
      errors.push(`README.md compiler badge points at blood-${anchor.fileVersion}.svg, expected blood-${version}.svg`);
    }
    if (anchor.src !== badgeRelPath(version)) {
      errors.push(`README.md compiler badge must use repository-local asset ${badgeRelPath(version)} (found ${anchor.src})`);
    }
    if (anchor.alt !== `Blood ${version}`) {
      errors.push(`README.md compiler badge alt text is "${anchor.alt}", expected "Blood ${version}"`);
    }
    const absPath = join(ROOT, badgeRelPath(version));
    if (!existsSync(absPath)) {
      errors.push(`${badgeRelPath(version)} is missing (run: node scripts/blood-badge.mjs ${version})`);
    } else {
      const actual = normalize(readFileSync(absPath, 'utf8'));
      const expected = buildBloodBadge(version);
      if (actual !== expected) {
        const hints = [];
        if (!/height="23"/.test(actual)) hints.push('rendered height is not 23px');
        if (!/fill="#c4122f"/.test(actual)) hints.push('value background is not #c4122f');
        if (!/fill="#555(?:555)?"/.test(actual)) hints.push('label background is not #555555');
        if (/>BLOOD</.test(actual) === false) hints.push('label is not uppercase BLOOD');
        errors.push(
          `${badgeRelPath(version)} does not match the approved for-the-badge template` +
            (hints.length ? ` (${hints.join('; ')})` : '') +
            `; regenerate with: node scripts/blood-badge.mjs ${version}`,
        );
      }
    }
  }

  if (errors.length) {
    console.error('Blood compiler badge check FAILED:');
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(
    `Blood compiler badge check passed: README -> ${badgeRelPath(version)} ` +
      `(BLOOD | ${version}, #555555/#c4122f, 23px, for-the-badge) matches CI pin and approved template.`,
  );
}

function main(argv) {
  const args = argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    return;
  }
  if (args.includes('--check')) {
    const versionArg = args.find((a) => !a.startsWith('-'));
    check(versionArg);
    return;
  }
  const versionArg = args.find((a) => !a.startsWith('-'));
  sync(versionArg);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv);
  } catch (error) {
    console.error(`blood-badge: ${error.message}`);
    process.exitCode = 1;
  }
}
