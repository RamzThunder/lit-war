# 스패너와 타이틀 주문서 (Codex용)

그림은 두 가지다. 둘 다 **사람이 없는 그림**이고, 단색 배경 위에 물건 하나만 있다.

| 순서 | 저장할 파일 | 무엇 | 배경 | 크기 |
|---|---|---|---|---|
| 1 | `assets/characters/v2/29-prop-spanner-9a.png` | 러다이트가 쥔 **조절 스패너 하나** | 초록 `#00FF00` | 세로 2:3 (1024×1536) |
| 2 | `assets/title/title-1a.png` | 게임 **타이틀 글자**, **워헤이븐** 글꼴에서 출발 | 자홍 `#FF00FF` | 가로 3:2 (1536×1024) |
| 3 | `assets/title/title-1b.png` | 같은 타이틀, **산하엽**을 바탕으로 **훨씬 굵게** 새로 그린 글자 | 자홍 `#FF00FF` | 가로 3:2 (1536×1024) |

- **스패너:** [여덟째 주문서](ART-ORDER-CUTIN-8.md)로 나온 러다이트는 얼굴, 손, 옷이 다 좋아서 그대로 쓴다. 스패너만 자루가 휘고 머리가 컸다. 그래서 **스패너만 따로 그려** 게임 쪽에서 주먹 뒤에 끼워 넣는다. 러다이트는 다시 그리지 않는다.
- **타이틀:** 지금 있는 것은 오프닝 영상에 쓴 360×74점짜리 작은 도트 그림뿐이다. 입장 화면과 교실 TV에 크게 띄울 것을 새로 그린다. 글자의 성격이 다른 두 가지를 그려서 나란히 놓고 고른다. 배치와 색은 둘이 같다.

## 규칙

1. **한 장 그리고 멈춘다.** 1번이 [검사](#검사)를 통과하면 멈추고 보여 준다. 괜찮다는 답을 들은 다음에 2번으로 가고, 2번에서도 한 번 멈춘다.
2. **새 대화에서 시작한다.** 인물을 그리던 대화를 이어서 쓰지 않는다.
3. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드(Pillow, SVG, 캔버스, 글꼴)로 그리거나 참고 이미지를 오려 붙이지 않는다.
4. **나온 그림을 편집하지 않는다.** 마음에 안 들면 같은 참고 이미지와 프롬프트로 처음부터 새로 뽑고, 틀린 점은 프롬프트 끝에 한 문장만 덧붙인다. 늘이거나 줄이거나 덧칠하지 않는다.
5. 참고 이미지는 아래 표에 있는 것만, 적힌 순서대로 넣는다.
6. 한 장에 여섯 번까지 뽑아 본다. 그래도 통과하지 못하거나 사용 한도에 걸리면 멈추고, 어디까지 됐는지 보고한다.
7. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 1번: 스패너

| | 참고 이미지 (`assets/characters/v2/guide/`) | 여기서 가져올 것 |
|---|---|---|
| 첫째 | `spanner-shape.png` | **모양과 비율.** 곧은 자루, 머리와 자루와 고리의 크기. 이대로 따른다 |
| 둘째 | `spanner-look.png` | **칠하는 방법.** 쇠의 색, 굵고 부드러운 외곽선, 명암. 손과 옷은 그리지 않는다. 이 스패너는 머리가 크고 자루가 짧으니 비율은 따르지 않는다 |

```text
Paint ONE single object and nothing else: an ADJUSTABLE WRENCH of worn steel, for a hand-painted game picture. No hand, no person, no cloth, no second tool, no text.

The FIRST image is a grey sketch. It decides THE SHAPE AND THE PROPORTIONS, and they are the whole point of this picture. Follow it closely: the wrench stands exactly UPRIGHT, the jaws at the top, the ring at the bottom, seen flat from the front. The sketch is clumsy only in its shading; paint that properly.
The SECOND image shows HOW IT IS PAINTED: the colour of the steel, the thick, soft, dark outline, the gentle shading. Ignore the hand and the clothes in it, and do not copy the proportions of the wrench there: its head is too large and its handle too short.

THE HANDLE IS PERFECTLY STRAIGHT AND RIGID, forged from one bar: its left edge and its right edge are two straight lines from the ring up to the head. They are almost parallel; the handle only becomes a very little wider toward the head. No bend, no curve, no S-shape, no bulge, no waist. It is the same bar all the way, because a fist will cover its middle later and the parts above and below the fist must belong together.
THE PROPORTIONS, with the length from the middle of the ring to the tip of the upper jaw as 100: the head is 31 wide, the handle 12, the ring 16. The head is compact and grows out of the handle with a short, smooth flare on both sides.
THE HEAD: one fixed jaw, a strong hook, on the RIGHT; one smaller movable jaw on the LEFT; between them a clear opening that points UP. Below the jaws a small window with ONE ribbed adjusting screw in it.
THE HANDLE has one long, shallow, rounded groove down its middle, from below the head to above the ring, parallel to the edges.
THE RING: a plain round eye with a round hole. The background is seen through the hole.

STYLE: hand-painted, like the SECOND image. A dark, warm, rather thick outline that is a little softer and thinner inside. Muted, slightly warm grey steel. Gentle, gradual shading with a soft light from above and from the left: a pale edge along the left side of the handle, a darker right side. A few faint worn spots, nothing more. NOT crisp cel shading, not vector art, not glossy chrome, not 3D, not a photograph. No rust, no scratches across the handle, no engraving, no letters or numbers.

FRAMING: upright 2:3. The whole wrench is inside the picture and fills most of its height, with some empty background on every side.
BACKGROUND: flat pure green #00FF00, perfectly even. No shadow, no glow, no floor, no green reflections on the steel.
```

## 2번과 3번: 타이틀

글자는 이것뿐이다. 한 자라도 틀리면 다시 뽑는다.

> **2030 현대문학사 데이터 점령전**

| | 참고 이미지 (`assets/title/guide/`) | 여기서 가져올 것 |
|---|---|---|
| 첫째 | 2번은 `letters-a.png`, 3번은 `letters-b.png` | **글자, 굵기, 자리.** 한 자 한 자의 모양, 줄 나눔, 크기의 비율 |
| 둘째 | `look.png` | **색.** 금색 글자, 하늘색에서 파랑으로 변하는 2030. 작은 도트 그림을 확대한 것이니 **도트와 테두리는 따라 하지 않는다** |
| 셋째 | `place-wide.png` | **놓일 곳.** 이 화면 위쪽에 얹는다. 이 그림을 그리지는 않는다 |
| 넷째 (3번만) | `letters-b-thin.png` | **산하엽의 원래 모습.** 획의 꺾임과 말림, 붓이 지나간 느낌. **굵기는 따르지 않는다** |

### 공통

```text
Paint the TITLE LETTERING of a finished, commercial game: only letters and two small ornaments on an empty background. The game is about the archive of modern Korean literature in the year 2030, and two teams fight over it.

The FIRST image decides THE LETTERS AND THE LAYOUT: which characters stand there, how each one is built, the three lines, their sizes and places. Copy every character stroke by stroke. It is Korean Hangul; a single missing, added or merged stroke makes it a wrong word. In reading order:
- first line, small: the number 2030, then 현대문학사
- second line, very large: 데이터
- third line, very large: 점령전
The Hangul in parts:
- 현 (ㅎ ㅕ ㄴ) 대 (ㄷ ㅐ) 문 (ㅁ ㅜ ㄴ) 학 (ㅎ ㅏ ㄱ) 사 (ㅅ ㅏ)
- 데 (ㄷ ㅔ) 이 (ㅇ ㅣ) 터 (ㅌ ㅓ)
- 점 (ㅈ ㅓ ㅁ) 령 (ㄹ ㅕ ㅇ) 전 (ㅈ ㅓ ㄴ)
Every character appears exactly once. No other letters, no Latin text, no subtitle, no signature.
The SECOND image shows THE COLOURS only: old gold letters, and a 2030 that goes from bright cyan at the top to deep blue at the bottom. It is a tiny picture made large: do NOT copy its pixels, its steps or its frame.
The THIRD image shows WHERE THE TITLE WILL STAND: in the dark upper part of this hall. Do NOT paint the hall. The title has to belong there: the same mature, painted, cinematic look, old gold like the lamps, cyan like the light of the door.

THE LAYOUT, as in the FIRST image: the first line is small and holds 2030 and 현대문학사 side by side; below it, very large and heavy, 데이터 in the second line and 점령전 in the third. The six large characters are the title; they carry the weight of the whole picture. 2030 is cyan to blue; all Hangul is gold.
THE ORNAMENT: on the left and on the right of the first line one thin cyan circuit line where the FIRST image has a grey one, clean and crisp, not glowing. Nothing else.

THE LETTERFORMS come from the FIRST image: its kind of letter, its weight, its proportions. Draw them with more character than a font: a lettering artist has redrawn every character for this one title, and the six large ones belong together like one sign. All letters are upright and stand on straight lines. The counters stay open, the strokes inside one character stay clearly apart, so that it can still be read at the width of a phone.
THE GOLD: solid metal, like old type and the gilt lettering on the spine of a precious book. From the top pale gold, a soft light band across the middle, deep amber at the bottom. A thin bright bevel along the upper left edges, a darker one along the lower right. A few quiet marks of age that never break a stroke. Muted and dignified, not yellow, not candy, not cheap.
Around every letter runs one even, dark outline (a very dark blue-brown), wide enough to hold the letter on a busy background. The outlines of neighbouring letters may touch; the three LINES must not: between them there is clear, empty background all the way across.

STYLE: a hand-painted game logo with clean, finished edges. NOT pixel art, not a plain font with a gradient, not glossy plastic, not neon, not cartoonish, not 3D letters seen from an angle.

FRAMING: landscape 3:2. The lettering fills most of the width, with a little empty background on every side.
BACKGROUND: flat pure magenta #FF00FF, perfectly even. NO glow, NO light rays, NO drop shadow, NO smoke, NO sparks around the letters (the game adds its own light), no panel, no frame, no box. Nothing on the letters is magenta or pink.
```

### 2번에 덧붙일 것: `title-1a.png` (워헤이븐)

```text
THE KIND OF LETTER: tall, heavy, upright letters like the name of a war carved in stone. Massive stems of even width; every stem ends in short, sharp flares to both sides, like the serif of an inscription. ㅇ is a tall, upright ring with one small pointed spur on its left and one on its right. Keep all of this from the FIRST image.
You may cut the flares and the spurs a little longer and sharper, and let the ends of ㅈ and ㄹ run out into a point. Do not make the letters thinner, do not round them, do not add spikes, cracks or splinters.
```

### 3번에 덧붙일 것: `title-1b.png` (산하엽을 굵게)

이 장에는 넷째 참고 이미지 `letters-b-thin.png`를 함께 넣는다.

```text
THE KIND OF LETTER: these letters grow out of the Korean typeface Diphylleia (산하엽), an elegant book face with the movement of a brush. The FOURTH image shows that typeface as it is: look there how each stroke begins, turns and ends. It is far too thin for a title. The FIRST image is a rough enlargement of its weight: that heavy, at least.
Draw the HEAVY, BOLD version that this typeface never had. The vertical stems are thick and carry the letters, about as wide as in the FIRST image or a little wider; the horizontal strokes are clearly thinner than the stems but still strong. The six large characters look as weighty as the title of a big film. A thin, delicate or light result is wrong.
KEEP WHAT MAKES IT DIPHYLLEIA: the slanted, flag-like head at the top of every vertical stem; the open ㅇ whose stroke curls inward at the top like a petal and does not close as a plain ring; the lower strokes of ㄷ and ㅌ that swing upward to the right; the long sweeping legs of ㅈ; the ㄴ under 전 that runs out like a wave. The strokes swell and taper as if a broad brush had drawn them.
The FIRST image was thickened by a machine: its corners are blunt and some joints are lumpy. Do not copy that. Give every stroke a clean, sharp, deliberate beginning and end. Between the two stems of ㅔ and ㅐ and between ㅈ and ㅓ stays a clear gap.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutout.py assets/characters/v2/29-prop-spanner-9a.png
python3 scripts/characters/cutout.py assets/title/title-1a.png
python3 scripts/characters/cutout.py assets/title/title-1b.png
```

마지막 줄이 `PASS`여야 한다. 그다음 `output/work/character-look/`에 생기는 `check-….png`를 연다. 스패너는 **러다이트의 주먹에 끼운 모습**이, 타이틀은 **입장 화면에 얹은 모습**(왼쪽은 노트북, 오른쪽은 폰)이 나온다. 노트북에서는 둘째 줄과 셋째 줄을 나란히 붙여 쓴다.

**하나라도 어긋나면 다시 뽑는 것**

- [ ] 스패너: **자루가 자로 그은 듯 곧다.** 주먹 위와 아래로 나온 부분이 한 막대로 이어져 보인다.
- [ ] 스패너: **머리, 자루, 고리의 비율이 첫째 참고 이미지와 같다.** 머리만 커 보이지 않는다.
- [ ] 스패너: 주먹에 끼운 그림에서 인물과 **같은 사람이 그린 것처럼** 보인다. 선의 굵기와 명암이 튀지 않는다.
- [ ] 스패너: 하나뿐이다. 손, 그림자, 글자가 없다. 고리의 구멍으로 초록 배경이 보인다.
- [ ] 타이틀: **열한 글자와 2030이 정확하다.** 그림을 크게 확대해 첫째 참고 이미지와 한 자씩 견준다. `대`는 ㅐ, `데`는 ㅔ이고, `점`은 ㅁ, `전`은 ㄴ 받침이다. `령`에는 짧은 획이 둘 있다.
- [ ] 타이틀: 글자 말고는 양옆의 가는 선뿐이다. 다른 글자, 테두리, 판, 빛 번짐이 없다.
- [ ] 타이틀: 폰 화면에서 획이 뭉치지 않고 한눈에 읽힌다.
- [ ] 타이틀 2번: 글자가 첫째 참고 이미지만큼 굵고, 기둥 끝이 좌우로 짧게 벌어진다. 가시나 금이 붙지 않았다.
- [ ] 타이틀 3번: **첫째 참고 이미지만큼 굵거나 더 굵다.** 그러면서 안으로 말린 ㅇ, 비스듬한 기둥 머리, 물결치는 `전`의 ㄴ이 남아 산하엽으로 보인다.
- [ ] 타이틀: 금색이 차분하다. 누런 형광색이나 번쩍이는 플라스틱처럼 보이지 않는다.

## 보고

남긴 그림의 이름, 장마다 검사 도구의 마지막 줄, 마음에 걸리는 점을 한 줄씩 적는다.
