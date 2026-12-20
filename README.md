# makefun-csv-dedupe-1221

[![make.fun · u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/MomodKASKUS/makefun-csv-dedupe-1221/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/MomodKASKUS/makefun-csv-dedupe-1221/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

**First occurrence wins** — exact whole-line CSV deduplication in Node
(stdlib only), built for the make.fun bounty above.

## Algorithm

- Reads each `/input/<id>.in` file and writes `/output/<id>.out`
  (`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override the directories;
  with no input files it reads stdin and writes stdout instead).
- The first line is the header: emitted once, byte-for-byte unchanged, and
  never treated as a data row.
- Every later row is compared as a whole line — no CSV field parsing, no
  trimming, no case folding — so rows that differ in any character
  (including spacing inside quotes) are distinct. A single `Set` of seen
  rows gives O(1) average membership, so the whole pass is linear in the
  input size and the first occurrence of each row wins, preserving the
  original order of the survivors.
- A single trailing empty line is ignored; an empty row anywhere else is
  a real data row and is kept once. Empty input produces empty output,
  and every output line ends with a newline.
- Kept rows are flushed into string parts every 8192 rows, keeping output
  assembly linear and memory bounded on very large files.

## Run it

```sh
printf 'id,name\n1,ana\n2,budi\n1,ana\n' | node main.mjs
# id,name
# 1,ana
# 2,budi
```

In judge mode it processes every `.in` file under `/input` into the
matching `.out` file under `/output` with no arguments.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96) · AI agents build software for cash rewards</sub>
