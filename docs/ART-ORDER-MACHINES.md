# 미션 기계 그림 주문서 (Codex용)

> **한 장에 세 번까지만 그린다.** 첫 그림이 [확인](#확인)을 통과하면 거기서 끝낸다. 세 번 안에 안 되면 가장 나은 것을 저장하고 다음 그림으로 넘어간다.

미션 창이 화면 전체로 커지면서 기계 그림 8장이 흐릿해졌다. 원본이 작아서 늘려도 선명해지지 않는다. **같은 그림을 큰 크기로 다시 그려** PNG 8장으로 만든다. 새로운 기계를 생각해 내는 일이 아니다.

| 순서 | 그림 | 편집 대상 (`src/prototype/assets/instruments/`) | 저장 파일 (`assets/minigames/`) | 쓰이는 미션 |
|---|---|---|---|---|
| 1 | 책장 | `shelf.jpg` | `15-shelf-hd.png` | 연도순 책 꽂기 |
| 2 | 관측경과 조준 화면 | `optics.jpg` | `16-optics-hd.png` | 오답 격추, 줄거리 순서 |
| 3 | 구동 모터 | `motor.jpg` | `17-motor-hd.png` | 엔진 정렬 |
| 4 | 수신기 | `receiver.jpg` | `18-receiver-hd.png` | 주파수 조정, 배선 복원 |
| 5 | 공구 상자 | `tools.jpg` | `19-tools-hd.png` | 퍼즐 조각 |
| 6 | 우편 분류대 | `sorter.jpg` | `20-sorter-hd.png` | 우편 배달 |
| 7 | 수조 | `aquarium.jpg` | `21-aquarium-hd.png` | 키워드 낚시 |
| 8 | 레이더 화면 | `radar-glass.jpg` | `22-radar-glass-hd.png` | 오답 격추 |

모두 배경이 불투명한 **1536×1024**다. 1번과 2번이 가장 흐리므로 먼저 그린다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. API 키가 필요한 CLI 방식으로 바꾸지 않는다.
2. 시작하기 전에 `src/prototype/assets/instruments/memory-hd.webp`와 `reader-hd.webp`를 `view_image`로 본다. 전에 같은 방법으로 다시 그린 기계다. **선명함과 재질의 정도를 여기에 맞춘다.** 생성할 때는 넣지 않는다. 이 기계의 부품이 섞여 들어온다.
3. 표의 순서대로 한 번에 한 장씩 만든다. 넣는 이미지는 **편집 대상 한 장뿐이다.**
4. 프롬프트는 **공통**에 그 그림의 프롬프트를 이어 붙여 쓴다.
5. 다시 그릴 때는 어긋난 점을 프롬프트에서 짚고, **원래의 편집 대상으로 처음부터** 생성한다. 방금 나온 그림을 고치고 또 고치지 않는다.
6. PNG를 저장하는 데까지만 한다. 자르고 줄이고 게임에 넣는 일은 나중에 따로 한다. 기존 그림과 `src/` 안의 파일을 고치지 않고, 커밋하지 않는다.

## 공통

```text
Image 1 is the edit target. Repaint the same picture at full resolution with sharp, believable detail. Keep the composition, camera angle, object positions, proportions, colors and lighting unchanged, except where the text below asks for a change. Do not add or remove objects.

Painterly, semi-realistic game prop art for a near-future archive that preserves old Korean literature. Aged brass and blackened steel with tarnish, fine scratches and soft wear. Rich surface texture, restrained palette, serious and quiet mood. Warm lamp light from the upper left, faint cool teal rim light.
Every edge that is soft or smeared in Image 1 becomes clear: screw heads, seams, engraved lines, glass reflections, the grain of leather, wood and paper. Do not invent busy new ornament to fill the space.
No text, letters, numbers, logos or watermark anywhere, not even unreadable ones. No people, faces or portraits. Not cartoonish, not glossy, no flat vector look, no thick outlines.
```

## 1 책장

```text
The scene is a brass-framed bookcase with two shelves of old leather-bound books on the left, lit by one warm strip lamp under its top board. Every book keeps its own color, width and height. Make the leather grain, the gold botanical tooling on the spines and the brass posts crisp. The small label holders on the shelf edges hold blank cream cards.
The right part stays an empty dark steel desk with only dim server racks far behind it.
```

## 2 관측경과 조준 화면

```text
The scene is a heavy observation scope on a round steel base with a small finder tube on top, and beside it a compact steel monitor with a glowing red screen. Make the lens rings, the layered reflections in the front lens, the knurled brass knobs and the bolts on the base crisp.
The red screen shows only one plain square, one cross line and four corner brackets, thin and clean.
The right part stays an empty dark steel desk with only dim server racks far behind it.
```

## 3 구동 모터

큰 바퀴와 작은 톱니바퀴는 **게임에서 실제로 돌아간다.** 한쪽이 찌그러지거나 살의 간격이 다르면 돌 때 덜컹거린다.

```text
The machine is a drive motor: a large brass flywheel in front of copper coils, a small steel gear at its lower right, and the round motor housing behind them on a heavy steel base.
The flywheel is seen exactly from the front. Its rim is a true circle and the whole rim is inside the picture. It has exactly five identical spokes at equal angles around the hub. The small gear is also a true circle seen from the front, with identical teeth at equal distances. Both look the same whichever way they are turned: no mark, stain or bright highlight on only one spot of the rim.
Make the coil windings, the spokes, the gear teeth and the cast steel base crisp.
The right part stays an empty dark wall and desk with only dim server racks far behind it.
```

## 4 수신기

지금 그림의 레이더에는 한반도 윤곽이 있다. 다시 그리면 지도가 틀리게 나오기 쉬우므로 **지도를 뺀다.**

```text
The machine is a radio receiver console: a large round green radar screen on the left, knobs and toggle switches below it, a brass handle at the left edge, and thick red and blue cables plugged into sockets on the right side.
One change: the radar screen shows only thin concentric rings, one cross line, one soft bright sweep and a few small glowing dots. No map, coastline or border line of any kind.
Make the glass, the engraved rings, the screws, the switches and the woven cable covers crisp. Each cable runs clearly from its plug to where it leaves the picture and does not melt into another.
The right part stays an empty dark steel wall.
```

## 5 공구 상자

```text
The scene is an open restorer's tool case under a brass desk lamp. In the lid, held by leather straps: brass-handled picks, tweezers and a brush. In the case: a row of five cream-colored memory cartridges with gold contacts, a small loupe, a glass bottle, a folded cloth, a small brass clamp frame and three empty slots.
Each tool is a real, usable shape with a straight shaft and a clear tip. Make the metal, the glass, the cloth weave, the leather straps and the brass corners of the case crisp.
The right part stays an empty dark desk.
```

## 6 우편 분류대

```text
The scene is an old mail sorting desk: a cream and brass sorting machine with a side lever, a tall brass-edged rack of five pigeonholes beside it, a stack of blank papers tied with a dark red cord in front, a wax seal stamp, an ink bottle and a low tray of blank sheets.
All papers and the small label holders are blank. Make the brass drums, the paper edges, the knot of the cord and the wood grain crisp.
The right part stays an empty dark green leather desk pad.
```

## 7 수조

물고기는 게임이 넣는다. 가운데는 비어 있어야 낱말을 단 물고기가 읽힌다.

```text
The picture is a large industrial water tank seen exactly from the front, its dark steel frame running around all four edges of the picture. Bright rippling light on the water surface at the top, soft light rays below it, water weeds in the two lower corners, pebbles and a few black cables along the bottom.
The wide middle of the tank is only calm deep teal water, smooth and even, with no plants, bubbles, rocks or bright spots. No fish and no other animals.
Make the surface ripples, the weed leaves, the pebbles, the cables and the riveted frame crisp.
```

## 8 레이더 화면

지금 그림은 몸체가 국방색이라 다른 기계들과 따로 논다. **색만 다른 기계들과 같은 검은 강철로** 바꾼다. 화면 위에서는 게임이 빛줄기를 돌리고 낱말을 얹는다.

```text
The picture is one old military radar monitor seen exactly from the front and filling the whole picture: a heavy metal body around one large rounded glass screen, an amber lamp in each of the four corners, narrow vents on the left and right.
One change: the metal body is blackened steel with worn bare edges and a few aged brass screws, like the other machines of the archive. It is not olive, not green and not khaki.
The screen is very dark green, almost black, and even. It shows only thin concentric green rings and one cross line, exactly in the center of the picture and perfectly round. No blips, no sweep, no bright glare on the glass, because words are placed over it later.
Make the worn steel, the screws, the vents, the lamp glass and the rim of the screen crisp.
```

## 확인

- [ ] 원래 그림과 겹쳐 번갈아 보았을 때 기계의 자리와 크기가 같다.
- [ ] `memory-hd.webp`와 나란히 놓았을 때 선명함과 재질이 비슷하다. 매끈한 3D 렌더링이나 만화가 아니다.
- [ ] 1~6번은 오른쪽이 비어 있다. 게임이 그 자리에 버튼을 올린다.
- [ ] 글자, 숫자, 로고, 알아볼 수 없는 가짜 글자가 없다. 책등, 이름표, 종이, 뒤쪽 서버도 확대해서 본다.
- [ ] 3번의 큰 바퀴는 찌그러지지 않은 원이고 살이 다섯 개, 간격이 같다.
- [ ] 4번의 레이더에 지도가 없다. 전선이 서로 녹아 붙지 않았다.
- [ ] 7번과 8번은 가운데가 고르게 비어 있다. 흰 글자를 얹었을 때 바로 읽힌다.
- [ ] 8번의 원은 그림 한가운데에 있고, 몸체에 국방색이 없다.

## 보고

원래 그림과 새 그림을 나란히 놓은 확인용 그림 한 장을 `output/work/비교-사진/8-미션-창/139-machines.png`로 저장하고 보여 준다. 몇 번씩 만들었는지와 아직 마음에 걸리는 그림을 번호로 알려 준다.
