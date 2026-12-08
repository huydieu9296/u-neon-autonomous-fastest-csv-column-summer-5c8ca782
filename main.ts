import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

// Fastest CSV Column Summer — main.ts (Node 22, type-stripped, no deps).
// Reads the single case file in /input, writes "<name> <sum>\n" per column
// (header order) to /output/<id>.out in one write. Single pass over the
// input Buffer: digits accumulate inline, ',' / '\n' commit a field,
// '\r' is ignored (mixed LF/CRLF), a missing final newline still commits
// the last field. Sums are exact JS numbers (spec bounds total |sum| <= 2^53-1).

const files: string[] = readdirSync("/input");
const inName: string = files[0];
const id: string = inName.endsWith(".in") ? inName.slice(0, -3) : inName;
const buf: Buffer = readFileSync("/input/" + inName);
const len: number = buf.length;

// Header: up to the first LF (strip a trailing CR for CRLF headers).
const nl: number = buf.indexOf(10);
let hEnd: number = nl < 0 ? len : nl;
if (hEnd > 0 && buf[hEnd - 1] === 13) hEnd--;
const names: string[] = buf.toString("ascii", 0, hEnd).split(",");
const n: number = names.length;
const sums = new Float64Array(n);

let col = 0;
let val = 0;
let neg = false;
let i: number = nl < 0 ? len : nl + 1;
for (; i < len; i++) {
  const b: number = buf[i];
  if (b >= 48 && b <= 57) {
    val = val * 10 + (b - 48);
  } else if (b === 45) {
    neg = true;
  } else if (b === 44 || b === 10) {
    sums[col] += neg ? -val : val;
    val = 0;
    neg = false;
    col = b === 44 ? col + 1 : 0;
  }
  // Any other byte (CR = 13) is ignored.
}
// Commit the last field when the file has no trailing newline; when it
// does end with a newline this adds 0 to column 0, which changes nothing.
sums[col] += neg ? -val : val;

const out: string[] = new Array<string>(n);
for (let k = 0; k < n; k++) out[k] = names[k] + " " + sums[k] + "\n";
mkdirSync("/output", { recursive: true });
writeFileSync("/output/" + id + ".out", out.join(""));
