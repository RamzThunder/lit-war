# 사이버펑크 타이틀 주문서 (Codex용)

게임 타이틀 글자를 **세 가지 재질**로 그린다. 글자의 모양, 굵기, 자리는 셋이 똑같고, 무엇으로 만들어진 글자인지만 다르다. 셋을 게임 화면에 얹어 보고 하나를 고른다.

| 순서 | 저장할 파일 | 무엇 |
|---|---|---|
| 1 | `assets/title/title-2a.png` | **배선 노출.** 강철 글자가 군데군데 뜯겨 전선이 드러난다 |
| 2 | `assets/title/title-2b.png` | **네온 간판.** 철제 틀에 걸린 네온관 글자 |
| 3 | `assets/title/title-2c.png` | **해킹된 데이터.** 얼음빛 흰 글자가 어긋나고 끝이 부서진다 |

셋 다 가로 3:2(1536×1024), 배경은 단색 **초록 `#00FF00`** 이다. (지난번의 자홍이 아니다. 분홍 네온이 배경과 함께 지워지기 때문이다.)

글자는 이것뿐이다. 한 자라도 틀리면 다시 뽑는다.

> **2030 현대문학사 데이터 점령전**

## 규칙

1. **한 장 그리고 멈춘다.** 1번이 [검사](#검사)를 통과하면 멈추고 보여 준다. 괜찮다는 답을 들은 다음에 2번으로 가고, 2번에서도 한 번 멈춘다.
2. **새 대화에서 시작한다.** 금색 타이틀이나 인물을 그리던 대화를 이어서 쓰지 않는다.
3. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드(Pillow, SVG, 캔버스, 글꼴)로 그리거나 참고 이미지를 오려 붙이지 않는다. **밑그림을 그대로 저장하거나 필터만 씌우는 것도 안 된다.**
4. **나온 그림을 편집하지 않는다.** 마음에 안 들면 같은 참고 이미지와 프롬프트로 처음부터 새로 뽑고, 틀린 점은 프롬프트 끝에 한 문장만 덧붙인다. 늘이거나 줄이거나 덧칠하지 않는다.
5. 참고 이미지는 아래 표에 있는 것만, 적힌 순서대로 넣는다.
6. 한 장에 여섯 번까지 뽑아 본다. 그래도 통과하지 못하거나 사용 한도에 걸리면 멈추고, 어디까지 됐는지 보고한다.
7. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 참고 이미지 (`assets/title/guide/`)

| | 파일 | 여기서 가져올 것 |
|---|---|---|
| 첫째 | `cyber-letters.png` | **글자.** 한 자 한 자의 모양, 굵기, 폭, 줄 나눔과 자리. 셋 다 이대로 따른다 |
| 둘째 | 1번은 `cyber-a.png`, 2번은 `cyber-b.png`, 3번은 `cyber-c.png` | **구상.** 재질, 색, 무엇이 어디에 붙는지. 코드로 만든 밑그림이라 **칠은 따라 하지 않는다** |
| 셋째 | `place-wide.png` | **놓일 곳.** 이 화면 위쪽에 얹는다. 이 그림을 그리지는 않는다 |

## 프롬프트

장마다 **공통**을 먼저 넣고, 그 뒤에 그 장의 글을 이어 붙인다.

### 공통

```text
Paint the TITLE LETTERING of a finished, commercial cyberpunk game: only the lettering and what is attached to it, on an empty background. The game is set in the year 2030 in an archive of modern Korean literature. Two teams fight over it: the keepers (cyan and blue) and the Luddites (red).

The FIRST image decides THE LETTERS: which characters stand there, how each one is built, how heavy and how wide it is, the three lines and their places. Copy every character stroke by stroke. It is Korean Hangul; a single missing, added or merged stroke makes it a wrong word. In reading order:
- first line, small: the number 2030, then 현대문학사
- second line, very large: 데이터
- third line, very large: 점령전
The Hangul in parts:
- 현 (ㅎ ㅕ ㄴ) 대 (ㄷ ㅐ) 문 (ㅁ ㅜ ㄴ) 학 (ㅎ ㅏ ㄱ) 사 (ㅅ ㅏ)
- 데 (ㄷ ㅔ) 이 (ㅇ ㅣ) 터 (ㅌ ㅓ)
- 점 (ㅈ ㅓ ㅁ) 령 (ㄹ ㅕ ㅇ) 전 (ㅈ ㅓ ㄴ)
Every character appears exactly once. No other letters, no Latin text, no small print, no signature.

THE LETTERFORMS: a heavy, bold drawing of the Korean typeface Diphylleia, with the movement of a broad brush. Keep its marks: the slanted, flag-like head at the top of every vertical stem; the ㅇ whose stroke curls inward at the top like a petal and does not close as a plain ring; the lower strokes of ㄷ and ㅌ that swing upward to the right; the long sweeping legs of ㅈ; the ㄴ under 전 that runs out like a wave.
KEEP THE WEIGHT of the FIRST image: thick stems, never thinner. KEEP THE WIDTH: every large character is a little TALLER than it is wide. Do not stretch the letters sideways to fill the picture; empty background on the left and on the right is right.
The letters are upright, seen flat from the front, on straight lines.

The SECOND image is a rough sketch made by a computer. It shows THE IDEA: the material, the colours, what is attached where. Its shading is mechanical and lifeless. Do NOT copy its rendering; paint the same idea as a real object with real material, light and depth, by the hand of a skilled artist. You may improve the details, but not the letters and not the colours.
The THIRD image shows WHERE THE TITLE WILL STAND: in the dark upper part of this hall. Do NOT paint the hall. The title has to belong there: the same mature, painted, cinematic look.

READABILITY comes first. On a phone the whole title is only as wide as a thumb is long. Build it from few, large, clear forms; every one of the six large characters is recognised at once from its bright shape against the dark. No detail may cut a stroke in two, fill a counter or hide a joint.

THE THREE LINES STAY APART: nothing that belongs to one line reaches into the next. Between the lines there is clear, empty background all the way across.

STYLE: a hand-painted logo of a big game, with clean, finished edges. Not a plain font with an effect on it, not cartoonish, not pop art, not a toy, not a photograph, not seen from an angle.
FRAMING: landscape 3:2. The three lines fill nearly the whole height, with a little empty background on every side.
BACKGROUND: flat pure green #00FF00, perfectly even, also inside the counters of the letters. NO glow on the background, NO light rays, NO smoke, NO sparks, NO drop shadow, no floor, no wall: the game adds its own light. Every outer edge is crisp. Nothing in the lettering is green.
```

### 1번에 덧붙일 것: `title-2a.png` (배선 노출)

```text
THE MATERIAL: EXPOSED WIRING. The six large letters are heavy cases of brushed steel, bolted together from plates like an old machine that has been repaired many times. In places the plate has been torn or unscrewed, and thick cables run through the opening along the stroke.
THE STEEL: cool, bright grey, light enough to stand out clearly in a dark hall; brighter at the top, darker at the bottom. A crisp bevel, a pale edge along the upper left, a few seams between plates, a few large round bolts, some scratches and worn corners. Real, cold metal: not clay, not stone, not plastic. A dark body behind the letters gives them depth, and an even, dark outline holds them.
THE OPENINGS: about one in every large letter, two at most, at the places of the SECOND image. Each is large and takes the full width of the stroke, so that it is still seen on a phone. The torn edge of the plate is bent outward a little and catches the light. Inside it is dark, with three THICK cables side by side that carry the stroke on, so that the letter stays whole.
THE CABLES: 데이터 has cyan, deep blue and white ones; 점령전 has red, amber and dark red ones. They are rubber cables of different thickness, with highlights, metal clamps and black tape, and they bend with some weight. A few leave the case, make a short loop beside the letter and go back in. Under each large line two or three hang from letter to letter in shallow curves.
THE PLUGS: on the right of 데이터 one cyan cable sticks out sideways and ends in a sturdy plug pointing to the right. On the left of 점령전, at the same height, one red cable sticks out and ends in the matching socket pointing to the left. In the game the two lines stand side by side, and the two meet. One loose cable at the left end of 데이터 and one at the right end of 점령전 hang down and end in bare copper strands. NO sparks: the game adds them.
THE FIRST LINE stands on one dark, slanted plate with a thin steel frame, like a display: 2030 in lit cyan, 현대문학사 in lit cool white. The light stays on the plate.
```

### 2번에 덧붙일 것: `title-2b.png` (네온 간판)

```text
THE MATERIAL: A NEON SIGN on the roof of an old building at night. Each large letter is a shallow box of dark painted metal in the shape of the letter, a little larger than the letter itself. Inside it a glass neon tube follows the outline of the letter, a short way in from the edge, and the face between the tubes is lit in the same colour, so that every stroke is read as ONE thick, bright stroke and not as two thin lines.
THE TUBES: real bent glass with some thickness: a white-hot core, saturated colour around it, a fine highlight on the glass, soft round bends at the corners. Small metal clips hold them. At the lowest point of a letter the two ends of its tube go into the box through black rubber caps. Every stroke of every letter has its tube; no stroke is left out.
THE COLOURS: 데이터 is electric cyan, 점령전 is hot pink leaning to red. The light falls on the inside of the box and on its rim and ends there: outside the box the background is flat green.
ONE BROKEN TUBE: only the ㄴ at the bottom of 전 has gone out. Its glass is dull greyish pink in the dark box. It is still clearly there and clearly the shape of ㄴ. Everything else is lit.
THE RACK: behind each large line two horizontal steel rails and a few thin upright posts, dark grey and quiet, that reach only a little beyond the letters on both sides. Under the letters a few thin black wires hang in short curves. The rack never competes with the letters and never closes a counter.
THE FIRST LINE is bent from one fat tube per stroke, each character on its own narrow dark backing, with one thin rail behind the line: 2030 in warm yellow, 현대문학사 in pale pink.
```

### 3번에 덧붙일 것: `title-2c.png` (해킹된 데이터)

```text
THE MATERIAL: HACKED DATA. The six large letters are flat, hard shapes of light on a broken screen: ICE WHITE at the top, a pale, cold blue-grey at the bottom, with fine horizontal scan lines that grow a little stronger toward the bottom. A thin, even, near-black outline runs around every letter.
THE COLOURS COMING APART: behind each letter lies the same letter twice more, solid and crisp, shifted a little: bright cyan to the LEFT, signal red to the RIGHT. Both are seen only as narrow edges, much narrower than a stem. The white letters stay by far the brightest and largest thing.
THE FAULTS: in each large line two or three narrow horizontal bands have slipped sideways by about half the width of a stem, as if the signal had jumped. Place them like a designer, not like a machine: where they give the word speed, never across a joint that tells one character from another. Between the bands the letters are perfectly whole. A few thin cyan, red and white dashes run out to the left and to the right of the words.
THE END BREAKS UP: only the right edge of the last character, 전, dissolves into square blocks that drift off to the right, larger ones near the letter, smaller ones farther out, in white, red, cyan and black. At least four fifths of that stem stay solid; 전 is read at once.
THE CIRCUITS: on a few of the thick stems one thin, dark circuit line with a round pad at both ends, like the track of a circuit board. Few and quiet.
THE FIRST LINE stands on two slanted labels side by side: 2030 in near-black on bright cyan with a narrow red edge, 현대문학사 in ice white on near-black. One narrow band across the line has slipped a little.
NOT pop art: no halftone dots, no comic outline, no yellow, no gradient of many colours. Cold, precise and a little threatening.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutout.py assets/title/title-2a.png
python3 scripts/characters/cutout.py assets/title/title-2b.png
python3 scripts/characters/cutout.py assets/title/title-2c.png
```

마지막 줄이 `PASS`여야 한다. 그다음 `output/work/character-look/check-title-2….png`를 연다. **입장 화면에 얹은 모습**(왼쪽은 노트북, 오른쪽은 폰)이 나온다. 노트북에서는 둘째 줄과 셋째 줄을 나란히 붙여 쓴다. 글자 둘레의 빛은 여기서 더해진 것이다.

**하나라도 어긋나면 다시 뽑는 것**

- [ ] **한글 열한 글자와 2030이 정확하다.** 크게 확대해 첫째 참고 이미지와 한 자씩 견준다. `대`는 ㅐ, `데`는 ㅔ이고, `점`은 ㅁ, `전`은 ㄴ 받침이다. `령`에는 짧은 획이 둘 있다.
- [ ] **글자가 옆으로 퍼지지 않았다.** 큰 글자는 폭보다 키가 조금 더 크다.
- [ ] 첫째 참고 이미지만큼 굵다. 안으로 말린 ㅇ, 비스듬한 기둥 머리, 물결치는 `전`의 ㄴ이 남아 산하엽으로 보인다.
- [ ] 폰 화면에서 여섯 글자가 한눈에 읽힌다. 획이 끊기거나 구멍이 막히지 않았다.
- [ ] 글자와 거기 붙은 것 말고는 아무것도 없다. 다른 글자, 빛 번짐, 불꽃, 그림자가 없다. 줄과 줄 사이가 비어 있다.
- [ ] 밑그림을 다시 저장한 것이 아니라 **새로 칠한 그림**으로 보인다.
- [ ] 1번: 강철이 밝고 차갑다. 전선이 폰에서도 보일 만큼 굵다. `데이터`는 파란 쪽, `점령전`은 붉은 쪽 전선이다. 플러그와 소켓이 서로를 향한다.
- [ ] 2번: 모든 획에 불이 들어와 있고 `전`의 ㄴ만 꺼져 있다. 꺼진 ㄴ도 모양이 보인다. 획이 가는 두 줄로 갈라져 보이지 않는다.
- [ ] 3번: 흰 글자가 가장 먼저 보인다. 어긋난 띠가 있어도 글자가 온전하다. 망점이나 노란색이 없어 만화처럼 보이지 않는다.

## 보고

남긴 그림의 이름, 장마다 검사 도구의 마지막 줄, 마음에 걸리는 점을 한 줄씩 적는다.
