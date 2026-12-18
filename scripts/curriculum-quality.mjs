import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

const ROOT = join(import.meta.dirname, '..');

export function isTeachingModule(path) {
  const normalized = path.split(sep).join('/');
  return /^00-fondasi\/F\d{2}-[^/]+\/README\.md$/.test(normalized)
    || /^0[123]-[^/]+\/bagian-[1-7]-[^/]+\/\d{2}-[^/]+\/README\.md$/.test(normalized)
    || /^04-perbandingan\/P\d{2}-[^/]+\/README\.md$/.test(normalized);
}

function hasHeading(content, heading) {
  return new RegExp(`^##\\s+.*${heading}.*$`, 'im').test(content);
}

function objectiveCount(content) {
  const start = content.search(/^##\s+.*Tujuan pembelajaran.*$/im);
  if (start < 0) return 0;
  const section = content.slice(start);
  const nextHeading = section.slice(3).search(/^##\s+/m);
  const body = nextHeading < 0 ? section : section.slice(0, nextHeading + 3);
  return (body.match(/^\s*\d+\.\s+\S.*$/gm) ?? []).length;
}

function hasSolution(path) {
  const directory = join(ROOT, dirname(path), 'solusi');
  if (!existsSync(directory) || !statSync(directory).isDirectory()) return false;
  return readdirSync(directory).some((entry) => entry.endsWith('.md'));
}

export function curriculumIssues(path, content) {
  if (!isTeachingModule(path)) return [];
  const normalized = path.split(sep).join('/');
  const issues = [];

  if (!hasHeading(content, 'Tujuan pembelajaran')) issues.push('tujuan pembelajaran');
  else {
    const count = objectiveCount(content);
    if (count < 3 || count > 5) issues.push('3-5 tujuan terukur');
  }
  if (!/\*\*Prasyarat:\*\*/i.test(content.split('\n').slice(0, 5).join('\n'))) issues.push('metadata prasyarat');
  if (!/```mermaid\b/.test(content)) issues.push('diagram Mermaid');
  if (!hasHeading(content, 'Implementasi')) issues.push('bagian implementasi');
  if (!hasHeading(content, 'Latihan')) issues.push('bagian latihan');
  if (!hasHeading(content, 'Ringkasan')) issues.push('ringkasan');
  if (!/(pembuktian|bukti|loop invariant|kompleksitas|analisis)/i.test(content)) issues.push('analisis/pembuktian');
  if (!/solusi\//i.test(content)) issues.push('tautan solusi');
  if (!/> *\[!IMPORTANT\]/i.test(content)) issues.push('callout Di dunia nyata');
  if (!/> *\[!WARNING\]/i.test(content)) issues.push('callout Jebakan');
  if (!hasSolution(path)) issues.push('folder solusi dengan file Markdown');

  if (/^0[123]-[^/]+\/bagian-[1-7]-[^/]+\/(?:2[5-9]|3\d|4[0-2])-/.test(normalized)) {
    if (!/(analisis|pembuktian|proof|invariant|kompleksitas)/i.test(content)) issues.push('analisis/pembuktian');
    if (!/https?:\/\//i.test(content)) issues.push('sumber teknis');
  }
  return issues;
}

export function completionStatus(path, content) {
  return curriculumIssues(path, content).length === 0 ? 'selesai' : 'draft';
}

export function curriculumUnits(root = ROOT) {
  const results = [];
  function walk(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && entry.name === 'README.md') {
        const rel = relative(root, path);
        if (isTeachingModule(rel)) results.push({ path: rel, content: readFileSync(path, 'utf8') });
      }
    }
  }
  for (const directory of ['00-fondasi', '01-csharp', '02-java', '03-typescript', '04-perbandingan']) {
    walk(join(root, directory));
  }
  return results;
}
