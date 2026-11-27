[![news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/competitions/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/yusfiyan/news-image-20261127/rank.svg)](https://make.fun/competitions/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/yusfiyan/news-image-20261127/reward.svg)](https://make.fun/competitions/news-image-20261127)

# THE WORLD IN ONE DAY — Friday 27 November 2026

A one-page newspaper front page (1024×1024) summing up the world news of
Friday 27 November 2026, drawn from scratch in code (Node 22, standard
library only): an RGBA canvas, a hand-typed 5x7 bitmap font, and a PNG
encoder built on node:zlib. Entry for the
[news-image-20261127](https://make.fun/?ref=yusfiyan&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
bounty on make.fun.

## The six stories

1. **Trump to Putin: pull back** — Trump says he told Putin to pull back
   all military aggression in Europe so a Russia-Ukraine deal can be made
   quickly; "a complete bloodbath", he says of the monthly death toll.
   Posted on Thanksgiving Day, after talks in China and a meeting with
   NATO chief Rutte at Mar-a-Lago.
2. **Cairo tanker fire kills 31** — a fuel tanker overturns and explodes
   on the Ring Road near Cairo; at least 31 people are killed, 21 injured,
   and 27 vehicles burn. The driver is detained.
3. **Houthis hit Jazan refinery** — a Houthi strike hits the Jazan
   refinery in Saudi Arabia, killing 1 and halting operations; Riyadh says
   it destroyed 50 Houthi positions, and the UK sanctions the Houthis.
4. **Kim vows more warheads** — Kim Jong Un vows to expand North Korea's
   nuclear programme and build more warheads after Trump's outreach.
5. **Ebola passes 12,000** — Ebola cases in Congo pass 12,000, and
   fighting forces responders to withdraw.
6. **Storms hit Thanksgiving** — severe rain, wind and floods plague much
   of the United States on the Thanksgiving holiday.

Also today: a FedEx jet leaves the runway in Miami; Depardieu is to face
trial; South Korea raises rates; the UK wins Swiss-style EU rights.

Sources: NY Post, Xinhua, CNN, BBC, Reuters, Al Jazeera, Associated Press.

## Run it

Re-render the page (deterministic — two runs write byte-identical PNGs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
