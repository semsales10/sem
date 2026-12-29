#!/bin/bash
# Renders every deliverable of "The Next Evolution of Finance". Usage: bash tools/evolution_render.sh [job ...]
cd "$(dirname "$0")/.."; O=out/evolution; mkdir -p $O
B="--browser-executable=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell --concurrency=4 --log=error --jpeg-quality=92"
r(){ echo "[$(date +%T)] $1"; npx remotion render src/index.ts $2 $O/$1 $B --crf=16 --props="$3" ${4:-} || echo "FAILED $1"; }
for j in "${@:-v h vc hc c30 c15}"; do case $j in
  v)   r Finium_NextEvolution_Vertical_Captioned_60s.mp4 FiniumNextEvolutionOfFinance '{"captions":true,"audio":"audio/evolution/mix.wav"}';;
  h)   r Finium_NextEvolution_Horizontal_Captioned_60s.mp4 FiniumNextEvolutionOfFinanceLandscape '{"captions":true,"audio":"audio/evolution/mix.wav"}';;
  vc)  r Finium_NextEvolution_Vertical_Clean_60s.mp4 FiniumNextEvolutionOfFinance '{"captions":false,"audio":"audio/evolution/mix.wav"}';;
  hc)  r Finium_NextEvolution_Horizontal_Clean_60s.mp4 FiniumNextEvolutionOfFinanceLandscape '{"captions":false,"audio":"audio/evolution/mix.wav"}';;
  c30) r Finium_NextEvolution_Vertical_30s.mp4 FiniumNextEvolutionCut30 '{"captions":true,"audio":"audio/evolution/cut30.wav","ranges":[[0,180],[720,870],[870,1050],[1410,1560],[1560,1680],[1680,1800]]}';;
  c15) r Finium_NextEvolution_Vertical_15s_Teaser.mp4 FiniumNextEvolutionCut15 '{"captions":true,"audio":"audio/evolution/cut15.wav","ranges":[[870,1050],[1410,1560],[1680,1800]]}';;
  uhd) r Finium_NextEvolution_Horizontal_Clean_4K.mp4 FiniumNextEvolutionOfFinanceUHD '{"captions":false,"audio":"audio/evolution/mix.wav"}';;
esac; done; echo "[$(date +%T)] ALL DONE"
