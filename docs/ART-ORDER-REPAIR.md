# 수리 화면 그림 주문서 (Codex용)

상대가 막은 통로를 뚫을 때와 고장 난 단말기를 고칠 때 뜨는 큰 화면의 그림을 **7번 생성해 PNG 7장**으로 그린다. 지금은 두 화면이 똑같은 필름 그림을 쓰고 있어서, 무엇을 고치고 있는지 보이지 않는다.

학생은 작품 카드를 먼저 나온 것부터 누른다. 맞힐 때마다 통로에서는 **가로막은 차단 막대가 하나씩 풀리고**, 단말기에서는 **퓨즈가 하나씩 켜진다.** 막대는 늘 3개, 퓨즈는 늘 4개다.

| 순서 | 그림 | 배경 | 저장 파일 (`assets/map/repair/`) | 게임에서 하는 일 |
|---|---|---|---|---|
| 1 | 막힌 통로의 입구 | 불투명 | `doorway.png` | 통로 화면의 바탕. 막대는 게임이 위에 얹는다 |
| 2 | 잠긴 차단 막대 | 투명 | `bar-shut.png` | 통로를 가로막은 막대. 위아래로 세 번 놓인다 |
| 3 | 풀린 차단 막대 | 투명 | `bar-open.png` | 정답을 맞힌 막대. 2번과 바꿔 끼운다 |
| 4 | 부서진 단말기 | 불투명 | `terminal-broken.png` | 단말기 화면의 바탕. 퓨즈는 게임이 위에 얹는다 |
| 5 | 되살아난 단말기 | 불투명 | `terminal-fixed.png` | 다 고쳤을 때 4번과 바꿔 끼운다 |
| 6 | 꺼진 퓨즈 | 투명 | `fuse-dead.png` | 단말기에 네 개가 나란히 놓인다 |
| 7 | 켜진 퓨즈 | 투명 | `fuse-live.png` | 정답을 맞힌 퓨즈. 6번과 바꿔 끼운다 |

모두 **1536×1024**로 생성한다.

## 참고 이미지

먼저 모두 `view_image`로 연다.

| 파일 | 따를 것 | 따르지 않을 것 |
|---|---|---|
| `assets/map/guide/material.png` | **금속의 색, 긁힘, 닳은 모서리, 명암, 불빛의 색과 밝기.** 이미 게임에 있는 물건들이다. 왼쪽 위가 바로 그 단말기다 | 물건의 배치 |
| `assets/map/barricade.png` | 노랑·검정 빗금의 낡은 칠, 조임쇠, 붉은 경고등 | 세로로 선 모양 |
| `assets/map/guide/repair-….png` (저장 파일과 이름이 같은 7장) | **구도, 비율, 부품의 자리.** 특히 비워 둔 어두운 자리 | **재질.** 단색 면으로만 그린 밑그림이다. 회색 바탕도 그림이 아니다 |
| `assets/map/guide/repair-in-place.png` | 게임에서 글자와 카드가 어디에 얹히는지 이해하는 데만 쓴다 | 생성할 때 넣지 않는다 |

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. API 키가 필요한 CLI 방식으로 바꾸지 않는다.
2. 표의 순서대로 한 번에 한 장씩 만든다. 참고 이미지는 **첫째 `material.png`, 둘째 그 그림의 `repair-….png`** 순서로 넣는다. 2번에는 셋째로 `barricade.png`를 넣는다.
3. **짝이 되는 그림은 앞 그림을 보고 그린다.** 3번에는 완성한 `bar-shut.png`, 5번에는 `terminal-broken.png`, 7번에는 `fuse-dead.png`를 셋째 참고 이미지로 넣는다. 게임에서 두 장이 같은 자리에서 바뀌므로, 크기와 위치와 각도가 어긋나면 물건이 튀어 보인다.
4. 프롬프트는 **공통**, 투명한 그림이면 **투명 배경**, 그리고 그 그림의 프롬프트를 이어 붙여 쓴다.
5. 만들 때마다 [확인](#확인)을 한다. 어긋나면 프롬프트에서 그 점을 짚어 **처음부터 다시 생성한다.** 나온 그림을 고치고 또 고치지 않는다. **한 장에 세 번까지만 뽑는다.** 처음 나온 그림이 통과하면 거기서 끝내고, 세 번 안에 안 되면 가장 나은 것을 표의 이름으로 저장한다. 버리기 아까운 결과는 `doorway-2.png`처럼 번호를 붙여 하나만 더 남긴다.
6. 2번이 마음에 들게 나오기 전에는 3번으로 넘어가지 않는다. 4번과 5번, 6번과 7번도 같다.
7. **PNG를 저장하는 데까지만 한다.** 자르고 줄이는 일은 나중에 따로 한다. `src/` 안의 파일과 코드를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Art for a full-screen moment in a 2D game set in a dark server archive. The FIRST attached image shows props and walls that already stand in that archive: match their material and finish exactly, as if the same artist had painted this picture for the same set. The SECOND attached image is only a rough flat sketch: keep its composition, proportions and the placement of its parts, but paint every surface properly. Do not keep its flat fills or its plain grey backdrop.

Material: heavy blackened gunmetal, cast and bolted. Worn edges rubbed to bare grey steel, fine scratches, small chips, soot and grime settled in the seams, a faint dull sheen. Realistic painted rendering with soft shading and real thickness. Not a cartoon, not a vector drawing, not a 3D render, not pixel art, no thick outlines.
Light: dim cool room, one weak lamp from the upper left. Small built-in lights in amber and teal, no brighter than in the first image.
View: straight from the front, level and symmetrical, no tilt.
This is a close-up, seen large, so the metal has rich fine detail everywhere except in the areas named as blank.
Blank areas are smooth, dark, even and low in contrast, with no bolts, seams, scratches, reflections or lights in them, because lettering is placed over them later.
No text, letters, numbers, logos, emblems, icons or watermark anywhere, not even unreadable ones. No people, no hands.
```

## 투명 배경

```text
A single object on a genuinely transparent background with a real alpha channel. No floor, no wall, no cast shadow, no glow outside the object. Crisp, clean cutout edges. The whole object is inside the picture with an empty margin on every side.
```

## 1 막힌 통로의 입구

막대를 얹기 전의 빈 입구다. 다 풀리면 이 그림만 남으므로, 안쪽이 **지나갈 수 있는 길**로 보여야 한다.

```text
A wide doorway in the archive, seen straight on from a few steps away and filling most of the picture. A massive steel lintel runs across the top and a heavy steel jamb stands on each side. Each jamb carries three thick empty steel brackets on its inner edge, one above another at even distances, exactly opposite the three on the other jamb, where barrier bars will be seated later. Outside the jambs, at the far left and far right, server cabinets with small amber and teal status lights.

Through the doorway a deep dark corridor leads straight away from us, with a grated steel floor and a faint teal glow low at its far end. The corridor is quiet and empty: dark, soft and low in contrast, because bars and cards will cover it.
The lintel is plain in its middle and has only one slim amber light strip, because a title is placed over it.
```

## 2 잠긴 차단 막대

가운데 판은 게임에서 **옆으로 늘려 쓴다.** 그래서 처음부터 끝까지 똑같이 밋밋해야 한다.

```text
One long horizontal security barrier bar, five times as wide as it is tall, perfectly level, seen straight from the front.
Left end and right end mirror each other. Each end takes up about one fifth of the length: a thick steel block painted with wide diagonal hazard stripes in old dull ochre yellow and near-black, chipped and scuffed like the paint in the THIRD attached image, crossed by one heavy vertical locking clamp with two large bolts. In the middle of each clamp sits one round recessed warning lamp, glowing deep red.
Between the two ends, over three fifths of the length, one flat dark steel plate in a plain raised frame. This plate is a blank area. It looks exactly the same along its whole length, with the frame running straight and unbroken above and below it.
The clamps are closed: they grip the bar tightly and look immovable.
```

## 3 풀린 차단 막대

```text
The very same barrier bar as in the THIRD attached image, at the same size, in the same position and from the same angle, a moment after it has been unlocked. Only three things have changed.
Both warning lamps now glow teal green instead of red.
Both locking clamps have sprung open: each has jumped a little upward and its two bolts stand out of their seats, showing bright bare steel shafts.
The blank dark plate in the middle is lit from behind by a very faint, even teal tint. It is still dark, still blank and still the same along its whole length.
Everything else, the stripes, the chips in the paint and the frame, stays as it was.
```

## 4 부서진 단말기

`material.png` 왼쪽 위에 있는 단말기를 **바로 앞에서 크게 본 모습**이다. 다른 기계를 새로 만들지 않는다.

```text
A close view of the archive terminal shown at the top left of the first image, now damaged. Same machine, same construction: a wide low steel console with a sloping glass top, massive bolted corner blocks at its four corners, and a deep front face.
It fills the picture from side to side, centred. The sloping glass top is in the upper half. The front face is below it.

The glass is smashed: one clear point of impact near the middle, long sharp cracks running out from it to the frame, a few missing splinters. Under the glass the display is dead and black, with only the faint ghost of a page. The slim light strip along the top edge of the glass burns a dull orange red.
The front cover has been taken off. Behind it lies one long, wide, shallow service bay, almost as wide as the machine and about five times as wide as it is tall, with a plain steel rim. The inside of the bay is a blank area: empty, dark and even, because four fuses are placed in it later.
Below the bay a plain steel plinth with one small amber light in the middle, dropping into shadow at the bottom of the picture.
Behind the machine, only at the very top of the picture, dark server cabinets out of focus with a few tiny amber and teal lights.
No smoke, no fire, no sparks, no loose parts lying around, no cables hanging over the bay.
```

## 5 되살아난 단말기

```text
The very same terminal as in the THIRD attached image, at the same size, in the same position, from the same angle and with the same surroundings, a moment after it has been repaired. Only these things have changed.
The glass is whole and clean again, with one soft diagonal reflection.
Under the glass the display glows a calm teal and shows one old manuscript page lit from below, its writing only soft unreadable grey lines.
The slim strip along the top edge of the glass and the small light on the plinth now glow teal.
A little teal light falls on the corner blocks and on the upper rim of the service bay. The inside of the bay stays empty, dark and even.
```

## 6 꺼진 퓨즈

기계 느낌이 나는 커다란 유리 퓨즈다. 가운데 유리에 연도와 작품 이름이 들어간다.

```text
One large industrial cartridge fuse lying horizontally, twice as wide as it is tall, perfectly level, seen straight from the front.
Left and right end mirror each other: a heavy ribbed contact cap of old brass, dulled and darkened with use, each about one sixth of the width.
Between them a thick rounded glass body in a slim blackened steel cage. The front of the glass is one large blank area: dark smoky grey, smooth and even, filling two thirds of the width and almost the full height. One thin soft highlight runs along the very top edge of the glass only.
The fuse is dead: no light in it at all.
```

## 7 켜진 퓨즈

```text
The very same fuse as in the THIRD attached image, at the same size, in the same position and from the same angle, now live. Only the glass has changed.
The glass body is filled with an even deep teal green light, darker in the middle and brighter in a thin band along its inner edge. The middle stays dark enough for white lettering to be read on it easily, with no filament, bulb, spark or bright spot.
The brass caps catch a little teal on their inner edges. The light stays inside the object and does not spill into the background.
```

## 확인

- [ ] `material.png`의 물건들 옆에 놓았을 때 **같은 사람이 그린 것처럼** 보인다. 매끈한 3D 렌더링이나 만화 같은 외곽선이 아니다.
- [ ] 구도와 비율이 `repair-….png`와 같다. 비스듬하지 않고 좌우가 대칭이다.
- [ ] **비워 둔 자리가 정말 비었다.** 막대의 가운데 판, 퓨즈의 유리, 단말기 앞쪽의 긴 칸, 통로 안쪽에 나사·홈·빛·얼룩이 없다. 흰 글자를 얹었을 때 바로 읽힌다.
- [ ] 막대의 가운데 판은 왼쪽 끝부터 오른쪽 끝까지 똑같다. 가운데를 옆으로 두 배 늘려도 티가 나지 않아야 한다.
- [ ] 1번의 양쪽 기둥에는 받침이 세 개씩 있고, 왼쪽과 오른쪽의 높이가 맞는다.
- [ ] 4번은 새로 지어낸 기계가 아니라 게임에 있는 그 단말기다. 네 귀퉁이의 굵은 볼트 덩어리와 비스듬한 유리가 있다.
- [ ] **짝이 맞는다.** 2번과 3번, 4번과 5번, 6번과 7번을 같은 자리에 겹쳐 번갈아 보았을 때 물건이 움직이지 않는다. 크기나 위치가 1%(가로 15픽셀) 넘게 다르면 다시 뽑는다.
- [ ] 글자, 숫자, 로고, 알아볼 수 없는 가짜 글자가 없다. 5번의 원고도 글자가 아니라 흐린 줄이다.
- [ ] 2·3·6·7번은 네 모서리의 알파 값이 0이다. 알파가 없으면 배경을 단색 `#ff00ff`로 다시 생성하고, imagegen 스킬의 `scripts/remove_chroma_key.py`로 배경을 뺀다.

## 보고

확인용 그림 한 장을 `output/work/map-look/repair-check.png`로 저장하고 보여 준다. 두 화면을 나란히 놓는다. 왼쪽은 `doorway.png` 위에 `bar-open.png` 두 개와 `bar-shut.png` 한 개, 오른쪽은 `terminal-broken.png`의 긴 칸 위에 `fuse-live.png` 두 개와 `fuse-dead.png` 두 개다. 자리는 `repair-in-place.png`를 따르고 글자는 넣지 않는다. 몇 번씩 만들었는지와 아직 마음에 걸리는 점을 함께 알려 준다.
