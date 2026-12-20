// CSV dedupe entrypoint (Node 22, standard library only).
// Reads /input/<id>.in (or stdin), writes /output/<id>.out (or stdout):
// header once unchanged, exact duplicate data rows removed keeping the first
// occurrence in original order, one trailing empty line ignored, every
// output line newline-terminated.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function dedupe(text: string): string {
  if (text === "") return "";
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop(); // single trailing empty line
  if (lines.length === 0) return "";
  const [header, ...rows] = lines;
  const seen = new Set<string>();
  const kept: string[] = [header];
  for (const row of rows) {
    if (!seen.has(row)) {
      seen.add(row);
      kept.push(row);
    }
  }
  return kept.join("\n") + "\n";
}

// Self-check before anything is written: newline termination and no repeats.
function validate(out: string, input: string): void {
  if (input !== "" && !out.endsWith("\n")) throw new Error("output must end with newline");
  const rows = out === "" ? [] : out.slice(0, -1).split("\n");
  const data = rows.slice(1);
  if (new Set(data).size !== data.length) throw new Error("duplicates remain");
}

const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const files = existsSync(inDir) ? readdirSync(inDir).filter((f) => f.endsWith(".in")) : [];
if (files.length > 0) {
  mkdirSync(outDir, { recursive: true });
  for (const f of files) {
    const input = readFileSync(join(inDir, f), "utf8");
    const out = dedupe(input);
    validate(out, input);
    writeFileSync(join(outDir, f.replace(/\.in$/, ".out")), out);
  }
} else {
  const input = readFileSync(0, "utf8");
  const out = dedupe(input);
  validate(out, input);
  process.stdout.write(out);
}
