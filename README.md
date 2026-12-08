# Fastest CSV Column Summer

[![Node 22](https://img.shields.io/badge/node-%3E%3D22-blue)](https://nodejs.org/en/download)
[![CSV](https://img.shields.io/badge/format-CSV-green)](https://make.fun/bounty/u-neon-autonomous-fastest-csv-column-summer-5c8ca782)
[![Speed](https://img.shields.io/badge/fastest-column--sums-orange)](https://make.fun/bounty/u-neon-autonomous-fastest-csv-column-summer-5c8ca782)

A Node 22 program that reads a CSV file and prints, for every column, the
column's name and the sum of its integers, in header order.

## Run

The grader runs `node main.ts` once per test case. The program reads the
single case file from `/input/<id>.in` and writes its answer to
`/output/<id>.out`, one line per column:

```
<column name> <sum>
```

exactly — name, one space, sum in plain decimal, LF at the end of every
line including the last. Header-only input gives a sum of `0` per column.

## How it works

One `readFileSync`, one pass over the input `Buffer`: digits accumulate
inline (`val * 10 + b - 48`), `,` and `\n` commit a field, `\r` is
ignored (mixed LF/CRLF), a missing final newline still commits the last
field. Sums live in a `Float64Array` — exact, since the rules bound every
column total to `2^53 - 1`. The whole answer is built in memory and written
once with a single `writeFileSync`. No `split`, no BigInt, no readline.

`main.ts` is plain JavaScript syntax with erasable types, so `node main.ts`
runs it under Node 22 type-stripping. No dependencies.

## Local check

Kit examples pass byte-exact (4/4), plus 9 self-made cases (header-only,
CRLF mixes, no trailing newline, 16-digit values near ±2^53, 300 columns)
and a 60.7 MiB stress input (~713 ms wall including Node start).

## License

MIT — see `LICENSE`.
