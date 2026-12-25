# 멀쩡한 타이틀 주문서 (Codex용)

입장 화면의 타이틀 **데이터 점령전**이 평소에 걸려 있을 모습을 한 장 그린다. 지금 있는 `title-2c.png`는 이미 노이즈가 낀 순간이다. 그 앞, **아직 아무도 건드리지 않은 모습**이 필요하다.

게임에서는 이렇게 이어진다.

> **멀쩡함(이번 그림)** → 노이즈(`title-2c`) → 찢김(`cut1`) → 장악(`cut2`) → 붕괴(`cut3`) → 복구(`cut4`) → 멀쩡함

| 저장할 파일 | 크기 | 배경 |
|---|---|---|
| `assets/title/title-2c-clean.png` | 가로 3:2 (1536×1024) | 단색 **초록 `#00FF00`** |

지킬 것은 세 가지다.

1. **노이즈만 걷어 낸다.** 청록과 빨강 잔상, 옆으로 밀린 띠, 튀어나온 선, 흩어진 네모 조각이 하나도 없어야 한다.
2. **가로 질감은 남긴다.** 흰 겉면을 가로지르는 가는 줄무늬는 노이즈가 아니라 이 글자의 재질이다. 매끈한 플라스틱이나 유리처럼 만들지 않는다.
3. **글자 자리는 그대로다.** 다른 컷과 번갈아 나오므로 글자의 자리, 크기, 모양이 어긋나면 화면이 튄다.

윗줄의 `2030 현대문학사`는 게임에서 전광판으로 따로 만들었으므로 **그리지 않는다.** 글자는 이것뿐이다.

> **데이터 점령전**

## 규칙

1. **새 대화에서 시작한다.** 한 장 그려서 [검사](#검사)를 통과하면 멈추고 보여 준다.
2. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드(Pillow, SVG, 캔버스, 글꼴)로 그리거나 참고 이미지를 오려 붙이지 않는다. 밑그림을 그대로 저장하는 것도 안 된다.
3. **첫째 참고 이미지를 고쳐 그리는 방식(edit)을 쓴다.** 마음에 안 들면 나온 그림을 또 고치지 말고, **첫째 참고 이미지에서 처음부터 다시** 시작한다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙인다.
4. 참고 이미지는 아래 표에 있는 두 장만, 적힌 순서대로 넣는다.
5. 여섯 번까지 뽑아 본다. 그래도 통과하지 못하거나 사용 한도에 걸리면 멈추고, 어디까지 됐는지 보고한다.
6. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 참고 이미지

| | 파일 | 여기서 가져올 것 |
|---|---|---|
| 첫째 | `assets/title/guide/cut-base.png` | **고쳐 그릴 그림.** 글자의 모양, 자리, 크기, 칠하는 방법, 겉면의 색과 가로 줄무늬 |
| 둘째 | `assets/title/guide/cut-clean.png` | **구상.** 노이즈를 걷어 내면 어떤 모습인지. 끊긴 획과 외곽선이 어떻게 이어지는지. 코드로 만든 밑그림이라 칠이 기계적이다 |

## 프롬프트

```text
Edit the FIRST image. It is the title of a cyberpunk game: six large Korean letters in two lines, 데이터 above 점령전. It shows the title at a moment when its signal is disturbed. Paint the same title BEFORE THE DISTURBANCE: whole, still and untouched. In the game your picture is what the player sees nearly all the time; the FIRST image flashes for a moment in exactly the same place.

THE LETTERS STAY WHERE THEY ARE. Same position, same size, same shape, same thickness as in the FIRST image, to the pixel wherever possible. Do not move, enlarge, shrink, re-space, centre or redraw them in another form. The empty space above the first line stays empty. If your picture were laid over the FIRST image, the letters would cover each other.
The letters are 데 (ㄷ ㅔ) 이 (ㅇ ㅣ) 터 (ㅌ ㅓ) and 점 (ㅈ ㅓ ㅁ) 령 (ㄹ ㅕ ㅇ) 전 (ㅈ ㅓ ㄴ). No other letters, no numbers, no Latin text, no signature.

REMOVE THE NOISE, all of it: the cyan copies and the red copies behind the letters, the horizontal slices that are pushed sideways, the thin white, cyan, red and black dashes, and every loose square block at the right end. Where a slice or a block had cut into a letter, the stroke is whole again: the long upright stroke and the curved foot of 전 are complete and solid, and so is every edge that the slices had broken.

KEEP THE SURFACE. The ice-white face of the letters is crossed by FINE, STRAIGHT, HORIZONTAL LINES, close together, like the rows of an old screen or finely brushed metal. These lines are the material of the letters, NOT part of the noise. They run evenly across every stroke of all six letters from top to bottom, as clearly as in the FIRST image: soft and pale in the bright upper part, a little darker and bluer toward the foot of each line. Do NOT smooth the surface; no glossy plastic, no glass, no chrome.
Also keep: the change from ice white at the top of each line to a cool grey-blue at the bottom, the narrow white rim just inside the outline, and the few quiet dark-teal circuit tracks with a dot at each end.

ONE CLEAN OUTLINE: an even, strong black contour round every letter, with smooth, unbroken curves. Below it and slightly to the right a narrow edge of very dark blue-green gives the letters a little thickness, as in the SECOND image. No other colour stands behind the letters.

The SECOND image is a rough sketch made by a computer. It shows how the letters look when the noise is gone and how the broken strokes join. Its surface is mechanical; paint yours by hand, in the manner of the FIRST image, with small irregularities in the lines and the light.

STYLE: the hand-painted logo of a big game: calm, exact and valuable, with crisp, finished edges. Not cartoonish, not pop art, no halftone dots.
BACKGROUND: flat pure green #00FF00, perfectly even, also inside the counters and between the letters. NO glow on it, NO smoke, NO sparks, NO light rays, NO soft shadow: the game adds its own light. Nothing in the picture itself is green. There is empty background on every side.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutout.py assets/title/title-2c-clean.png
```

마지막 줄이 `PASS`여야 한다. 글자의 자리와 크기, 남은 청록과 빨강, 가로 줄무늬가 살아 있는지를 잰다. 그다음 `output/work/character-look/check-title-2c-clean.png`를 열어 입장 화면에 얹은 모습을 본다.

**하나라도 어긋나면 다시 뽑는 것**

- [ ] 첫째 참고 이미지와 번갈아 넘겨 봐도 **글자가 튀지 않는다.**
- [ ] 여섯 글자가 정확하다. `데`는 ㅔ, `점`은 ㅁ, `전`은 ㄴ 받침이고 `령`에는 짧은 획이 둘 있다.
- [ ] 크게 확대하면 **여섯 글자 모두에 가로 줄무늬가 고르게** 보인다. 매끈해진 획이 없다.
- [ ] 청록과 빨강 잔상, 밀린 띠, 튀어나온 선, 네모 조각이 하나도 없다. 구멍 안쪽과 글자 사이도 본다.
- [ ] `전`의 세로획과 ㄴ 받침이 끊기거나 갉아 먹힌 데 없이 온전하다.
- [ ] 검은 외곽선이 굵기가 고르고 끊긴 데가 없다.
- [ ] 윗줄 `2030 현대문학사`나 다른 글자를 그리지 않았다.
- [ ] 빛 번짐, 불꽃, 연기, 흐린 그림자가 없다.

## 보고

그림의 이름, 검사 도구의 마지막 줄, 몇 번 만에 나왔는지, 마음에 걸리는 점을 한 줄씩 적는다.
