#!/bin/sh
# 공통 오프닝 v4로 gugeo.party 점령전 카드에 쓸 티저와 전체 보기용 압축본을 만든다.
# 사용법: sh scripts/openings/make-teaser.sh [출력 폴더]
#   기본 출력: output/openings/common-v4/teaser/  (생긴 파일을 gugeo 레포 dist/video/ 에 복사)
#   - war-teaser.mp4   카드에서 소리 없이 반복 재생하는 약 40초 하이라이트 (H.264, 720p)
#   - war-full.mp4     '전체 보기' 창에서 재생하는 144초 전체, 소리 있음 (Cloudflare Pages 파일 한도 25MB 아래)
#   진영 오프닝(war-guardian.mp4, war-luddite.mp4)은 public/openings/*.mp4 를 그대로 복사한다.
#   엔딩(war-end-*.mp4)은 교실 TV가 재생하는 output/endings/*.mp4 를 그대로 복사한다.
#   - *.webp           영상이 뜨기 전 보이는 포스터 (공통편은 마지막 제목 화면)
# 필요: ffmpeg (brew install ffmpeg), python3 + Pillow (포스터 WebP)
set -eu
cd "$(dirname "$0")/../.."
SRC=output/openings/common-v4/common-v4-sound.mp4
OUT=${1:-output/openings/common-v4/teaser}
mkdir -p "$OUT"

# 잘라 쓸 구간(초): 시작 끝 — 콘티는 docs/영상-3편-콘티와-대사.md 참고
#  1 HUMAN 축하 / 2 2024 채팅창 / 3 AGI가 하나로(HUMAN) / 4 노동에서 해방
#  5 광고 전원 끄기 / 6 보존관 복구·러다이트 원본 보관과 변조 / 7 제목
SEGS="2 5
11.75 15.75
43 49
53 57.5
63.5 70
116.7 127.2
135.7 142.9"
XF=0.3   # 구간 사이 겹쳐 사라지는 시간(초)

filter="" ; i=0
echo "$SEGS" | while read -r a b; do echo "$a $b"; done > "$OUT/.segs"
n=$(wc -l < "$OUT/.segs" | tr -d ' ')
while read -r a b; do
  filter="$filter[0:v]trim=$a:$b,setpts=PTS-STARTPTS,fps=30,scale=1280:720:flags=area,format=yuv420p[s$i];"
  i=$((i+1))
done < "$OUT/.segs"
# xfade 연결: 앞 구간들의 누적 길이에서 XF만큼 겹침
prev="s0"; acc=$(awk 'NR==1{print $2-$1}' "$OUT/.segs")
k=1
while [ $k -lt "$n" ]; do
  len=$(awk -v r=$((k+1)) 'NR==r{print $2-$1}' "$OUT/.segs")
  off=$(awk -v a="$acc" -v x="$XF" 'BEGIN{printf "%.3f", a-x}')
  filter="$filter[$prev][s$k]xfade=transition=fade:duration=$XF:offset=$off[x$k];"
  prev="x$k"; acc=$(awk -v a="$acc" -v l="$len" -v x="$XF" 'BEGIN{printf "%.3f", a+l-x}')
  k=$((k+1))
done
rm -f "$OUT/.segs"
filter=${filter%;}

ffmpeg -v error -y -i "$SRC" -filter_complex "$filter" -map "[$prev]" -an \
  -c:v libx264 -preset slow -tune animation -crf 28 -profile:v high -pix_fmt yuv420p -movflags +faststart \
  "$OUT/war-teaser.mp4"

ffmpeg -v error -y -i "$SRC" -c:a aac -b:a 128k -vf scale=1280:720:flags=area \
  -c:v libx264 -preset slow -tune animation -crf 28 -profile:v high -pix_fmt yuv420p -movflags +faststart \
  "$OUT/war-full.mp4"

poster() { # 영상 시각(초) 이름
  ffmpeg -v error -y -ss "$2" -i "$1" -frames:v 1 -vf scale=1280:720:flags=area "$OUT/.poster.png"
  python3 -c "import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=85,method=6)" "$OUT/.poster.png" "$OUT/$3.webp"
  rm -f "$OUT/.poster.png"
}
poster "$SRC" 142 war-teaser
poster public/openings/guardian.mp4 33 war-guardian
poster public/openings/luddite.mp4 11 war-luddite

cp public/openings/guardian.mp4 "$OUT/war-guardian.mp4"
cp public/openings/luddite.mp4 "$OUT/war-luddite.mp4"
for e in guardian luddite draw; do
  cp "output/endings/$e.mp4" "$OUT/war-end-$e.mp4"
  poster "output/endings/$e.mp4" 2.5 "war-end-$e"   # 첫 장면의 승리 카드
done
ls -l "$OUT"
