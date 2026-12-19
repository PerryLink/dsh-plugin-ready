import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateReleasePreflightV2 } from '../src/v2-release-preflight.mjs';

test('evaluateReleasePreflightV2 blocks missing packed entry or expired waivers', () => {
  assert.equal(
    evaluateReleasePreflightV2({ tarballFiles: ['lib/index.js', 'package.json'], expiredWaiverCount: 0 }).ready,
    true,
  );
  assert.equal(
    evaluateReleasePreflightV2({ tarballFiles: ['package.json'], expiredWaiverCount: 1 }).errors.length,
    2,
  );
});
