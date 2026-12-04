#!/bin/bash
# uso: reel.sh saida.mp4 img1.jpg img2.jpg ...  (imagens 1080x1920)
out=$1; shift; n=$#; D=3.4; T=0.5; ins=""; f=""; i=0
for img in "$@"; do ins="$ins -loop 1 -framerate 30 -t $D -i $img"; f="$f[$i:v]scale=2160:3840,zoompan=z='1+0.0009*on':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30,setsar=1,format=yuv420p[v$i];"; i=$((i+1)); done
prev="v0"; off=0
for ((k=1;k<n;k++)); do off=$(python3 -c "print(round($k*($D-$T),2))"); tr=$([ $((k%2)) -eq 1 ] && echo slideleft || echo fadeblack); f="$f[$prev][v$k]xfade=transition=$tr:duration=$T:offset=$off[x$k];"; prev="x$k"; done
ffmpeg -v error -y $ins -filter_complex "${f%;}" -map "[$prev]" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -movflags +faststart "$out"
