#!/bin/sh
# light.sh <site folder> <rays per texel> <rays per point>: works the light out again after a change in the still café (server on port 8123 at the parent folder, see dump.cjs)
set -e;H=$(cd "$(dirname "$0")" && pwd);W=${WORK:-/tmp/cn/bk};mkdir -p $W
node $H/dump.cjs http://localhost:8123/$(basename $1)/index.html $W
[ $W/light -nt $H/light.cpp ] || g++ -O3 -march=native -pthread -std=c++17 $H/light.cpp -o $W/light
$W/light $W ${2:-24} ${3:-24}
python3 - $W $1 <<'P'
import sys,json;from PIL import Image
w,s=sys.argv[1:];h=open(w+'/scene.txt').readline().split();Image.open(w+'/light.ppm').save(s+'/tex/cafe/light.webp',quality=92,method=4);Image.open(w+'/points.ppm').save(s+'/tex/cafe/light-points.png');json.dump(dict(points=int(h[2]),charts=int(h[3]),max=float(h[1])),open(s+'/tex/cafe/light.json','w'))
P
ls -la $1/tex/cafe/light*
