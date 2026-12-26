# 기억 장치와 투입구 그림 주문서 (Codex용)

> **한 장에 세 번까지만 그린다.** 첫 그림이 [확인](#확인)을 통과하면 거기서 끝낸다. 세 번 안에 안 되면 가장 나은 것을 저장한다.

미션 '데이터 업로드'의 그림 두 장이다. 학생이 키워드가 적힌 **기억 장치**를 고르면, 장치가 똑바로 선 채 기계 앞쪽의 **투입구**로 내려가 꽂힌다. 옛날 게임기에 게임팩을 꽂는 모습과 같다.

| | 그림 | 저장 파일 | 크기 | 배경 |
|---|---|---|---|---|
| 1 | 똑바로 선 기억 장치 한 개 | `assets/minigames/25-cartridge.png` | 1024×1536 | 투명 |
| 2 | 투입구가 있는 데이터 판독기 | `assets/minigames/26-reader-slot.png` | 1536×1024 | 불투명 |

지금 게임에는 코드로 만든 임시 그림이 들어 있다. 시작하기 전에 `assets/minigames/guide/reader-slot.png`를 `view_image`로 본다. 임시 그림으로 꽂기 전(왼쪽)과 꽂은 뒤(오른쪽)를 보여 준다. **어떻게 꽂히는지만 알아보는 그림이고, 생성할 때는 넣지 않는다.**

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. API 키가 필요한 CLI 방식으로 바꾸지 않는다.
2. 넣는 이미지는 그림마다 적힌 것뿐이다.
3. 다시 그릴 때는 어긋난 점을 프롬프트에서 짚고 처음 넣은 이미지에서 다시 시작한다. 방금 나온 그림을 고치고 또 고치지 않는다.
4. PNG를 저장하는 데까지만 한다. `src/` 안의 파일과 코드를 고치지 않고, 커밋하지 않는다.

## 1. 똑바로 선 기억 장치

넣는 이미지
- Image 1: `assets/minigames/guide/cartridge.png`. 공구 상자 그림(`19-tools-hd.png`)에서 기억 장치만 확대했다. **재질과 색**을 따른다. 상자에 누워 있는 모습이므로 자세는 따르지 않는다.
- Image 2: `assets/minigames/guide/cartridge-standing.png`. 임시 그림이다. **서 있는 모양**만 따른다. 회색 배경은 그리지 않는다.

```text
Paint ONE memory cartridge standing upright, as a single object, large and sharp, like a game cartridge about to be pushed straight down into a console.
Image 1 shows the material: aged ivory plastic, a dark green circuit board, gold contacts. Those cartridges lie in a box and are seen at a slant; do not copy that slant, their taper or their blur.
Image 2 is a rough computer-made dummy that shows the shape and the way it stands. Follow its shape, and paint it as a real, worn object.

The front faces the viewer squarely: its left and right sides are vertical and parallel, and it is symmetrical. Because it is seen from slightly above, the narrow top side of the block is visible as a lighter band above the front. The underside is not visible.
Body: a thick block of aged ivory plastic, a little wider than tall, with softly rounded corners and worn bevels.
Connector: a dark green circuit board, narrower than the body, coming straight down out of the bottom of the body, with seven flat upright gold contacts in one even row. It is seen squarely from the front too.
Front: one large shallow recessed panel fills most of the body. The panel is empty, smooth and even in tone from edge to edge, because dark lettering is printed on it later: no scratch, stain, bright highlight or screw inside it.
Age shows only around the panel: yellowed ivory, hairline scratches, a little grime in the seams, one tiny steel screw in each lower corner.

Painterly, semi-realistic game prop art for a near-future archive that preserves old Korean literature. Serious and quiet mood. Warm lamp light from the upper left, a faint cool teal rim light on the right edge. Real thickness and soft shading. Not cartoonish, not glossy, not a 3D render, no flat vector look, no thick outlines.
A single object on a genuinely transparent background with a real alpha channel. No floor, no cast shadow, no glow outside the object. Clean cutout edges. The whole object is inside the picture.
No text, letters, numbers, logos, emblems or watermark anywhere, not even unreadable ones.
```

## 2. 투입구가 있는 데이터 판독기

넣는 이미지
- Image 1 (편집 대상): `assets/minigames/13-reader-hd.png`. 지금 게임에 있는 기계다. **두 군데만 바꾸고 나머지는 그대로 둔다.**

```text
Edit Image 1. Keep the whole painting as it is: the same machine, the same place, size, viewpoint, light, colors, background and brushwork. Change only two things.

1. The slot. The front edge of the open tray has a wide notch in its middle, with a plain sloping metal plate in it. Turn that plate into a cartridge slot that opens straight upward: a long, deep, dark opening as wide as the notch, for a thick cartridge to be pushed down into from above. A worn brass rim runs around the opening. A row of seven small gold contact springs shows on its back wall, catching the amber light, and the inside falls into darkness below them. The front rim of the slot is one clean straight level edge.
2. The pins. Remove the five upright brass pins at the back of the tray, together with their reflections. The tray floor and the wall behind it continue there, plain and empty.

The tray stays empty: no cartridge, no card, no paper in it.
No text, letters, numbers, logos, emblems or watermark anywhere, not even unreadable ones.
```

## 확인

기억 장치
- [ ] **똑바로 서 있다.** 좌우 옆선이 나란하고, 위쪽 면은 보이지만 아래쪽 면은 보이지 않는다. 바닥에 누운 것처럼 보이지 않는다.
- [ ] 공구 상자 그림의 기억 장치와 같은 재질로 보인다. 상아색 몸통, 초록 기판, 금색 접점이 있다.
- [ ] 금색 접점이 **아래쪽**에 있고 일곱 개가 고르게 놓였다.
- [ ] 앞면의 판이 정말 비었다. 검은 글씨를 석 줄까지 얹어도 바로 읽힌다.
- [ ] 네 모서리의 알파 값이 0이다. 알파가 없으면 배경을 단색 `#ff00ff`로 다시 생성하고, imagegen 스킬의 `scripts/remove_chroma_key.py`로 배경을 뺀다.

데이터 판독기
- [ ] 투입구가 한눈에 '꽂는 구멍'으로 보이고, **위를 향해** 뚫려 있다. 앞쪽 테두리가 반듯한 수평선이다.
- [ ] 쟁반 뒤쪽의 바늘 다섯 개가 없어졌고, 지운 자국이 없다.
- [ ] 나머지는 원래 그림과 같다. 기계의 자리와 크기, 불빛, 배경이 그대로다.

둘 다
- [ ] 글자, 숫자, 로고, 알아볼 수 없는 가짜 글자가 없다.

## 보고

저장한 그림 두 장을 보여 주고, 장마다 몇 번 그렸는지와 아직 마음에 걸리는 점을 알려 준다.
