#!/bin/sh
set -eu
ffmpeg -v error -y -i media/ble-1080.webm -an -map_metadata -1 -vf 'crop=936:1080:664:0,deblock=filter=weak:block=8:alpha=0.07:beta=0.028:gamma=0.028:delta=0.028,cas=strength=0.32:planes=1,setsar=1' -c:v libx264 -threads 7 -preset slow -profile:v high -level 4.0 -crf 18 -g 60 -maxrate 3500k -bufsize 4800k -pix_fmt yuv420p -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart media/ble-mobile.mp4
ffmpeg -v error -y -i media/ble-mobile.mp4 -frames:v 1 -vf "scale=out_color_matrix=bt601:in_color_matrix=bt709:out_range=full" -q:v 1 -pix_fmt yuvj444p media/ble-mobile.jpg
