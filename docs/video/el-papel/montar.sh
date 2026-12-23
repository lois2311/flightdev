#!/bin/sh
# Une las cuatro partes del corto y saca las versiones web, sin sonido. Correr desde esta carpeta.
# Uso: sh montar.sh A.mp4 B.mp4 C.mp4 D.mp4 carpeta-salida/nombre [vertical]
# Cada parte termina quieta y la siguiente empieza con el papel en el mismo punto: se funden ahi, y por eso no se nota.
# CORTE: segundo en que A ya esta quieta. FINC: hasta donde se usa C. INID: desde donde se usa D.
set -e
A=$1; B=$2; C=$3; D=$4; O=$5; CORTE=${CORTE:-5.35}; FINC=${FINC:-4.4}; INID=${INID:-0.9}; mkdir -p "$(dirname "$O")"
N="fps=24,settb=1/24,setpts=PTS-STARTPTS"; MA=$N; MB=$N; MD=$N
if [ -z "$6" ]; then # en horizontal se corre el encuadre para que el papel no pase por debajo del titular
  X=$(ffprobe -v error -select_streams v -show_entries stream=width -of csv=p=0 "$A" | tr -d ',\r'); G=$((X * 13 / 64)); Y=$((X * 9 / 16))
  ANCHO=$X python encuadre.py "$A" encuadre-A.txt encuadre-B.txt encuadre-D.txt
  P="$N,pad=iw+$G:ih:$G:0,fillborders=left=$G:mode=mirror"
  MA="$P,sendcmd=f=encuadre-A.txt,crop@a=$X:$Y:$G:0"; MB="$P,sendcmd=f=encuadre-B.txt,crop@b=$X:$Y:$G:0"; MD="$P,sendcmd=f=encuadre-D.txt,crop@d=$X:$Y:$G:0"
fi
# Sin estas marcas el navegador adivina la matriz de color y todo sale verdoso.
P9="setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv"; COL="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
W="scale=1920:-2:flags=lanczos,$P9"; [ -n "$6" ] && W="scale=1080:-2:flags=lanczos,$P9"
s() { awk "BEGIN{printf \"%.4f\", $1}"; }
BD=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$B" | tr -d ',\r')
O2=$(s "$CORTE+0.4+$BD-0.25"); O3=$(s "$O2+$FINC-0.3")
F="[0:v]$MA,trim=0:$(s "$CORTE+0.4")[a];[1:v]$MB,tpad=start_duration=0.4:start_mode=clone[b]
;[2:v]$N,trim=0:$FINC[c];[3:v]$MD,trim=$INID,setpts=PTS-STARTPTS,tpad=stop_duration=1.2:stop_mode=clone[d]
;[a][b]xfade=duration=0.4:offset=$CORTE[ab];[ab][c]xfade=duration=0.25:offset=$O2[abc];[abc][d]xfade=duration=0.3:offset=$O3,format=yuv420p,$P9[v]"
# Primero el master en alta calidad y de ahi las versiones web, una por una: a este tamaño, todo a la vez no cabe en memoria.
ffmpeg -v error -y -filter_complex_threads 2 -i "$A" -i "$B" -i "$C" -i "$D" -filter_complex "$F" -map "[v]" -an -c:v libx264 -crf 13 -preset fast -threads 6 $COL -movflags +faststart "$O-maestro.mp4"
rm -f encuadre-?.txt
ffmpeg -v error -y -i "$O-maestro.mp4" -an -vf "$W" -c:v libx264 -crf ${CRF:-30} -preset slow -threads 6 $COL -force_key_frames 2.2,9.5,21.4 -movflags +faststart "$O.mp4"
ffmpeg -v error -y -i "$O-maestro.mp4" -an -vf "$W" -c:v libsvtav1 -crf ${CRFAV1:-34} -preset 5 -svtav1-params lp=4 $COL "$O.av1.mp4" 2>/dev/null
echo "uniones en $CORTE, $O2 y $O3 s"
for f in "$O-maestro.mp4" "$O.mp4" "$O.av1.mp4"; do echo "$(basename "$f") $(($(wc -c < "$f") / 1024)) KB $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f") s"; done
