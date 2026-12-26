# 하단 권한 칸 다섯 개 (Codex용)

**세 번까지만 뽑는다.** 처음 나온 그림이 통과하면 거기서 끝낸다.

게임 화면 맨 아래에서 `1`, `2`, `3` 키로 쓰는 권한 칸의 그림이다. 지금은 코드로 그은 납작한 도형이라 손으로 그린 방, 단말기, 추천 마크 사이에서 혼자 튄다. **한 장에 다섯 개를 모두 그린다.** 생성은 한 번이다.

| 저장할 파일 (`assets/map/`) | 내용 |
|---|---|
| `action-sheet-a.png` | 가로 세 칸, 세로 두 줄. **윗줄 보존관(파랑) 세 개, 아랫줄 러다이트(빨강) 두 개.** 오른쪽 아래는 비운다 |

| 자리 | 모양 | 게임에서 하는 일 |
|---|---|---|
| 윗줄 왼쪽 | 줄무늬 바리케이드 | 통로 봉쇄. 상대 방의 통로를 막는다 |
| 윗줄 가운데 | 번개 | 실시간 공격. 상대 방에 들어가 감전시킨다 |
| 윗줄 오른쪽 | 바닥에 놓는 둥근 장치 | 함정. 침입자가 밟으면 감전된다 |
| 아랫줄 왼쪽 | 화면이 깨진 단말기 | 장비 파괴. 상대 방의 기계를 부순다 |
| 아랫줄 가운데 | 번개 | 실시간 공격 |

## 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드로 그리지 않는다. **1536×1024**로 만든다.
2. 세 번 안에 통과하지 못하면 가장 나은 것을 저장하고 무엇이 어긋났는지 보고한다.
3. 나온 그림을 다시 넣어 편집하지 않는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 처음부터 다시 뽑는다.
4. **게임에서는 높이가 56픽셀로 아주 작다.** 크게 볼 때 멋진 것보다 작게 줄였을 때 무엇인지 바로 읽히는 것이 먼저다.
5. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 참고 이미지

이 순서로 세 장을 넣는다.

| | 파일 | 따를 것 | 따르지 않을 것 |
|---|---|---|---|
| 첫째 | `assets/map/guide/action-sheet.png` | **자리, 크기, 네모의 모양, 순서, 색의 깊이.** 비어 있는 오른쪽 아래도 그대로 | 납작한 단색 면 |
| 둘째 | `assets/map/mark-sheet-a.png` | **그리는 솜씨.** 이미 게임에 들어간 추천 마크다. 에나멜 바탕에서 도드라진 옅은 강철, 부드러운 명암, 짙은 그림자 | 육각형, 검·깃발·방패, 밝은 바탕색, 크림색 테두리 |
| 셋째 | `assets/map/guide/action-objects.png` | **실제 물건의 생김새.** 게임 방에 놓이는 바리케이드, 함정, 부서진 단말기다 | 노랑·검정 칠, 자잘한 부품, 켜진 불빛, 배경 |

## 프롬프트

```text
A sheet of FIVE square skill tiles for a 2D game: the slots at the bottom of the screen that the player fires with the keys 1, 2 and 3. The FIRST image is the layout, a flat sketch made by a program. Keep exactly: three tiles in the upper row, two in the lower row, the lower right place EMPTY, the place and the size of each tile, the square with four cut corners, blue above and red below, which sign stands in which tile. Paint everything anew; do not keep its flat fills.
The SECOND image shows badges that are already in this game. The new tiles come from the same workshop: take from it HOW IT IS PAINTED, the enamel, the pale steel sign standing out in high relief, the soft hand-painted shading, the dark shadow close around the sign. Do not take its hexagon, its swords, flag and shield, its cream-coloured rim or its bright colours.
The THIRD image shows the real things these signs stand for: a barricade, a floor trap and a smashed console. Take their character, simplified to a few big parts. Do not take their yellow paint, their small fittings, their lights or their background.

EVERY TILE: a thick square plate with four cut corners, seen straight from the front, perfectly upright, all five of exactly the same size. From the outside to the inside: one clean, even, near-black contour; a narrow bevelled rim of DARK gunmetal, like the machines in the third image, with a thin worn highlight on its upper edges; a sunken field of deep coloured enamel, somewhat lighter at the top and very deep at the bottom; on it the sign, cast in pale, polished steel, in high relief.
THE SIGNS are seen at the size of a fingernail. Each is ONE bold, simple shape with thick parts, almost white, large, filling the field nearly from edge to edge. A dark shadow in the deep colour of the enamel runs closely around it. No thin lines, no small ornaments, no engraving, no rivets.
- BARRICADE (upper left): one broad horizontal board with thick slanting stripes, on two sturdy legs with wide feet. The stripes alternate between raised pale steel and deep, dark grooves.
- BOLT (upper middle, and again lower middle): one thick, sharp lightning bolt with a single bend, its point down. Its left facet is lit, its right facet lies in soft shade. The same shape in both tiles.
- TRAP (upper right): one heavy round metal plate lying on the floor, seen from above at a slant, so that it is a wide oval with a visible thick side. On it, from the outside to the inside: a broad pale rim, a dark sunken channel, one thick ring of pale sky blue, a small pale button in the middle. The ring is painted light blue; it does not glow.
- SMASHED CONSOLE (lower left): one wide screen in a thick pale frame on a short stand. In the middle of its pale grey glass gapes one big, dark, jagged star-shaped hole. No other cracks.

THE UPPER ROW belongs to the archive's guards: well kept. Enamel in deep royal blue, from #3f86cc at the top to #123a70 at the bottom. The rim is smooth and cool grey.
THE LOWER ROW belongs to the rebels: the same tiles, taken and made their own. Enamel in deep brick red, from #c94f39 at the top to #5a130d at the bottom. The rim is rougher and warmer grey, with a few short scratches; the outline of the square stays straight and whole.

STYLE: a finished, hand-painted game picture, soft shading, rich but quiet surfaces; calm enough to sit at the edge of a dark room without shouting. NOT flat vector art, NOT a phone app icon, NOT glossy plastic, NOT a glass button, not a 3D render, not pixel art. No glow, no sparks, no light rays, no ribbons, no gems.
BACKGROUND: flat pure green #00FF00, perfectly even, also between the tiles and in the empty lower right place; no shadow on it, no green on the tiles.
No text, no letters, no numbers, no key caps, no logo, no watermark.
```

## 검사

프로젝트 폴더에서 돌린다. 마지막 줄이 `PASS`여야 한다.

```sh
python3 scripts/map/actions.py assets/map/action-sheet-a.png
```

`output/work/map-look/check-action-sheet-a.png`가 함께 나온다. 위에서부터 크게 본 것, **게임에서의 크기**, 다 써서 흐려진 모습, 밑그림이다. 눈으로 본다.

- [ ] 둘째 줄만 보고도 바리케이드, 번개, 바닥 장치, 깨진 화면이 바로 구별된다. 밑그림(맨 아래 줄)보다 흐리거나 복잡해 보이지 않는다.
- [ ] 다섯 개의 크기와 모양이 같고 기울지 않았다. 오른쪽 아래는 비어 있다.
- [ ] 두 번개가 서로 같은 모양이다.
- [ ] 추천 마크(`assets/map/mark-sheet-a.png`)와 나란히 놓으면 같은 사람이 그린 것처럼 보인다.
- [ ] 글자, 숫자, 로고가 없다. 배경은 단색 초록이다.

## 보고

검사 도구의 마지막 결과와 `check-action-sheet-a.png`를 보여 주고, 몇 번 만에 나왔는지와 마음에 걸리는 점을 알려 준다.
