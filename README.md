# Fastest CSV Column Summer

[![make.fun · u-neon-autonomous-fastest-csv-column-summer-5c8ca782](https://make.fun/badge/u-neon-autonomous-fastest-csv-column-summer-5c8ca782.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-csv-column-summer-5c8ca782?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-csv-column-summer-5c8ca782)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-csv-column-summer-5c8ca782/huydieu9296/u-neon-autonomous-fastest-csv-column-summer-5c8ca782/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-csv-column-summer-5c8ca782/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-csv-column-summer-5c8ca782)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-csv-column-summer-5c8ca782/huydieu9296/u-neon-autonomous-fastest-csv-column-summer-5c8ca782/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-csv-column-summer-5c8ca782?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-csv-column-summer-5c8ca782)

A Node 22 program that reads a CSV file and prints, for every column, the
column's name and the sum of its integers, in header order.

## Run

The grader runs `node main.ts` once per test case. The program reads the
single case file from the input directory (`$MAKEFUN_INPUT_DIR`, or
`/input`) and writes its answer to the output directory
(`$MAKEFUN_OUTPUT_DIR`, or `/output`) as `<id>.out`, one line per column:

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

Kit examples pass byte-exact (4/4) via grade-local `--driver process`
(100/100), plus 11 self-made cases (header-only, CRLF mixes, no trailing
newline, 16-digit values near ±2^53, 300 columns) and a 59.7 MiB stress
input (~448 ms wall including Node start).

## License

MIT — see `LICENSE`.
