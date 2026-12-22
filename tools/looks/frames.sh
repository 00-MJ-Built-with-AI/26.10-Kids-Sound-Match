#!/bin/sh
# Renders the style frames at twice the phone's size. sh tools/looks/frames.sh <out folder> [samples] [only]
out=$1; spp=${2:-220}; only=$3
one(){ [ -n "$only" ] && [ "$only" != "$1-$2" ] && return; node tools/looks/scene.mjs $1-scenes.js $2 "$out/$1-$2.webp" 824 1784 $spp; }
one cartoon homeAr & one cartoon homeEn & one cartoon game & one cartoon celebrate & wait
(one paper homeEn; one paper game; one paper celebrate; one clay homeEn; one clay game) & (one clay celebrate; one lantern homeAr; one lantern game; one lantern celebrate) & wait
