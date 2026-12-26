# 타이틀 움직임 컷 주문서 (Codex용)

입장 화면의 타이틀 **데이터 점령전**(`title-2c.png`)이 가끔 해킹당했다가 되돌아온다. 그때 아주 짧게 스쳐 지나갈 **네 컷**을 그린다. 한 컷이 0.2초쯤 보이고, 네 컷이 이어지면 이런 이야기가 된다.

| 순서 | 저장할 파일 (`assets/title/`) | 무엇 |
|---|---|---|
| 1 | `title-2c-cut1.png` | **찢김.** 흰 겉면이 찢어져 그 아래 강철과 전선이 드러난다 |
| 2 | `title-2c-cut2.png` | **장악.** 러다이트의 붉은색으로 물들고 검은 할퀸 자국이 난다 |
| 3 | `title-2c-cut3.png` | **붕괴.** 오른쪽부터 네모 조각으로 부서져 날아간다 |
| 4 | `title-2c-cut4.png` | **복구.** 보존관이 청록 선으로 글자를 다시 그리고, 왼쪽부터 흰 겉면이 돌아온다 |

넷 다 가로 3:2(1536×1024), 배경은 단색 **초록 `#00FF00`** 이다.

**가장 중요한 것은 자리다.** 네 컷은 원래 타이틀과 같은 자리에서 번갈아 나온다. 글자의 자리, 크기, 모양이 어긋나면 화면이 튄다.

윗줄의 `2030 현대문학사`는 게임에서 전광판으로 따로 만들었으므로 **그리지 않는다.** 글자는 이것뿐이다.

> **데이터 점령전**

## 규칙

1. **한 장 그리고 멈춘다.** 1번이 [검사](#검사)를 통과하면 멈추고 보여 준다. 괜찮다는 답을 들으면 나머지 세 장을 이어서 그려도 된다.
2. **새 대화에서 시작한다.**
3. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드(Pillow, SVG, 캔버스, 글꼴)로 그리거나 참고 이미지를 오려 붙이지 않는다. 밑그림을 그대로 저장하는 것도 안 된다.
4. **이번에는 첫째 참고 이미지를 고쳐 그리는 방식(edit)을 쓴다.** 글자가 제자리에 있어야 하기 때문이다. 마음에 안 들면 나온 그림을 또 고치지 말고, **첫째 참고 이미지에서 처음부터 다시** 시작한다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙인다.
5. 참고 이미지는 아래 표에 있는 것만, 적힌 순서대로 넣는다.
6. 한 장에 여섯 번까지 뽑아 본다. 그래도 통과하지 못하거나 사용 한도에 걸리면 멈추고, 어디까지 됐는지 보고한다.
7. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 참고 이미지

| | 파일 | 여기서 가져올 것 |
|---|---|---|
| 첫째 | `assets/title/guide/cut-base.png` | **고쳐 그릴 그림.** 글자의 모양, 자리, 크기, 칠하는 방법 |
| 둘째 | `assets/title/guide/cut-1.png` ~ `cut-4.png` 가운데 그 컷의 것 | **구상.** 무엇이 어떻게 변하는지. 코드로 만든 밑그림이라 거칠다 |
| 셋째 (1번만) | `assets/title/title-2a.png` | **속에 든 것.** 강철과 전선의 재질과 색. 글자 배치는 따르지 않는다 |

## 프롬프트

장마다 **공통**을 먼저 넣고, 그 뒤에 그 컷의 글을 이어 붙인다.

### 공통

```text
Edit the FIRST image. It is the finished title of a cyberpunk game: six large Korean letters in two lines, 데이터 above 점령전. Paint ONE MOMENT of a short animation in which this title is hacked and restored. In the game your picture flashes for a fifth of a second in exactly the place of the FIRST image, and then the FIRST image is back.

THE LETTERS STAY WHERE THEY ARE. Same position, same size, same shape, same thickness, same angle as in the FIRST image, to the pixel wherever possible. Do not move, enlarge, shrink, re-space, centre or redraw them in another form. The empty space above the first line stays empty. If your picture were laid over the FIRST image, the letters would cover each other.
The letters are 데 (ㄷ ㅔ) 이 (ㅇ ㅣ) 터 (ㅌ ㅓ) and 점 (ㅈ ㅓ ㅁ) 령 (ㄹ ㅕ ㅇ) 전 (ㅈ ㅓ ㄴ). No other letters, no numbers, no Latin text, no signature.

The SECOND image is a rough sketch of this moment, made by a computer. It shows WHAT HAPPENS and where. Its details are crude; paint the same event with real material and force, by the hand of a skilled artist, in the same manner as the FIRST image.

It is seen only for an instant: use FEW, LARGE, CLEAR forms with strong contrast. Everything must be understood at a glance, also at the width of a phone.
STYLE: the hand-painted logo of a big game, with crisp, finished edges. Not cartoonish, not pop art, no halftone dots.
BACKGROUND: flat pure green #00FF00, perfectly even, also inside the counters. NO glow on it, NO smoke, NO sparks, NO light rays, NO drop shadow: the game adds its own light. Nothing in the picture itself is green. The strip between the two lines stays almost empty. Everything stays inside the picture, with some empty background on every side.
```

### 1번에 덧붙일 것: `title-2c-cut1.png` (찢김)

```text
THE MOMENT: THE SKIN IS TORN OPEN. The ice-white surface of the letters turns out to be a thin, hard shell. In one large place on every letter it has just been ripped open, and below it lies the machine: brushed steel, bolts, and thick cables that run along the stroke. The THIRD image shows this machine: take the look of its steel and its cables from there, but not the places of its letters.
In 데이터 the cables are cyan, deep blue and white; in 점령전 red, amber and dark red.
The tears have long, jagged edges. Beside each of them one or two large, pointed pieces of the shell stand away from the letter, bent outward, with a pale edge that catches the light and a dark inner side. A few cables have burst out and hang in short, shallow loops from letter to letter, hardly lower than the feet of the letters.
About two thirds of the white shell are still in place, so that every letter is read at once.
```

### 2번에 덧붙일 것: `title-2c-cut2.png` (장악)

```text
THE MOMENT: THE LUDDITES HAVE TAKEN OVER. All six letters are blood red: bright, hot red at the top of each line, deep crimson at the bottom, with the same fine scan lines as before. There is NO white and NO cyan left anywhere. The shifted copies behind the letters are dark red and black, and lie a little farther out than before.
Across each line two groups of three long, black claw marks run diagonally, from the upper right to the lower left: broad in the middle, pointed at both ends, torn at the edges. They look scratched into the surface with an iron tool, with some raw, darker red at their rims. They cross the strokes without hiding a joint: every letter is still read at once.
Angry and heavy, but clean. No blood, no drops, no skull, no symbol, no graffiti.
```

### 3번에 덧붙일 것: `title-2c-cut3.png` (붕괴)

```text
THE MOMENT: THE DATA FALLS TO PIECES. The letters break up into square blocks, as if their pixels had come loose. It begins at the right end of each line: there only scattered blocks are left, and they fly off to the right. Toward the left there are fewer and fewer gaps; the first letter of each line, 데 and 점, is still more than half whole and stands exactly in its place.
The blocks are flat squares in three clear sizes, cut out of the letters: they carry the white surface, the black outline, the cyan and the red edges with them. Large blocks near the letters, small ones farther out. A few thin white, cyan and red dashes show the direction in which they fly.
The green background is seen between the blocks. No dust, no splinters, no round pieces, no perspective.
```

### 4번에 덧붙일 것: `title-2c-cut4.png` (복구)

```text
THE MOMENT: THE KEEPERS DRAW THE LETTERS ANEW. All six letters stand complete in their places as a TECHNICAL DRAWING: an even, bright cyan line along the outline of every letter, inside it a very dark blue-green surface with a fine, quiet cyan grid. The line is strong enough to be seen on a phone.
From the left the finished surface comes back: the first letter of each line, 데 and 점, is already ice white again, exactly as in the FIRST image, with its black outline and its cyan and red edges. The border between the finished and the drawn part runs through the next letter in square steps, like tiles being laid.
Calm, exact and cool: after the violence of the moments before, order returns. No red in the drawn part. The scattered blocks at the right end of 전 are gone.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutout.py assets/title/title-2c-cut1.png
python3 scripts/characters/cutout.py assets/title/title-2c-cut2.png
python3 scripts/characters/cutout.py assets/title/title-2c-cut3.png
python3 scripts/characters/cutout.py assets/title/title-2c-cut4.png
```

마지막 줄이 `PASS`여야 한다. 글자의 크기와 자리가 원래 타이틀에서 얼마나 벗어났는지도 여기서 잰다. 그다음 `output/work/character-look/check-title-2c-cut….png`를 열어 입장 화면에 얹은 모습을 본다.

**하나라도 어긋나면 다시 뽑는 것**

- [ ] 첫째 참고 이미지와 번갈아 넘겨 봐도 **글자가 튀지 않는다.**
- [ ] 여섯 글자가 정확하다. `데`는 ㅔ, `점`은 ㅁ, `전`은 ㄴ 받침이고 `령`에는 짧은 획이 둘 있다. (3번은 남아 있는 부분만 본다.)
- [ ] 윗줄 `2030 현대문학사`나 다른 글자를 그리지 않았다.
- [ ] 작게 줄여도 무슨 일이 일어났는지 한눈에 보인다. 자잘한 부스러기로 어지럽지 않다.
- [ ] 빛 번짐, 불꽃, 연기, 그림자가 없다.
- [ ] 1번: 드러난 전선이 `데이터`는 파란 쪽, `점령전`은 붉은 쪽이다. 흰 겉면이 3분의 2쯤 남았다.
- [ ] 2번: 흰색과 청록이 남지 않았다. 할퀸 자국이 글자를 못 읽게 가리지 않는다.
- [ ] 3번: `데`와 `점`은 절반 넘게 남아 있고, 오른쪽으로 갈수록 흩어진다.
- [ ] 4번: `데`와 `점`은 원래의 흰 글자이고, 나머지는 청록 선으로 온전히 그려져 있다.

## 보고

남긴 그림의 이름, 장마다 검사 도구의 마지막 줄, 마음에 걸리는 점을 한 줄씩 적는다.
