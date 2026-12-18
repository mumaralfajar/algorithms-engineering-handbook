#!/usr/bin/env node
import { curriculumIssues, curriculumUnits } from '../../scripts/curriculum-quality.mjs';

const units = curriculumUnits();
const incomplete = units
  .map(({ path, content }) => ({ path, issues: curriculumIssues(path, content) }))
  .filter(({ issues }) => issues.length > 0);
const strictAdvanced = process.argv.includes('--strict-advanced');
const incompleteAdvanced = incomplete.filter(({ path }) => /^0[123]-[^/]+\/bagian-[1-7]-[^/]+\/(?:2[5-9]|3\d|4[0-2])-/.test(path));

console.log(`Checked ${units.length} teaching module(s); ${units.length - incomplete.length} meet the documented structural completion criteria.`);
if (incomplete.length > 0) {
  console.log(`${incomplete.length} module(s) remain draft and should not be reported as complete:`);
  for (const { path, issues } of incomplete) {
    console.log(`  - ${path}: missing ${issues.join(', ')}`);
  }
}
if (strictAdvanced && incompleteAdvanced.length > 0) {
  console.error(`${incompleteAdvanced.length} advanced module(s) fail the required completion criteria.`);
  process.exitCode = 1;
}
