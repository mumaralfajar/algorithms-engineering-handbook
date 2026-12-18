#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const file = process.argv[2];
const expectedTrack = process.argv[3];
if (!file || !expectedTrack) {
  console.error('Usage: node .github/scripts/verify-benchmark-results.mjs <results.json> <track>');
  process.exit(2);
}

let report;
try {
  report = JSON.parse(readFileSync(file, 'utf8'));
} catch (error) {
  console.error(`Cannot read benchmark report ${file}: ${error.message}`);
  process.exit(1);
}

const expectedIds = Array.from({ length: 42 }, (_, index) => `M${String(index + 1).padStart(2, '0')}`);
const results = report?.results;
const errors = [];
if (report?.track !== expectedTrack) errors.push(`track must be ${expectedTrack}`);
if (!Array.isArray(results) || results.length !== expectedIds.length) {
  errors.push('results must contain exactly 42 module entries');
} else {
  const ids = results.map((entry) => entry?.moduleId);
  if (new Set(ids).size !== expectedIds.length || expectedIds.some((id) => !ids.includes(id))) {
    errors.push('results must contain each module ID M01-M42 exactly once');
  }
  for (const entry of results) {
    if (typeof entry?.operation !== 'string' || entry.operation.trim() === '') {
      errors.push(`${entry?.moduleId ?? 'unknown'}: missing measured operation`);
      continue;
    }
    const measurements = entry.measurements;
    if (!Array.isArray(measurements) || measurements.length < 3) {
      errors.push(`${entry.moduleId}: at least three input-size measurements are required`);
      continue;
    }
    let previous = null;
    for (const [index, measurement] of measurements.entries()) {
      if (!Number.isFinite(measurement?.n) || measurement.n <= (previous?.n ?? 0)) {
        errors.push(`${entry.moduleId}: input sizes must be positive and strictly increasing`);
      }
      if (previous && Math.abs(measurement.n - previous.n * 2) > 1) {
        errors.push(`${entry.moduleId}: each input size must double (allowing integer rounding)`);
      }
      if (!Array.isArray(measurement?.samplesMs) || measurement.samplesMs.length < 5
          || !measurement.samplesMs.every((sample) => Number.isFinite(sample) && sample >= 0)) {
        errors.push(`${entry.moduleId}: each input size needs at least five non-negative timing samples`);
      }
      if (!Number.isFinite(measurement?.meanMs) || measurement.meanMs < 0) {
        errors.push(`${entry.moduleId}: invalid meanMs`);
      } else if (Array.isArray(measurement?.samplesMs) && measurement.samplesMs.length > 0) {
        const average = measurement.samplesMs.reduce((sum, sample) => sum + sample, 0) / measurement.samplesMs.length;
        if (Math.abs(measurement.meanMs - average) > Math.max(0.001, average * 0.01)) {
          errors.push(`${entry.moduleId}: meanMs does not match timing samples`);
        }
      }
      if (index === 0 && measurement?.doublingRatio !== null) {
        errors.push(`${entry.moduleId}: first doublingRatio must be null`);
      }
      if (index > 0 && Number.isFinite(previous?.meanMs) && Number.isFinite(measurement?.meanMs)) {
        const computed = previous.meanMs === 0 ? null : measurement.meanMs / previous.meanMs;
        if (computed === null && measurement?.doublingRatio !== null) {
          errors.push(`${entry.moduleId}: doublingRatio must be null when the previous timing is zero`);
        } else if (computed !== null && (!Number.isFinite(measurement?.doublingRatio)
            || Math.abs(measurement.doublingRatio - computed) > Math.max(0.01, computed * 0.01))) {
          errors.push(`${entry.moduleId}: doublingRatio does not match adjacent mean timings`);
        }
      }
      previous = measurement;
    }
  }
}

if (errors.length > 0) {
  console.error(`Invalid benchmark report (${errors.length} issue(s)):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`Verified ${expectedTrack} benchmark report: 42 labs, multiple input sizes, at least five measured samples, and doubling ratios.`);
