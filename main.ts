import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

// Fastest CSV Column Summer — main.ts (Node 22, erasable type syntax only).
// Reads the single case file in /input, writes one "<name> <sum>\n" line per
// column (header order) to /output/<id>.out. One read, one pass over the
// Buffer, one write. Digits accumulate inline (v = v * 10 + b - 48); ','
// and '\n' commit the current field; '\r' is skipped so mixed LF/CRLF
// works; a missing trailing newline still commits the last field. Column
// sums stay exact JS numbers: the spec bounds every running total to
// |sum| <= 2^53 - 1, so no BigInt is needed.

// In the grader's container the case mounts are /input and /output; outside
// it (grade-local's process driver) MAKEFUN_INPUT_DIR and
// MAKEFUN_OUTPUT_DIR stand in for them — the same fallback pattern the
// house entries use. Reading the variables keeps this entry gradable by
// both drivers instead of only inside a container.
const inputDir: string = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const inputFiles: string[] = readdirSync(inputDir);
const inputName: string = inputFiles[0];
const caseId: string = inputName.endsWith(".in")
  ? inputName.slice(0, -3)
  : inputName;
const data: Buffer = readFileSync(inputDir + "/" + inputName);
const total: number = data.length;

// Header runs to the first LF; a CR just before it belongs to CRLF.
const firstLf: number = data.indexOf(10);
let headerEnd: number = firstLf < 0 ? total : firstLf;
if (headerEnd > 0 && data[headerEnd - 1] === 13) headerEnd -= 1;
const columns: string[] = data.toString("ascii", 0, headerEnd).split(",");
const width: number = columns.length;
const sums = new Float64Array(width);

let column = 0;
let value = 0;
let negative = false;
let pos: number = firstLf < 0 ? total : firstLf + 1;
for (; pos < total; pos++) {
  const byte: number = data[pos];
  if (byte >= 48 && byte <= 57) {
    // Consume the whole digit run at once: one range check per digit
    // instead of the outer loop's full branch chain per digit.
    let v: number = byte - 48;
    while (++pos < total) {
      const d: number = data[pos];
      if (d < 48 || d > 57) break;
      v = v * 10 + (d - 48);
    }
    value = v;
    if (pos >= total) break;
    const delim: number = data[pos];
    if (delim === 44 || delim === 10) {
      // Adding 0 (or -0) changes nothing, so skip the store.
      if (v !== 0) sums[column] += negative ? -v : v;
      value = 0;
      negative = false;
      column = delim === 44 ? column + 1 : 0;
    }
    // delim === 13 (CR): ignored; value/negative survive to the '\n'
    // commit, and the for-loop's pos++ steps over the CR byte itself.
  } else if (byte === 45) {
    negative = true;
  } else if (byte === 44 || byte === 10) {
    // Empty field (or a lone "-"): contributes 0, nothing to add.
    if (value !== 0) sums[column] += negative ? -value : value;
    value = 0;
    negative = false;
    column = byte === 44 ? column + 1 : 0;
  }
  // Every other byte (CR = 13) is skipped.
}
// The last field has no delimiter when the file lacks a trailing newline.
if (total > 0 && data[total - 1] !== 10 && value !== 0) {
  sums[column] += negative ? -value : value;
}

const lines: string[] = new Array<string>(width);
for (let k = 0; k < width; k++) {
  lines[k] = columns[k] + " " + sums[k] + "\n";
}
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputDir + "/" + caseId + ".out", lines.join(""));
