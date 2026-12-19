/**
 * Release preflight gate: verifies packed tarball cold-load list and checks
 * that no expired `.dsh-waiver.yml` entries slip into a release.
 * @param {{ tarballFiles?: string[], requiredEntry?: string, expiredWaiverCount?: number }} input
 */
export function evaluateReleasePreflightV2({
  tarballFiles = [],
  requiredEntry = 'lib/index.js',
  expiredWaiverCount = 0,
}) {
  const errors = [];
  if (!tarballFiles.includes(requiredEntry)) {
    errors.push(`missing_packed_entry:${requiredEntry}`);
  }
  if (expiredWaiverCount > 0) {
    errors.push(`expired_waivers_blocking_release:${expiredWaiverCount}`);
  }
  return { ready: errors.length === 0, errors };
}
