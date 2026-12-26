# 기록 오염 창의 그림 일곱 장 (Codex용)

> **1·3·5번은 `docs/archive/art-orders/ART-ORDER-CONTAM-2.md`로 다시 그린다 (2026-12-26).** 손과 소품을 화면의 정해진 자리에 넣으라는 규격 때문에 몸의 비율이 무너졌다. 2·4·6·7번은 나온 그림을 쓴다.

오염 경보가 울리면 러다이트는 가짜 기록을 심고, 보존관은 그것을 찾아 바로잡는다. 그 창의 왼쪽에 서는 인물을 그린다. 지금은 침입 컷에 쓰던 그림을 빌려 쓰고 있다. 오른쪽에는 변조된 기록이 떠 있으므로 **인물은 모두 오른쪽을 본다.** 마지막 한 장은 침입 성공 컷의 책을 태블릿으로 바꾸는 것이다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 나오는 때 | 한눈에 보일 것 |
|---|---|---|---|---|
| 1 | `42-guardian-cut-taint-a.png` | 보존관 | 창이 열렸을 때 (기록 정화) | 태블릿을 들고 가짜 항목을 **손가락으로 정확히 가리킴**. "여기." |
| 2 | `43-luddite-cut-taint-a.png` | 러다이트 | 창이 열렸을 때 (미끼 심기) | 낡은 기록지에 **굵은 빨간 마커로 줄을 그으며** 씨익 |
| 3 | `44-guardian-cut-taintwon-a.png` | 보존관 | 정화 성공 | **체크 표시가 뜬 태블릿 화면**을 신분증처럼 들어 보이며 아주 작게 웃음 |
| 4 | `45-guardian-cut-taintlost-a.png` | 보존관 | 정화 실패 | 태블릿을 두 손으로 움켜쥐고 **믿을 수 없다는 듯 화면을 노려봄** |
| 5 | `46-luddite-cut-taintwon-a.png` | 러다이트 | 미끼 성공 | 위조한 기록지를 두 손가락에 끼워 **카드처럼 날리기 직전** |
| 6 | `47-luddite-cut-taintlost-a.png` | 러다이트 | 미끼 실패 | "아차, 진짜를 적었네." **이마를 탁 치고** 종이를 구김 |
| 7 | `28-guardian-cut-win-2.png` | 보존관 | 침입 성공 컷 (지금은 책을 들고 있음) | **태블릿을 어깨에 얹고** 담담하게 웃음 |

**1번과 2번을 그린 다음 멈추고 보여 준다.** 좋다고 하면 3번부터 이어서 그린다.

## 가장 중요한 규칙

1. **그림 하나마다 처음부터 새로 뽑는다.** 나온 그림을 다시 넣어 편집하지 않는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알린다.
2. **보존관은 약간 예민한 소년이다.** 단발 때문에 가만히 있어도 여자로 보이므로 얼굴과 몸과 자세는 소년이어야 한다. 허리를 잘록하게 하거나 몸을 비틀지 않고, 그렇다고 덩치를 키우지도 않는다.
3. **보존관은 HUMAN이 지급한 태블릿을 쓴다.** 책은 나오지 않는다.
4. **이야기는 그림의 위쪽 3분의 2에서 끝난다.** 아래쪽은 화면에서 어둡게 사라진다. 손과 소품이 허리께에 있으면 보이지 않는다.
5. **뒤집지 않는다.** 러다이트의 빨간 끈은 언제나 그림의 오른쪽 어깨에서 왼쪽 아래로 내려간다. 문양도 참고 이미지의 방향 그대로다.
6. **문양은 로고 그대로다.** 새로 꾸미지 않는다. 다른 것은 다 좋은데 문양만 어긋났다면 **다시 뽑지 말고** 어느 문양인지 보고한다. 우리가 로고 파일(`assets/concept/logos/`)을 그 자리에 얹는다.
7. 예전 컷(`23-…`부터 `33-…`)과 결과 그림(`34-…`부터 `41-…`)을 참고 이미지로 넣지 않는다. 예전 자세와 표정이 따라온다.
8. **한 장에 세 번까지만 뽑는다.** 처음 나온 그림이 통과하면 거기서 끝내고 더 뽑지 않는다. 세 번 안에 통과하지 못하면 가장 나은 것을 저장하고, 무엇이 어긋났는지 보고한 뒤 다음 장으로 넘어간다.

## 참고 이미지

이 순서로 세 장을 넣는다. 모두 `assets/characters/v2/guide/` 아래에 있다.

| | 보존관 (1, 3, 4, 7번) | 러다이트 (2, 5, 6번) |
|---|---|---|
| 첫째 (**인물, 화풍, 옷, 몸집, 머리의 크기**: 원화의 정면을 확대한 것) | `cutin-guardian.png` | `cutin-luddite.png` |
| 둘째 (머리카락과 얼굴을 **마무리하는 정도**) | `hair-guardian-2.png` | `hair-luddite.png` |
| 셋째 | `props-guardian.png` (왼쪽은 **문양의 원본인 로고**, 오른쪽은 **태블릿**과 소매 끝의 두 줄) | `props-luddite.png` (왼쪽에 있는 **소매의 문양**. 스패너는 그리지 않는다) |

## 그 밖의 규칙

- `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드로 그리거나 기존 그림을 오려 붙이지 않는다.
- **가로로 긴 3:2**(1536×1024)로 만든다.
- 프롬프트는 **공통**, 그 인물의 **인물**, 그 장의 **장면**을 이어 붙여 쓴다. 한 번에 한 장씩 만든다.
- 그림을 늘이거나 줄이거나 덧칠하지 않는다.
- 사용 한도에 걸리면 다른 방법으로 때우지 말고 멈춘다. 어디까지 됐는지 보고한다.
- PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Draw ONE character for a window of a game. The character stands at the left edge of the screen, and to the RIGHT of it the player sees a record of the archive with one forged entry. The picture is looked at for up to a minute. It must read at a glance, even as a small shape: one clear emotion, one clear gesture of the whole upper body.

The FIRST image is the approved original drawing of the character, enlarged. It decides WHO this is, HOW IT IS PAINTED, the clothes, the slim build and HOW LARGE the head is in the picture. It is blurry only because it was enlarged: keep its softness, not its blur. It is a reference drawing: do NOT take over its limply hanging arms or its empty expression.
The SECOND image is the head of the same character from a finished picture. It shows only how finely the hair and the face are finished: hair of many narrow strands within one closed outline. Do NOT copy its expression or the direction of its look.

BUILD: slender and light, as in the FIRST image, with thin arms. A closed fist is only one third as high as the head with its hair, a sleeve with the forearm in it no thicker than two fifths of the head. The cloth lies close to the arms and the body; nothing is padded, puffed up or bulky.

BODY LANGUAGE: neither girlish nor macho. The posture must NOT be cute, coy or graceful. No head leaning on something, no hug, no hands or fists at the cheeks, the chin or the mouth, no shoulders drawn in to look small, no body twisted at the waist, no elbows pressed together, no pout.
The gesture has real strength in it: the muscles are tense where the scene says so, the outline has corners as well as curves. Lively, not a doll and not a pose for a photograph.

STYLE, as in the FIRST image:
- The dark outline is rather thick and soft, strongest around the silhouette, and its width varies. Few lines inside the clothes. No thin, even, vector-like lines.
- The shading is painted: gentle, gradual transitions, muted colours, low contrast. The shine on the hair is a soft, broken band, not hard white-edged streaks.
- The clothes are large, quiet areas with only a few soft folds. No hard-edged, triangular shadows.
- NOT crisp cel shading, NOT a screenshot from a TV anime, not vector art, not glossy, not 3D. It is a finished, detailed painting all the same: soft, but not blurred.

NEVER: blush or coloured cheeks (the skin is one even, pale tone), hatching or small lines on the cheeks or nose, eyelashes or lash tips, a fang or pointed tooth, make-up, jewellery, tears, sweat drops, blood, wounds. A closed eye is ONE clean, curved line.
No more than two hands, each with five fingers.

FRAMING: landscape 3:2, the character from the chest up, near the middle, as in the FIRST image. The head with its hair is about two fifths of the height of the picture. The figure is cut off ONLY by the bottom edge. Hair, elbows, hands and props stay completely inside the picture, with empty green above, on the left and on the right.
THE LOWEST THIRD OF THE PICTURE FADES INTO THE DARK. The face, the hands and the prop that tell the story must be in the UPPER TWO THIRDS: beside the head, at the shoulders or at the collar, not at the belt. They never cover the eyes or the mouth, and they touch the figure: nothing floats loose.

"LEFT" and "RIGHT" always mean the sides of the PICTURE, not of the character.
BACKGROUND: flat pure green #00FF00, perfectly even; no green on the character. No confetti, no sparks, no glow, no speed lines, no shadow on the ground, no text, no frame, no watermark.
```

## 인물: 보존관 (1, 3, 4, 7번)

```text
WHO: a slim boy in the late teens whose hair happens to be chin-length. The haircut alone makes people take him for a girl, so NOTHING ELSE may point that way: face, body and stance are those of a boy. He is the sensitive, highly strung kind: exact, guarded, a light sleeper, quickly annoyed. Fine-boned and a little gaunt. NOT burly, broad, athletic or tough, not an adult man, not a child, not a dashing hero.
FACE, as in the FIRST image: narrow, with flat cheeks and a small, clean-cut chin; thin, nearly straight eyebrows close to the eyes; tired grey-violet eyes with low upper lids; a small, straight nose; the mouth a thin line without lips. No big sparkling eyes, nothing pretty or sweet.
BODY, as in the FIRST image: straight up and down like a narrow board. The outline runs in ONE STRAIGHT LINE from the armpit down to the bottom edge of the picture. The waist is NOT drawn in, there is NO hourglass, the chest is flat. The shoulders are narrow, straight and bony; the hands plain and bony, the fingers kept together, never spread daintily.
STANCE: the shoulders and the hips face the SAME way, one straight above the other. No twist, no S-curve.
HAIR: a short, smooth, dark blue-violet bob that ends at the jaw, with a soft fringe; its outline is ONE closed, rounded shape made of many narrow strands.
CLOTHES, exactly as in the FIRST image: a long, straight navy coat, cut for a boy. It has cream trim along the lapels, on the shoulder straps and down the front edges; under it a dark grey waistcoat, a white shirt collar and a small dark tie. Each cuff has exactly TWO cream bands, a narrow one on the side of the elbow and a broad one on the side of the hand, and a little of the white shirt cuff shows. The emblem on the LEFT of the THIRD image is the official logo. It sits on both upper arms in cream, exactly this shape, turning with the arm. Do not redesign or simplify it.
On the RIGHT side of the chest sits a round cream badge, from which ONE plain white ID card hangs on a short dark cord; it shows only a grey square, no text, no face. Where an arm or a prop lies in front of it, it is simply hidden: never move it to another place, never draw a second one.
```

## 인물: 러다이트 (2, 5, 6번)

```text
WHO: a slim student in the late teens who reads as a girl with short hair, cool and a little tomboyish: soft cheeks, a short lower face, a small chin, large eyes, thin eyebrows, a tiny nose, a slim neck, slender hands. Not a child, not chibi, not an adult man. Narrow, softly sloping shoulders.
HAIR: short, tousled, wavy dark brown hair; its outline is ONE round, fluffy shape broken by many small curls with thin tips, and two thin, looped strands stand up on the crown. Reddish brown eyes.
CLOTHES, exactly as in the FIRST image: a long, hooded charcoal grey coat of thin, soft cloth, neutral grey, never near-black, closed with a pale zip up to a dark high collar; patch pockets, a light ash grey panel on each shoulder, plain dark cuffs, dark grey trousers. The hood is DOWN: it lies in soft folds around the neck and shows its bright red lining.
A bright red strap with steel buckles ALWAYS runs from the shoulder on the RIGHT side down across the chest to the hip on the LEFT. The emblem on the left of the THIRD image, in bright red and without its black background, sits on both upper sleeves, undistorted, turning with the arm. The spanner in the THIRD image does not belong to this picture.
```

## 장면 1: `42-guardian-cut-taint-a.png`

```text
THE MOMENT: an inspector reads a record and stops. One entry is false. Nobody else has noticed.
THE POSE: the body is turned a little to the RIGHT and leans a hand's breadth toward the record there, as if to see it better. The head is level and turned three quarters to the RIGHT. The shoulders are square. Alert, like somebody who has just heard a wrong note.
THE HANDS: the arm on the RIGHT side is raised, the elbow bent and close to the body, the forearm slanting up to the RIGHT; the index finger points to the RIGHT at the false entry, at the height of the chin, straight and firm, the other fingers closed. "This one." The whole hand is inside the picture, with green around it. The hand on the LEFT side holds the tablet upright in front of the shoulder on the LEFT, its lower edge in the palm, the fingers around the outer edge from behind; its flat BACK is turned to the viewer, its top edge reaches the height of the chin. It covers neither the face nor the tie.
THE PROP: ONE tablet computer, the one on the RIGHT of the THIRD image, standard equipment issued by the employer: a flat, rectangular slab with rounded corners, about as high as the face from the fringe to the chin and two thirds as wide, no thicker than a finger. The back is matt, dark slate grey with a slim cream edge and a plain cream piece at each corner; in the middle sits the same logo as on the sleeves. No camera, no lettering, no keyboard, no pen, no cable. The screen cannot be seen and does not glow.
THE FACE: BOTH eyes are open and fixed on the RIGHT, narrowed a little; the thin eyebrows are drawn together with one short, clean crease between them; the mouth is a thin, closed line. Suspicious, exact, a little offended by the sloppy forgery. Not shouting, not furious, not a battle pose.
```

## 장면 2: `43-luddite-cut-taint-a.png`

```text
THE MOMENT: a real record is about to become a false one, and somebody is having a very good time.
THE POSE: the body is turned a little to the RIGHT, one shoulder in front, the head low between the shoulders and tilted a little, like somebody up to no good. Quick and sly, full of energy.
THE HANDS: the hand on the LEFT side holds the sheet of paper up in front of the shoulder on the LEFT, beside the face and turned to the viewer, pinched at its lower corner. The other hand comes across from the RIGHT, the elbow raised and pointing to the RIGHT, and holds a thick marker pen in the fist like a chisel; its tip is pressed to the paper at the end of ONE thick, bright red stroke that crosses the lines on it. Both hands are at the height of the collar and the chin and cover neither the eyes nor the mouth.
THE PROPS: ONE old, yellowed sheet of paper, folded once and a little worn at the edges, about as high as the face. On it only a few faint grey lines, no readable writing, and the red stroke. ONE short, thick marker pen, plain dark grey with a broad red tip, no cap, no lettering. No spanner.
THE FACE: turned three quarters to the RIGHT. BOTH eyes are open and look to the RIGHT out of their corners, bright with mischief: who is going to fall for this? One thin eyebrow is raised. The mouth is a broad, lopsided grin with closed lips. Cheeky, not evil, not sweet, no wink, no tongue.
```

## 장면 3: `44-guardian-cut-taintwon-a.png`

```text
THE MOMENT: the forged entry is gone, the record is right again. Case closed.
THE POSE: upright and calm, the body turned a little to the RIGHT, the shoulders square and level, the chin slightly up. The head is level.
THE HANDS: the hand on the LEFT side holds the tablet up beside the head on the LEFT, the way an inspector shows an official pass: the elbow is bent and close to the body, the fingers lie behind it, the thumb in front along the lower edge. Its SCREEN is turned to the viewer. It stands clear of the hair, with a little green in between. The other arm, on the RIGHT side, hangs straight down, its hand out of the picture.
THE PROP: ONE tablet computer, the one on the RIGHT of the THIRD image, standard equipment issued by the employer: a flat, rectangular slab with rounded corners, about as high as the face from the fringe to the chin and two thirds as wide, no thicker than a finger. The back is matt, dark slate grey with a slim cream edge and a plain cream piece at each corner; in the middle sits the same logo as on the sleeves. No camera, no lettering, no keyboard, no pen, no cable. This time the front is seen: a slim, dark frame and a dark navy screen with ONE large, plain, cream-white check mark in the middle and nothing else, no letters, no numbers, no glow.
THE FACE: turned slightly to the RIGHT. BOTH eyes are open and look to the RIGHT, awake and clear, the upper eyelids low as always; one corner of the mouth goes up in a small, dry, satisfied smile, the lips closed. "As it should be." Proud of clean work. Not a broad grin, not a charming or sweet smile, no wink.
```

## 장면 4: `45-guardian-cut-taintlost-a.png`

```text
THE MOMENT: the answer was wrong. Checked twice, and still wrong. That does not happen to him.
THE POSE: the body is turned a little to the RIGHT and bent forward over the tablet, the shoulders pulled up and tense, the neck short. A few strands of the smooth hair have come out of place, but the outline stays closed.
THE HANDS: both hands grip the tablet by its two side edges, upright in front of the collar, the fingers behind it, the thumbs in front, so hard that the knuckles stand out; both elbows stick out a little, with green between the arms and the body. The flat BACK of the tablet is turned to the viewer; its top edge is just below the chin and covers neither the mouth nor the chin. The tie and the round badge are partly hidden.
THE PROP: ONE tablet computer, the one on the RIGHT of the THIRD image, standard equipment issued by the employer: a flat, rectangular slab with rounded corners, about as high as the face from the fringe to the chin and two thirds as wide, no thicker than a finger. The back is matt, dark slate grey with a slim cream edge and a plain cream piece at each corner; in the middle sits the same logo as on the sleeves. No camera, no lettering, no keyboard, no pen, no cable. The screen cannot be seen and throws no light on the face.
THE FACE: bowed a little and turned slightly to the RIGHT. BOTH eyes are open wide and stare down at the screen; the thin eyebrows are pulled up in the middle and together; the mouth is open a little and crooked, with one plain, even row of upper teeth. Disbelief and wounded pride, a bit comical. Not crying, not in pain, not frightened, no blush.
```

## 장면 5: `46-luddite-cut-taintwon-a.png`

```text
THE MOMENT: the false record is on its way, and nobody will notice.
THE POSE: the whole upper body swings to the RIGHT in one loose, fast movement, as at the end of dealing a card: the shoulder on the RIGHT side is in front, the head follows. The hair and the hood swing a little to the LEFT.
THE HANDS: the arm on the RIGHT side is stretched out to the RIGHT, slightly bent, at the height of the shoulder; its hand holds the folded sheet of paper by one corner between the index and the middle finger, like a playing card about to be flicked away. The paper is completely inside the picture and still between the fingers. The hand on the LEFT side is a loose fist at the height of the collar, the elbow drawn back to the LEFT.
THE PROP: ONE old, yellowed sheet of paper, folded once and a little worn at the edges, about as high as the face. On it only a few faint grey lines, no readable writing; ONE thick, bright red stroke crosses them. No pen, no spanner.
THE FACE: turned three quarters to the RIGHT. BOTH eyes are open and look along the arm to the RIGHT; the thin eyebrows are raised; a short, bright laugh, the mouth open, but small, with one plain, even row of upper teeth. Cheeky and free, happy rather than mean. No wink, no tongue.
```

## 장면 6: `47-luddite-cut-taintlost-a.png`

공통 글은 손으로 머리를 짚는 자세를 막는다. **이 장만 예외다.**

```text
THE MOMENT: oh no. That was the REAL one. In the hurry the truth has been written down.
THE POSE: the body faces the viewer, turned a little to the RIGHT, the shoulders pulled up, the head thrown back a little to the LEFT by the slap of the hand.
THE HANDS: the palm of the hand on the LEFT side has just landed on the forehead with a smack and pushes the curls up; the fingers point up into the hair. It covers NEITHER eye. The elbow sticks out to the LEFT, with green between the arm and the head. In this one scene a hand may touch the head: it is a slap, not a graceful gesture. The other hand, on the RIGHT side, crushes the sheet of paper in its fist beside the collar; the crumpled paper sticks out above and below the fist.
THE PROP: ONE old, yellowed sheet of paper, crumpled, with a few faint grey lines and a piece of ONE thick, bright red stroke. No pen, no spanner.
THE FACE: BOTH eyes are open and roll up to the RIGHT; the thin eyebrows are bent up in the middle; the mouth is wide and crooked, the teeth pressed together in one plain, even row. "How stupid can you be!" Annoyed with oneself and funny. Not sad, not in pain, not furious.
```

## 장면 7: `28-guardian-cut-win-2.png`

```text
THE MOMENT: the tired temporary worker has brought a record back from the other side, and is allowed to be proud for once.
THE POSE: the body is turned three quarters toward the RIGHT, upright and loose, the shoulders square; the head is level, the eyes look to the RIGHT.
THE HANDS: the hand on the LEFT side rests the tablet flat against the shoulder of that side, as others would shoulder a tool: the forearm goes straight up, the fingers hold the lower edge from the front, the upper end stands beside the hair, with a little green in between. Its flat BACK is turned to the viewer. The ID card hangs quietly from the badge. The other arm hangs down, its hand out of the picture.
THE PROP: ONE tablet computer, the one on the RIGHT of the THIRD image, standard equipment issued by the employer: a flat, rectangular slab with rounded corners, about as high as the face from the fringe to the chin and two thirds as wide, no thicker than a finger. The back is matt, dark slate grey with a slim cream edge and a plain cream piece at each corner; in the middle sits the same logo as on the sleeves. No camera, no lettering, no keyboard, no pen, no cable. The screen cannot be seen and does not glow. There is NO book in this picture.
THE FACE: the upper eyelids are half lowered, but the eyes are awake; one corner of the mouth goes up in a small, dry, satisfied smile, the lips closed. Quiet triumph, not a grin, not a sweet or charming smile.
```

## 검사

프로젝트 폴더에서 돌린다. 마지막 줄이 `PASS`여야 한다.

```sh
python3 scripts/characters/cutin.py assets/characters/v2/42-guardian-cut-taint-a.png
```

나머지는 눈으로 본다. `output/work/character-look/check-…-face.png`는 원화(왼쪽)와 나란히 놓은 것이다. 함께 나오는 게임 화면 미리보기는 컷이 지나가는 모습이라 이 창의 모습과는 다르다. 손과 소품이 잘리지 않는지만 본다.

- [ ] 원화와 같은 사람이고, 머리의 크기가 원화와 비슷하다.
- [ ] 보존관: 어깨 아래의 선이 곧고 몸을 비틀지 않았다. 예쁜 표정이나 섬세하게 벌린 손가락이 없다.
- [ ] 보존관의 문양이 로고와 같다. 소매와 태블릿을 확대해서 견준다. 어긋난 것이 이것뿐이면 다시 뽑지 않는다(규칙 6).
- [ ] 러다이트의 빨간 끈이 그림의 오른쪽 어깨에서 왼쪽 아래로 내려간다. 후드는 내려가 있다.
- [ ] 손과 소품이 위쪽 3분의 2에 다 들어 있고 눈과 입을 가리지 않는다. 손은 두 개까지, 손가락은 다섯 개다.
- [ ] 종이와 화면에 읽을 수 있는 글자가 없다.
- [ ] 홍조, 볼의 빗금, 속눈썹, 송곳니가 없다. 배경은 단색 초록이다.

## 보고

그린 그림, 검사 도구의 마지막 결과, 몇 번 만에 나왔는지, 마음에 걸리는 점을 알려 준다.
