import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { formatDuration } from '../examples/duration-label/pinned.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url));

test('method snapshots are the bytes recorded when they were copied', () => {
  const { files } = JSON.parse(read('methods/snapshot.json'));
  assert.ok(Object.keys(files).length > 0);
  for (const [path, digest] of Object.entries(files)) {
    assert.equal(createHash('sha256').update(read(`methods/${path}`)).digest('hex'), digest, path);
  }
});

test('the pinned example meets every case it states', () => {
  for (const { input, expected } of JSON.parse(read('examples/duration-label/cases.json'))) {
    if (expected === 'throws RangeError') assert.throws(() => formatDuration(input), RangeError);
    else assert.equal(formatDuration(input), expected);
  }
});
