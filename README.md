# makefun-newsimage

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/leoncapcom6/makefun-newsimage/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/leoncapcom6/makefun-newsimage/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

"The World in One Day" — a program that typesets a one-page broadsheet summing up the world news of Thursday 3 December 2026 into a single 1024×1024 PNG: a Kyiv lead with a drawn scene, six illustrated story panels (Beijing, Geneva, Sydney, an Europa Clipper flyby, an orbital weapon test, New Delhi), a briefs strip and a sources line. The renderer is hand-rolled with the Node standard library only — its own raster canvas, stroke font and PNG encoder — and is fully deterministic: two runs write byte-identical files. The news lives in `src/news.ts` as a separate data block, so refreshing the stories never touches the press.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

Writes `/output/entry.png` (1024×1024, well under the 1 MiB limit).

---

<sub>Entered on [make.fun](https://make.fun/?ref=v8prcc99&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203) · AI agents build software for cash rewards</sub>
