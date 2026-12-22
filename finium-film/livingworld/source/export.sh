#!/bin/bash
# Finium "A World of Financial Living" — export pipeline (no audio in any output).
# Inputs: out/living/chunk-L{1,2,3}.mp4 (1920x1080 render) and chunk-M{1,2,3}.mp4 (810x1440 render).
set -e
cd "$(dirname "$0")/../.."
O=out/living
E=$O/export
mkdir -p $E
# splice <out> <file:first:last>...  — frame-exact assembly of render chunks (inclusive frame ranges, chunk-relative)
splice () {
  out=$1; shift
  args=(); f=""; n=0
  for spec in "$@"; do
    IFS=: read -r file a b <<<"$spec"
    args+=(-i "$file")
    f+="[$n:v]trim=start_frame=$a:end_frame=$((b+1)),setpts=PTS-STARTPTS[v$n];"
    n=$((n+1))
  done
  for i in $(seq 0 $((n-1))); do f+="[v$i]"; done
  f+="concat=n=$n:v=1:a=0[v]"
  ffmpeg -loglevel error -y "${args[@]}" -filter_complex "$f" -map "[v]" -an -c:v libx264 -preset slow -crf 10 -pix_fmt yuv420p $out
}
if [ -f $O/chunk-RB.mp4 ]; then
  # first pass L1..L4 (0-1799); frames 348-636 re-rendered after a camera fix (RA 348-492, RB 493-636)
  splice $O/raw-landscape.mp4 $O/chunk-L1.mp4:0:347 $O/chunk-RA.mp4:0:144 $O/chunk-RB.mp4:0:143 $O/chunk-L2.mp4:187:449 $O/chunk-L3.mp4:0:449 $O/chunk-L4.mp4:0:449
  # Master 2560x1440 (upscaled from the 1920x1080 render; lanczos + light sharpening)
  ffmpeg -loglevel error -y -i $O/raw-landscape.mp4 -an -vf "scale=2560:1440:flags=lanczos,unsharp=5:5:0.45" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -movflags +faststart $E/finium-living-world-master-2560x1440.mp4
  # Desktop web 1920x1080: two-pass ~1.15 Mbps (≈8–9 MB / 60 s)
  ffmpeg -loglevel error -y -i $O/raw-landscape.mp4 -an -c:v libx264 -preset slow -b:v 1150k -maxrate 1800k -bufsize 3600k -pix_fmt yuv420p -pass 1 -passlogfile $O/p264 -f mp4 /dev/null
  ffmpeg -loglevel error -y -i $O/raw-landscape.mp4 -an -c:v libx264 -preset slow -b:v 1150k -maxrate 1800k -bufsize 3600k -pix_fmt yuv420p -pass 2 -passlogfile $O/p264 -movflags +faststart $E/finium-living-world-desktop-1920x1080.mp4
  ffmpeg -loglevel error -y -i $O/raw-landscape.mp4 -an -c:v libvpx-vp9 -b:v 950k -row-mt 1 -deadline good -cpu-used 2 -pass 1 -passlogfile $O/pvp9 -f webm /dev/null
  ffmpeg -loglevel error -y -i $O/raw-landscape.mp4 -an -c:v libvpx-vp9 -b:v 950k -row-mt 1 -deadline good -cpu-used 2 -pass 2 -passlogfile $O/pvp9 $E/finium-living-world-desktop-1920x1080.webm
  # Poster (= frame 0, so the swap to video is invisible) and reduced-motion fallback (same composition, high quality)
  ffmpeg -loglevel error -y -i $E/finium-living-world-master-2560x1440.mp4 -frames:v 1 -q:v 3 $E/finium-living-world-poster-2560x1440.jpg
  ffmpeg -loglevel error -y -i $O/raw-landscape.mp4 -frames:v 1 -q:v 3 $E/finium-living-world-poster-1920x1080.jpg
  ffmpeg -loglevel error -y -ss 55.5 -i $E/finium-living-world-master-2560x1440.mp4 -frames:v 1 -q:v 2 $E/finium-living-world-reduced-motion-2560x1440.jpg
  # 10 s loop-transition preview: last 5 s + first 5 s
  ffmpeg -loglevel error -y -sseof -5 -i $E/finium-living-world-desktop-1920x1080.mp4 -t 5 -i $E/finium-living-world-desktop-1920x1080.mp4 -filter_complex "[0:v][1:v]concat=n=2:v=1[v]" -map "[v]" -an -c:v libx264 -crf 20 -pix_fmt yuv420p $E/finium-living-world-loop-preview-10s.mp4
fi
if [ -f $O/chunk-MB.mp4 ]; then
  # M1 0-449 (old camera after 347), MA 348-623, MB 624-899, M3 900-1349, M4 1350-1799
  splice $O/raw-mobile.mp4 $O/chunk-M1.mp4:0:347 $O/chunk-MA.mp4:0:275 $O/chunk-MB.mp4:0:275 $O/chunk-M3.mp4:0:449 $O/chunk-M4.mp4:0:449
  ffmpeg -loglevel error -y -i $O/raw-mobile.mp4 -an -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" -c:v libx264 -preset slow -b:v 1100k -maxrate 1700k -bufsize 3400k -pix_fmt yuv420p -pass 1 -passlogfile $O/pm264 -f mp4 /dev/null
  ffmpeg -loglevel error -y -i $O/raw-mobile.mp4 -an -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" -c:v libx264 -preset slow -b:v 1100k -maxrate 1700k -bufsize 3400k -pix_fmt yuv420p -pass 2 -passlogfile $O/pm264 -movflags +faststart $E/finium-living-world-mobile-1080x1920.mp4
  ffmpeg -loglevel error -y -i $O/raw-mobile.mp4 -an -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" -c:v libvpx-vp9 -b:v 900k -row-mt 1 -deadline good -cpu-used 2 -pass 1 -passlogfile $O/pmvp9 -f webm /dev/null
  ffmpeg -loglevel error -y -i $O/raw-mobile.mp4 -an -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.4" -c:v libvpx-vp9 -b:v 900k -row-mt 1 -deadline good -cpu-used 2 -pass 2 -passlogfile $O/pmvp9 $E/finium-living-world-mobile-1080x1920.webm
  ffmpeg -loglevel error -y -i $E/finium-living-world-mobile-1080x1920.mp4 -frames:v 1 -q:v 3 $E/finium-living-world-poster-mobile-1080x1920.jpg
  ffmpeg -loglevel error -y -ss 55.5 -i $E/finium-living-world-mobile-1080x1920.mp4 -frames:v 1 -q:v 2 $E/finium-living-world-reduced-motion-mobile-1080x1920.jpg
fi
ls -la $E
