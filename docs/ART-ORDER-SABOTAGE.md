# 바리케이드와 함정 그림 주문서 (Codex용)

> **완료(2026-12-24):** 두 장을 받아 게임에 연결했다. 원본은 `assets/map/`, 게임이 쓰는 파일은 여백을 자르고 줄인 `src/prototype/assets/barricade.webp`(100×300)와 `trap.webp`(120×78)이다. 맵 한 칸(월드 단위)에 4픽셀이다. 아래는 주문의 기록이다.

맵에 놓이는 물건 두 개를 **2번 생성해 PNG 2장**으로 그린다. 지금 게임에는 임시 그림이 들어 있다. 모양은 괜찮은데 **재질이 매끈한 만화풍이라** 긁히고 닳은 금속으로 그려진 서버실 안에서 혼자 떠 보인다. 모양은 그대로 두고 재질을 서버실에 맞추는 것이 목적이다.

| 번호 | 그림 | 생성 크기 | 저장 파일 | 게임 화면에서의 크기 |
|---|---|---|---|---|
| 01 | 통로를 막은 바리케이드 | 1024×1536 | `assets/map/barricade.png` | 약 50×150픽셀 |
| 02 | 바닥에 깔린 함정 | 1536×1024 | `assets/map/trap.png` | 약 58×37픽셀 |

## 참고 이미지

먼저 모두 `view_image`로 연다.

| 파일 | 따를 것 | 따르지 않을 것 |
|---|---|---|
| `assets/map/guide/material.png` | **금속의 색, 긁힘, 닳은 모서리, 명암, 불빛의 밝기.** 이미 맵에 놓인 물건들이다 | 물건의 모양 |
| `assets/map/guide/shape-barricade.png`, `assets/map/guide/shape-trap.png` | 모양, 비율, 부품의 자리, 보는 각도 | **재질.** 굵은 검은 외곽선, 단색 면, 구슬 같은 빨간 등은 베끼지 않는다 |
| `assets/map/guide/in-place.png` | 게임 속 자리와 크기를 이해하는 데만 쓴다 | 생성할 때 넣지 않는다 |

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. API 키가 필요한 CLI 방식으로 바꾸지 않는다.
2. 한 번에 한 개씩 만든다. 참고 이미지는 **첫째 `material.png`, 둘째 그 물건의 `shape-….png`** 순서로 두 장을 넣는다.
3. 프롬프트는 **공통**과 그 물건의 프롬프트를 이어 붙여 쓴다.
4. 만들 때마다 [확인](#확인)을 한다. 어긋난 점이 있으면 그 점만 짚어 다시 만든다. 한 물건에 네 번까지 해 보고, 가장 나은 것을 표의 이름으로 저장한다. 마음에 드는 다른 결과가 있으면 `barricade-2.png`처럼 번호를 붙여 하나만 더 남긴다.
5. **PNG를 저장하는 데까지만 한다.** 게임에 맞게 자르고 줄이는 일은 나중에 따로 한다. `src/` 안의 파일과 코드를 고치지 않고, 커밋하지 않는다.

## 공통

```text
A single prop for the floor of a dark server room in a 2D game. The FIRST attached image shows props and walls that already stand in that room: match their material and finish exactly, as if the same artist had painted this piece for the same set. The SECOND attached image is only a rough sketch of the shape: keep its outline, proportions, viewing angle and the placement of its parts, but repaint every surface. Do not keep its flat fills, its thick black outline or its glossy bead lamps.

Material: heavy blackened gunmetal, cast and bolted. Worn edges rubbed to bare grey steel, fine scratches, small chips, soot and grime settled in the seams, a faint dull sheen. Realistic painted rendering with soft shading and real thickness, not a cartoon, not a vector drawing, not pixel art.
Light: one dim lamp from the upper left, so upper left edges catch a thin cool highlight and lower right sides fall into shadow. Small built-in lights glow softly and are no brighter than the amber and teal strips in the first image.
View: the same fixed game camera as the first image, looking down at the floor from the front, so that the top surface and the front face are both visible. No vanishing-point perspective, no tilt, no rotation.
Readability: the piece is shown very small in the game, so keep a few large clear shapes and strong contrast between them. Wear stays subtle and never breaks up those shapes.

Genuinely transparent background with a real alpha channel. No floor, no wall, no cast shadow, no glow outside the object. Crisp, clean cutout edges. The whole object is inside the picture with a small empty margin on every side.
No text, letters, numbers, logos, emblems or watermark. No people.
```

## 01 바리케이드

통로는 세로로 선 벽에 뚫려 있다. 그래서 바리케이드도 **화면 위에서 아래로 길게** 놓이고, 우리에게는 긴 윗면과 아래쪽 끝의 짧은 앞면이 보인다.

```text
The object is a security barricade that seals a doorway in a wall running up and down the picture. It is one long, low, heavy steel beam lying straight up and down. The whole object, side brackets included, is about three times as tall as it is wide. We look down on its long flat top surface; at the very bottom of the picture we also see its short front end face, with one small panel of the same stripes, standing on a flat foot plate.

The top surface carries wide diagonal hazard stripes, dull ochre yellow and near-black, as wide as in the sketch and all slanting the same way. The paint is old: chipped along the edges, scuffed in the middle, dirty next to the clamps, with dark steel showing through. The yellow stays clearly yellow at a small size.
Two thick bolted steel clamps cross the beam, one near the top and one in the middle, each with a short bracket reaching out to the left and to the right, as if gripping the door frame. A steel cap closes the upper end.
Two small round red warning lamps are set into the top surface, one between the two clamps and one between the lower clamp and the front end. Each is a recessed dark red lens in a steel ring with a soft dim red glow inside it.
```

## 02 함정

보존관이 단말기 옆 바닥에 숨겨 두는 전기 장치다. 덫 이빨이 달린 사냥 도구가 아니라 **서버실에서 만든 납작한 기계**로 보여야 한다.

```text
The object is a flat round electric snare set into the floor, seen as a wide low ellipse, a little over one and a half times as wide as it is tall. It is a heavy blackened steel disc, only slightly raised, with a thin visible front rim along its lower edge.

From the outside in: a broad worn steel ring with a few recessed bolts; a dark sunken channel with twelve short blunt steel contacts pointing inward, evenly spaced; a slim ring of cold electric blue light; a dark centre with one small pale blue core.
The blue ring is the only bright part. Its light is soft and stays inside the disc, tinting the nearby steel contacts slightly blue. No sparks, no lightning, no smoke.
```

## 확인

- [ ] 단말기와 서버 캐비닛 옆에 놓았을 때 **같은 사람이 그린 것처럼** 보인다. 만화 같은 외곽선이나 플라스틱 같은 광택이 없다.
- [ ] 모양과 비율이 `shape-….png`와 같다. 바리케이드는 곧게 서 있고, 위로 갈수록 좁아지지 않는다.
- [ ] 바리케이드는 긴 윗면과 아래쪽 앞면이 모두 보인다. 벽에 붙은 기둥이나 세워 둔 막대처럼 보이지 않는다.
- [ ] 빗금은 모두 같은 방향이고, 견본만큼 넓다. 더 촘촘하면 작은 화면에서 뭉개진다.
- [ ] 표에 적힌 화면 크기로 줄여도 바리케이드는 노랑과 검정 빗금이, 함정은 푸른 고리가 바로 보인다.
- [ ] 글자, 숫자, 로고가 없고 물건이 잘리지 않았다.
- [ ] 네 모서리의 알파 값이 0이다. 알파가 없으면 배경을 단색 `#ff00ff`로 다시 생성하고, imagegen 스킬의 `scripts/remove_chroma_key.py`로 배경을 뺀다.

## 보고

확인용 그림 한 장을 `output/work/map-look/check.png`로 저장하고 보여 준다. 바탕색은 `#262e38`이다. 새 그림 두 개를 `src/prototype/assets/restoration-console.webp` 옆에 나란히 놓되, 한 줄은 크게, 한 줄은 게임 화면 크기(단말기 128×72, 바리케이드 높이 150, 함정 너비 58)로 놓는다. 몇 번씩 만들었는지와 아직 마음에 걸리는 점을 함께 알려 준다.
