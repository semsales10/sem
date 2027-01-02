#!/bin/sh
# Social cuts from the vertical masters (frame numbers at 30 fps). Usage: sh tools/episode01/cuts.sh <captioned|clean>
set -e
V=${1:-captioned}; IN=out/episode01/Ep01_YourSecondJob_Vertical_$(echo $V | sed 's/^./\U&/')_1080x1920.mp4; O=out/episode01/cuts; mkdir -p $O
clip() { # name from_frame to_frame
  S=$(python3 -c "print($2/30)"); D=$(python3 -c "print(($3-$2)/30)"); E=$(python3 -c "print(($3-$2)/30-0.25)")
  ffmpeg -y -loglevel error -ss $S -i $IN -t $D -af "afade=t=in:d=0.08,afade=t=out:st=$E:d=0.25" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k $O/$1_$V.mp4
}
clip Ep01_SecondShift_10s 180 480
clip Ep01_ZeroDollars 995 1258
clip Ep01_PerformanceReview 1258 1530
# 15 s comedic edit: arrival + "second shift" + clipboard · "$0.00 / unpaid / benefits / your own money" · end card
clip _p1 180 396; clip _p2 1072 1222; clip _p3 1712 1800
printf "file '_p1_$V.mp4'\nfile '_p2_$V.mp4'\nfile '_p3_$V.mp4'\n" > $O/_list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $O/_list.txt -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k $O/Ep01_ComedicEdit_15s_$V.mp4
python3 -c "import os;[os.remove(os.path.join('$O',f)) for f in os.listdir('$O') if f.startswith('_')]"
