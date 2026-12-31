#!/bin/bash
# Renders A Month with Finium deliverables into out/month/
set -e; cd "$(dirname "$0")/.."; O=renders; mkdir -p $O
BE=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
r(){ echo "[$(date +%T)] $2"; npx remotion render src/index.ts $1 $O/$2 --browser-executable=$BE --codec=h264 --crf=16 --audio-bitrate=320k --log=error; }
for j in "$@"; do case $j in
  v) r FiniumAMonthOfFinancialLiving Finium_AMonth_Vertical_30s.mp4 ;;
  h) r FiniumAMonthOfFinancialLivingLandscape Finium_AMonth_Horizontal_30s.mp4 ;;
  c15) r FiniumAMonthOfFinancialLiving15 Finium_AMonth_Vertical_15s.mp4 ;;
esac; done; echo "[$(date +%T)] ALL DONE"
