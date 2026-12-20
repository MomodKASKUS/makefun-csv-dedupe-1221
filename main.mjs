// First occurrence wins: exact whole-line CSV dedupe, header kept once.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export function dedupeCsv(text) {
  if (text.length === 0) return '';
  const lines = text.split('\n');
  // The final newline terminates the last line; on top of that, a single
  // trailing empty line is ignored (but an empty row anywhere else, or a
  // second trailing empty line, is a real data row kept once).
  if (lines[lines.length - 1] === '') lines.pop();
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  if (lines.length === 0) return '';
  const seen = new Set();
  // Chunked output assembly: flush kept rows into string parts every 8192
  // rows so a huge file never builds one giant intermediate array of lines
  // beyond the split we already hold, and join cost stays linear.
  const parts = [lines[0], '\n']; // header, once, unchanged
  let buf = [];
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    if (!seen.has(row)) {
      seen.add(row);
      buf.push(row);
      if (buf.length === 8192) {
        parts.push(buf.join('\n'), '\n');
        buf = [];
      }
    }
  }
  if (buf.length > 0) parts.push(buf.join('\n'), '\n');
  return parts.join('');
}

function runFiles(inputDir, outputDir) {
  const names = readdirSync(inputDir).filter((n) => n.endsWith('.in')).sort();
  if (names.length === 0) return false;
  mkdirSync(outputDir, { recursive: true });
  for (const name of names) {
    const text = readFileSync(join(inputDir, name), 'utf8');
    writeFileSync(join(outputDir, name.slice(0, -3) + '.out'), dedupeCsv(text));
  }
  return true;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
let done = false;
try {
  if (existsSync(inputDir)) done = runFiles(inputDir, outputDir);
} catch {
  done = false;
}
if (!done) {
  const chunks = [];
  process.stdin.on('data', (c) => chunks.push(c));
  process.stdin.on('end', () => {
    process.stdout.write(dedupeCsv(Buffer.concat(chunks).toString('utf8')));
  });
}
