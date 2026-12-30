#!/usr/bin/env node
// Offline libdave interoperability fixture (test-only).
//
// The external-sender wire format and the `splitCommitWelcome` parser mirror the upstream
// discord/libdave JavaScript WASM interoperability test (`js/__tests__/wasm/WasmBindings-test.ts`).
// Node's maintained crypto provider signs the test-only MLS external Add proposal; all DAVE/MLS
// operations and media frame encryption are performed by the official libdave library itself.
//
// Usage:
//   node scripts/libdave-interop-fixture.mjs add <group_id> <key_package_hex>
//       -> external_sender=<hex>
//          proposal=<hex>
//   node scripts/libdave-interop-fixture.mjs split <commit_welcome_hex>
//       -> commit=<hex>
//          welcome=<hex>

import { generateKeyPairSync, sign } from 'node:crypto';

// Hard safety bound for the offline fixture so a hung parent/test cannot leave Node alive.
const watchdog = setTimeout(() => {
  process.stderr.write('fixture error: timeout\n');
  process.exit(2);
}, 8000);
watchdog.unref();

function uint(value, size) {
  const out = Buffer.alloc(size);
  let remaining = BigInt(value);
  for (let i = size - 1; i >= 0; i--) {
    out[i] = Number(remaining & 0xffn);
    remaining >>= 8n;
  }
  return out;
}

function opaque(data) {
  const length = data.length;
  const prefix =
    length < 0x40
      ? uint(length, 1)
      : length < 0x4000
        ? uint(0x4000 | length, 2)
        : uint(0x80000000 | length, 4);
  return Buffer.concat([prefix, data]);
}

function hexToBytes(hex) {
  if (hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    throw new Error('invalid hex input');
  }
  return Buffer.from(hex, 'hex');
}

class Reader {
  constructor(bytes) {
    this.bytes = bytes;
    this.offset = 0;
  }

  uint(size) {
    let value = 0;
    for (let i = 0; i < size; i++) {
      if (this.offset >= this.bytes.length) throw new Error('truncated MLS message');
      value = value * 256 + this.bytes[this.offset++];
    }
    return value;
  }

  skipOpaque() {
    if (this.offset >= this.bytes.length) throw new Error('truncated MLS message');
    const prefixSize = 1 << (this.bytes[this.offset] >> 6);
    let length = this.bytes[this.offset++] & 0x3f;
    for (let i = 1; i < prefixSize; i++) {
      if (this.offset >= this.bytes.length) throw new Error('truncated MLS message');
      length = length * 256 + this.bytes[this.offset++];
    }
    if (this.offset + length > this.bytes.length) throw new Error('truncated MLS message');
    this.offset += length;
  }

  skipLeafNode() {
    this.skipOpaque(); // encryption_key
    this.skipOpaque(); // signature_key
    this.uint(2); // credential_type, basic
    this.skipOpaque(); // identity
    for (let i = 0; i < 5; i++) this.skipOpaque(); // capabilities
    const source = this.uint(1);
    if (source === 1) {
      this.offset += 16;
    } else if (source === 3) {
      this.skipOpaque();
    }
    this.skipOpaque(); // extensions
    this.skipOpaque(); // signature
  }
}

function splitCommitWelcome(commitWelcome) {
  const reader = new Reader(commitWelcome);
  reader.uint(4); // version, wire_format
  reader.skipOpaque(); // group_id
  reader.uint(8); // epoch
  const senderType = reader.uint(1);
  reader.uint(4); // sender index
  reader.skipOpaque(); // authenticated_data
  if (reader.uint(1) !== 3) throw new Error('not an MLS commit');
  reader.skipOpaque(); // proposals
  if (reader.uint(1) === 1) {
    reader.skipLeafNode();
    reader.skipOpaque(); // path nodes
  }
  reader.skipOpaque(); // signature
  reader.skipOpaque(); // confirmation_tag
  if (senderType === 1) reader.skipOpaque(); // membership_tag
  return { commit: commitWelcome.subarray(0, reader.offset), welcome: commitWelcome.subarray(reader.offset) };
}

class ExternalSender {
  constructor(groupId) {
    this.groupId = groupId;
    this.keys = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  }

  marshalled() {
    const jwk = this.keys.publicKey.export({ format: 'jwk' });
    const publicKey = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]);
    return Buffer.concat([opaque(publicKey), uint(1, 2), opaque(Buffer.from([0, 1, 1, 0]))]);
  }

  proposeAdd(epoch, keyPackage) {
    return this.propose(epoch, Buffer.concat([uint(1, 2), keyPackage]));
  }

  propose(epoch, proposal) {
    const header = Buffer.concat([uint(1, 2), uint(1, 2)]);
    const content = Buffer.concat([
      opaque(uint(this.groupId, 8)),
      uint(epoch, 8),
      Buffer.from([2]),
      uint(0, 4),
      opaque(Buffer.alloc(0)),
      Buffer.from([2]),
      proposal,
    ]);
    const toBeSigned = Buffer.concat([
      opaque(Buffer.from('MLS 1.0 FramedContentTBS')),
      opaque(Buffer.concat([header, content])),
    ]);
    const signature = sign('sha256', toBeSigned, this.keys.privateKey);
    return Buffer.concat([Buffer.from([0]), opaque(Buffer.concat([header, content, opaque(signature)]))]);
  }
}

function main() {
  const [mode, a, b] = process.argv.slice(2);
  if (mode === 'add' && a !== undefined && b !== undefined) {
    const groupId = BigInt(a);
    if (groupId < 0n || groupId > 0xffffffffffffffffn) throw new Error('invalid group id');
    const externalSender = new ExternalSender(groupId);
    const keyPackage = hexToBytes(b);
    const proposal = externalSender.proposeAdd(0, keyPackage);
    process.stdout.write(`external_sender=${externalSender.marshalled().toString('hex')}\n`);
    process.stdout.write(`proposal=${proposal.toString('hex')}\n`);
    return;
  }
  if (mode === 'split' && a !== undefined) {
    const { commit, welcome } = splitCommitWelcome(hexToBytes(a));
    process.stdout.write(`commit=${commit.toString('hex')}\n`);
    process.stdout.write(`welcome=${welcome.toString('hex')}\n`);
    return;
  }
  throw new Error('usage: libdave-interop-fixture.mjs add <group_id> <key_package_hex> | split <commit_welcome_hex>');
}

try {
  main();
  clearTimeout(watchdog);
} catch (error) {
  clearTimeout(watchdog);
  process.stderr.write(`fixture error: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
