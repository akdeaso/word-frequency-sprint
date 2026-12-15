# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/akdeaso/word-frequency-sprint/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/akdeaso/word-frequency-sprint/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Entry for the make.fun bounty
[Fastest Top-10 Word Frequency Sprint in Node](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636).

`main.ts` is the one-line import the brief allows; the engine is `main.mjs`.
Single-pass byte scan over the input buffer. Words up to 12 letters pack
exactly into a two-part base-32 identity key (first 6 letters + rest, so hash
collisions can never merge distinct words) counted in a growable
open-addressing table; words of at most 3 letters use direct counters. A word
over 12 letters switches to native latin1 split with a null-prototype counter
(exact whole-word keys). Top-10 selection is candidate-only: the threshold
count first, then only greater counts and the lexicographically smallest ties
(left-aligned packed codes sort numerically in lexicographic order).

Run: `node main.ts` with `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` set
(defaults `/input` and `/output`).
