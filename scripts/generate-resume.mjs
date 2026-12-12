import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(projectRoot, 'pdf', 'Prakash_Chaurasia_Resume.pdf');
const outputPath = path.join(projectRoot, 'public', 'Prakash_Chaurasia_Resume.pdf');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

if (!fs.existsSync(sourcePath)) {
  throw new Error(`Resume source PDF not found: ${sourcePath}`);
}

const pdfHeader = fs.readFileSync(sourcePath).subarray(0, 5).toString('ascii');
if (pdfHeader !== '%PDF-') {
  throw new Error(`Resume source is not a valid PDF: ${sourcePath}`);
}

fs.copyFileSync(sourcePath, outputPath);
console.log(`Published resume PDF from ${sourcePath} to ${outputPath}`);
