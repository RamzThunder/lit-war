# 길 안내 마크 여섯 개 (Codex용)

게임에서 **다음에 어느 시대의 단말기로 가면 좋은지** 알려 주는 표시다. 단말기 위에 떠 있고, 화면 밖이면 가장자리에서 방향을 가리킨다. 지금은 코드로 그은 단순한 도형이라 손으로 그린 다른 그림들과 따로 논다. **한 장에 여섯 개를 모두 그린다.** 생성은 한 번이다.

| 저장할 파일 (`assets/map/`) | 내용 |
|---|---|
| `mark-sheet-a.png` | 가로 세 칸, 세로 두 줄. **윗줄 보존관(파랑), 아랫줄 러다이트(빨강)** |

| 칸 | 모양 | 뜻 |
|---|---|---|
| 왼쪽 | 교차한 두 자루의 검 | 밀리고 있는 시대. 빼앗아라 |
| 가운데 | 깃발 | 아직 주인이 없는 시대. 먼저 차지하라 |
| 오른쪽 | 방패 | 앞서고 있는 시대. 지켜라 |

## 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드로 그리지 않는다. **1536×1024**로 만든다.
2. **세 번까지만 뽑는다.** 처음 나온 그림이 통과하면 거기서 끝낸다. 세 번 안에 통과하지 못하면 가장 나은 것을 저장하고 무엇이 어긋났는지 보고한다.
3. 나온 그림을 다시 넣어 편집하지 않는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 처음부터 다시 뽑는다.
4. **게임에서는 높이가 60픽셀쯤으로 아주 작다.** 크게 볼 때 멋진 것보다 작게 줄였을 때 검, 깃발, 방패가 바로 읽히는 것이 먼저다.
5. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 참고 이미지

이 순서로 두 장을 넣는다.

| | 파일 | 따를 것 | 따르지 않을 것 |
|---|---|---|---|
| 첫째 | `assets/map/guide/mark-sheet.png` | **자리, 크기, 육각형의 비율, 여섯 개의 순서와 색.** 지금 게임에 있는 마크를 확대한 것이다 | 납작한 단색 면, 검의 어설픈 생김새 |
| 둘째 | `assets/map/guide/material.png` | **금속을 그리는 솜씨.** 부드러운 명암, 닳은 모서리, 손으로 그린 느낌. 마크가 떠 있을 단말기도 여기 있다 | 어두움, 물건의 모양, 켜진 불빛 |

## 프롬프트

```text
A sheet of SIX badges for a 2D game: the signs that float above a machine and tell the player what to do there. The FIRST image is the layout, a flat sketch made by a program. Keep exactly: three badges beside each other in two rows, the place and the size of each one, the proportions of the hexagon that stands on its tip, blue above and red below, and the order swords, flag, shield. Paint everything anew; do not keep its flat fills or its clumsy swords.
The SECOND image shows machines that stand in the same game. Take from it HOW METAL IS PAINTED: soft, hand-painted shading, real thickness, edges rubbed bright. Do not take its darkness: these badges are the brightest things in a dark room.

EVERY BADGE: a thick hexagonal plate of metal, seen straight from the front, perfectly upright and symmetrical, all six of exactly the same size. From the outside to the inside: one clean, even, near-black contour; a broad bevelled metal rim; a sunken field of coloured enamel, lighter at the top and deep at the bottom; on it the sign, cast in pale, polished steel, standing out in high relief.
THE SIGNS are seen at the size of a fingernail. Each is ONE bold, simple shape with thick parts, almost white, and fills three quarters of the field. A dark shadow in the deep colour of the enamel runs closely around it, so that it stands out sharply. No thin lines, no small ornaments, no engraving.
- LEFT, swords: two short, broad, straight swords crossed in the middle at a right angle, the points up, the hilts down, each with a plain, wide crossguard and a round pommel. Both of the same length, one in front of the other, with a dark gap where they cross.
- MIDDLE, flag: one straight, thick pole with a round knob on top, and one broad swallow-tailed flag that blows to the RIGHT in a single soft wave. The flag is blank.
- RIGHT, shield: one broad heater shield with a raised border and one ridge down the middle; its left half is lit, its right half lies in soft shade. The shield is blank.

THE UPPER ROW belongs to the archive's guards: official insignia, well kept. Enamel in clear royal blue, from #5fb0ff at the top to #1c5fb4 at the bottom. The rim is smooth and polished, in warm cream-coloured metal.
THE LOWER ROW belongs to the rebels: the same badges, taken and made their own. Enamel in strong vermilion red, from #ff7a5e at the top to #a82a1c at the bottom. The rim is of dark, rough steel with a few short, bright scratches and one or two dents; the outline of the hexagon stays straight and whole.
The three signs have the same shape and the same place in both rows.

STYLE: a finished, hand-painted game picture, soft shading, rich but quiet surfaces. NOT flat vector art, NOT glossy plastic, NOT a glass button, not a 3D render, not pixel art. No glow, no sparks, no light rays, no ribbons, no wings, no gems.
BACKGROUND: flat pure green #00FF00, perfectly even, also between the badges; a wide green gap around each of them; no shadow on it, no green on the badges.
No text, no letters, no numbers, no logo, no watermark.
```

## 검사

프로젝트 폴더에서 돌린다. 마지막 줄이 `PASS`여야 한다.

```sh
python3 scripts/map/marks.py assets/map/mark-sheet-a.png
```

`output/work/map-look/check-mark-sheet-a.png`가 함께 나온다. 맨 위는 크게 본 것, 가운데가 **게임에서의 크기**, 맨 아래가 지금 마크다. 눈으로 본다.

- [ ] 가운데 줄만 보고도 검, 깃발, 방패가 바로 구별된다. 지금 마크(맨 아래 줄)보다 흐리거나 복잡해 보이지 않는다.
- [ ] 여섯 개의 크기와 모양이 같고 기울지 않았다.
- [ ] 윗줄과 아랫줄의 검, 깃발, 방패가 서로 같은 모양이다.
- [ ] 두 검이 모두 온전하고, 날이 위를 향한다.
- [ ] 글자, 로고, 가짜 글자가 없다. 배경은 단색 초록이다.

## 보고

검사 도구의 마지막 결과와 `check-mark-sheet-a.png`를 보여 주고, 몇 번 만에 나왔는지와 마음에 걸리는 점을 알려 준다.
