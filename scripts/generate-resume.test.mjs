import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(projectRoot, 'pdf', 'Prakash_Chaurasia_Resume.pdf');
const outputPath = path.join(projectRoot, 'public', 'Prakash_Chaurasia_Resume.pdf');
const generatorPath = path.join(projectRoot, 'scripts', 'generate-resume.mjs');

test('publishes the supplied resume PDF unchanged', () => {
  const result = spawnSync(process.execPath, [generatorPath], {
    cwd: projectRoot,
    encoding: 'utf8',
  });

  assert.equal(result.status, 0, result.stderr);

  const source = readFileSync(sourcePath);
  const published = readFileSync(outputPath);
  assert.equal(source.subarray(0, 5).toString('ascii'), '%PDF-');
  assert.deepEqual(published, source);
});
