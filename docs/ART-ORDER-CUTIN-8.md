# 방해 컷 두 장: 몸집만 줄이기 (Codex용)

> **다 그렸다. 이 주문서로는 더 그리지 않는다.** 두 장 모두 `8a`로 정했다. 러다이트의 스패너만 [따로 다시 그린다](ART-ORDER-SPANNER-TITLE.md).

[일곱째 주문서](ART-ORDER-CUTIN-7.md)로 나온 그림은 **거의 다 좋았다.** 선생님이 두 장 모두 `7c`를 골랐다. 얼굴, 머리, 자세, 바리케이드, 스패너는 그대로 간다. **고칠 것은 하나, 몸집이다.** 일곱째 주문서 대신 이것만 따른다.

| | 7c에서 틀린 것 | 이번에 |
|---|---|---|
| 1 | **주먹이 너무 크다.** 머리와 견주면 원화의 손보다 보존관은 3분의 1, 러다이트는 절반이나 크다 | 주먹의 높이는 머리 높이의 **3분의 1** |
| 2 | **소매가 부풀었다.** 팔꿈치가 풍선처럼 둥글고 팔뚝이 굵다 | 소매가 가는 팔에 붙는다. 팔뚝의 굵기는 머리 높이의 **5분의 2** |
| 3 | **어깨와 등이 넓어** 덩치 큰 사람으로 보인다 | 어깨가 좁고 등이 얇은 **날씬한** 사람 |
| 4 | 보존관의 볼이 살짝 붉다 | 볼에 붉은 기가 없다 |

원인은 일곱째 밑그림이었다. 몸이 크게 그려져 있었고, 그림은 그것을 충실히 따랐다. 그래서 밑그림을 날씬하게 새로 만들었다. **새 밑그림의 몸 굵기를 그대로 따르면 된다.**

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 게임에서 나오는 때 | 한눈에 보일 것 |
|---|---|---|---|---|
| 1 | `30-guardian-cut-sabotage-8a.png`, `8b` | 보존관 | 상대 통로를 막을 때 | 날렵한 몸을 앞으로 기울이며 두꺼운 바리케이드의 잠금 레버를 한 손으로 밀어 **철컥 잠금** |
| 2 | `29-luddite-cut-sabotage-8a.png`, `8b` | 러다이트 | 상대 단말기를 부술 때 | 가는 팔을 가슴 앞으로 접어 스패너를 반대쪽 어깨까지 당김. 팔꿈치가 상대를 겨눔, **휘두르기 직전** |

두 장 모두 **얼굴이 완전한 옆모습**이고 오른쪽을 본다. 보존관은 몸도 옆모습이다. 러다이트는 **몸통은 이쪽을 향하고 얼굴만** 오른쪽으로 돌린다.

## 가장 중요한 규칙

1. **한 장 그리고 멈춘다.** 1번의 `8a`가 [검사](#검사)를 통과하면 거기서 멈추고 보여 준다. 괜찮다는 답을 들은 다음에 `8b`와 2번으로 간다. 2번도 `8a`에서 한 번 멈춘다.
2. **새 대화에서 시작한다.** 앞서 29번이나 30번을 그리던 대화를 이어서 쓰지 않는다. 큰 몸집이 다시 따라온다.
3. **`29-…`와 `30-…`로 시작하는 예전 그림은 열어 보지도, 참고 이미지로 넣지도 않는다.** 마음에 든 `7c`도 마찬가지다. 통째로 넣으면 큰 주먹과 부푼 소매까지 따라온다. 필요한 머리는 따로 잘라 두었다(둘째 참고 이미지).
4. **나온 그림을 편집하지 않는다.** 마음에 안 들면 아래의 참고 이미지와 프롬프트로 처음부터 새로 뽑는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알린다. 방금 나온 그림을 다시 넣지 않는다.
5. **뻣뻣해도, 부해 보여도 실패다.** 힘은 큰 몸이나 두꺼운 옷이 아니라 **기울기와 굽힌 팔, 등에서 머리까지 이어지는 선**에서 나온다. 가벼운 사람이 빠르게 움직이는 느낌이다.
6. 한 장에 여섯 번까지 뽑아 본다. 그래도 통과하지 못하면 멈추고 무엇이 어긋났는지 보고한다.

## 참고 이미지

한 장을 만들 때 이 순서로 **다섯 장만** 넣는다. 모두 `assets/` 아래에 있다.

| | 1번 (보존관) | 2번 (러다이트) |
|---|---|---|
| 첫째 (**얼굴, 머리, 화풍**: 원화의 옆모습을 확대한 것) | `characters/v2/guide/cutin-guardian-side.png` | `characters/v2/guide/cutin-luddite-side.png` |
| 둘째 (**확정된 머리**: 선생님이 고른 `7c`의 머리만 자른 것. 얼굴, 표정, 기울기, 머리카락을 이대로) | `characters/v2/guide/head-guardian.png` | `characters/v2/guide/head-luddite.png` |
| 셋째 (옷) | `characters/v2/guide/clothes-guardian.png` | `characters/v2/02-luddite-model.png` |
| 넷째 | `map/barricade.png` (**게임의 바리케이드**) | `characters/v2/guide/props-luddite.png` (소매의 문양과 **스패너**) |
| 다섯째 (**자리와 몸의 굵기**: 새로 만든 회색 밑그림) | `characters/v2/guide/pose-guardian-slim.png` | `characters/v2/guide/pose-luddite-slim.png` |

보존관의 옷은 꼭 `guide/clothes-guardian.png`를 쓴다. `01-guardian-model.png`의 옆모습에는 사원증이 잘못 그려져 있다.

`guide/pose-guardian-lock.png`와 `guide/pose-luddite-spanner.png`는 몸이 크게 그려진 예전 밑그림이니 쓰지 않는다.

**화풍과 몸집의 기준은 언제나 첫째, 원화다.** 흐릿한 것은 확대했기 때문이니 흐림까지 따라 하지는 않는다.

## 그 밖의 규칙

- `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드(Pillow, SVG, 캔버스 등)로 그리거나 기존 그림을 오려 붙이지 않는다.
- **가로로 긴 3:2**(1536×1024)로 만든다.
- 프롬프트는 **공통**, 그 인물의 **인물**, 그 장의 **장면**을 이어 붙여 쓴다. 한 번에 한 장씩 만든다.
- 그림을 늘이거나 줄이거나 덧칠하지 않는다. 좌우를 뒤집지 않는다.
- 사용 한도에 걸리면 다른 방법으로 때우지 말고 멈춘다. 어디까지 됐는지 보고한다.
- PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Draw ONE character for a game cut-in: at the moment of a special move this picture rushes across the screen for one second. It must read at a glance: one clear face, one clear emotion, one clear gesture.

The FIRST image is the approved original drawing of the character, enlarged. It decides WHO this is and HOW IT IS PAINTED: the face (its shape, the eye, the thin eyebrow, the tiny nose, the small mouth), the shape of the hair, the cut of the coat, the colours and the soft, hand-painted look. It is blurry only because it was enlarged: keep its softness, not its blur.
The SECOND image is THE APPROVED HEAD for exactly this picture. Repeat it as it is: the same face, the same expression, the same turn and tilt, the same hair, the same soft lines. No body is shown there, because the body still has to be drawn, and slimmer than before.
The THIRD image shows the clothes.
The FIFTH image is a rough grey sketch. It decides the layout: where the head, the body, the arm, the hand and the prop are, how large they are, and HOW SLIM the body, the sleeve and the fist are. Never make the body, the sleeve or the fist wider than in this sketch. It is clumsy on purpose: draw everything properly, in the colours and the style of the FIRST image.

WHO: a slim student in the late teens who reads as a girl with short hair, cool and a little tomboyish: soft cheeks, a short lower face, a small chin, a slim neck, slender hands. Not a child, not chibi, not an adult man.

THE BUILD, the most important point of this picture: a SLENDER, light, quick person. Narrow, softly sloping shoulders, a flat back, a slim waist, thin arms, a small hand. Measured against the head, from the top of the hair to the chin:
- the closed fist is only ONE THIRD of the head high, clearly smaller than the face;
- the forearm in its sleeve is no thicker than TWO FIFTHS of the head, the wrist about a quarter;
- the elbow is a clear, rather pointed bend, not a round balloon.
The cloth is thin and lies CLOSE to the arm and the body. Nothing is padded, puffed up, inflated or baggy. The head looks a little large for the slight body, as in the FIRST image. NOT broad, NOT bulky, NOT muscular, not a heavy coat full of air.

THE HEAD IS IN FULL PROFILE, exactly as in the FIRST image: the character looks at the RIGHT edge of the picture. Only ONE eye, ONE ear and ONE side of the face can be seen. THE FACE IS THE PROFILE OF THE FIRST IMAGE: the same soft forehead under the fringe, the same small, slightly turned-up nose, the same small lips and short, round little chin, the same large eye. Do not make the nose, the chin or the jaw longer or sharper, do not make the character older.

MOTION, as important as the face: this is one frame out of the middle of a fast, powerful move. NOT a portrait, NOT someone standing and holding a thing, NOT a stiff doll. The force comes from THE BODY AND THE ARM, not from flying hair or cloth.
- ONE flowing curve runs through the whole figure, from the hip through the back and the neck to the head. The spine is never a straight upright column.
- The shoulders are tilted and at different heights; the head is pushed forward, ahead of the chest.
- The elbow is bent and loaded, the wrist cocked, the small fist really squeezes. No arm like a straight tube.
- The sleeve follows the thin arm inside it: long, quiet lines from the shoulder to the elbow and from the elbow to the wrist, and only two or three short folds in the bend.
- The FIRST and THIRD images stand still because they are reference drawings. Take the face, the hair and the clothes from them, NEVER their posture.
All motion is in the pose: no speed lines, no blur, no effects.

STYLE, as in the FIRST image:
- The dark outline is rather thick and soft, strongest around the silhouette, and its width varies. Few lines inside the clothes. No thin, even, vector-like lines.
- The shading is painted: gentle, gradual transitions, muted colours, low contrast. The shine on the hair is a soft, broken band, not hard white-edged streaks.
- The clothes are large, quiet areas with only a few soft folds. No hard-edged, triangular shadows.
- NOT crisp cel shading, NOT a screenshot from a TV anime, not vector art, not glossy, not 3D. It is a finished, detailed painting all the same: soft, but not blurred.

NEVER: blush or coloured cheeks (the skin is one even, pale tone, no pink on the cheek, the nose or the knuckles), hatching or small lines on the cheeks or nose, eyelashes or lash tips, a fang or pointed tooth, make-up, an earring or any jewellery, tears, sweat drops, blood, wounds.

THE HAND: EXACTLY ONE hand can be seen, holding ONE prop. Never add a second hand. We see THE BACK OF THIS HAND: one small, slender closed fist, the smooth back of the hand toward us, no veins and no bones standing out, the row of knuckles along its far edge, the fingers bending around the prop and disappearing behind it. No fingernails, no palm, five fingers in all.

FRAMING: landscape 3:2, the character from the chest up. The hair begins just below the upper edge. The picture is cut off ONLY by the bottom edge. Hair, hand and prop stay completely inside the picture, with empty green above, on the left and on the right.
THE GAME HIDES THE LOWEST THIRD OF THE PICTURE. The hand and the prop, everything that tells the story, must be in the UPPER TWO THIRDS. They never cover the eye or the mouth. Nothing floats loose.

"LEFT" and "RIGHT" always mean the sides of the PICTURE, not of the character.
BACKGROUND: flat pure green #00FF00, perfectly even; no green on the character. No band, no speed lines, no sparks, no glow, no shadow on the ground, no text, no frame, no watermark.
```

## 인물: 보존관

```text
HAIR, exactly as in the FIRST and the SECOND image: a short, smooth, dark blue-violet bob that ends at the jaw, with a soft fringe. Its outline is ONE closed, rounded shape, like a bell that hugs the head. Inside that shape it is made of MANY NARROW STRANDS lying close side by side, all following the curve of the head from the crown down, separated by soft lines of different lengths. Only at the very bottom does it break up into many small, fine, uneven tips that curl slightly inward.
In motion the bob stays this one shape and only swings back a little as a whole: the fine tips at the nape lift to the LEFT by about the width of the ear, not more. There are NO separate tails, horns, flames or thick hooked lumps behind the head, and no strand is longer than the bob.

COAT, exactly as in the FIRST and the THIRD image: a tailored navy uniform coat, belted at a slim waist, in the clear, slightly warm navy blue of the FIRST image, not grey. From the collar to the belt it lies close to the narrow body like a fitted jacket. The line of the back is therefore ONE smooth, clean curve from the collar down to the bottom edge of the picture. The wide skirt of the coat only begins below the belt, outside this picture. NO cape, NO cloak, no flap and no hem behind the back.
A navy collar with a thin cream edge, a white shirt collar and a bit of a dark tie at the throat, a small shoulder strap with two cream lines. The front edge of the coat has a thin cream line; the chest is otherwise plain navy cloth with NOTHING hanging on it or pinned to it.
On the near upper arm the hexagonal cream emblem of the FIRST image, undistorted, turning with the arm. The cuff is navy, only a little wider than the wrist, with exactly TWO cream bands, a narrow one on the side of the elbow and a broad one on the side of the hand; a little of the white shirt cuff shows.
Grey-violet eyes, usually tired.
```

## 인물: 러다이트

```text
HAIR, exactly as in the FIRST and the SECOND image: short, tousled, wavy dark brown hair. Its outline is ONE round, fluffy shape around the head, broken all the way round by MANY SMALL curls with thin, curved tips. Inside it lie many overlapping wisps of different lengths, layer over layer. Two thin, looped strands stand up on the crown.
In motion the hair stays this one round shape: only the small curls at the back of the head bend to the LEFT. There are NO long tails, horns, flames or thick lumps behind the head.

COAT, exactly as in the THIRD image: a hooded charcoal grey coat, neutral grey, neither near-black nor purplish, of thin, soft cloth that hangs close to the narrow body, worn open over a dark high collar with a pale zip. The hood is DOWN: it lies in soft folds around the neck, no wider than the head, and shows its bright red lining; it does not fly. A light ash grey panel on each shoulder. The sides of the coat run down to the bottom edge of the picture; its hem is far below, outside this picture. NO cape, NO cloak, no flap behind the back.
A bright red strap with steel buckles runs from the shoulder on the RIGHT side down to the LEFT, as in the front view of the THIRD image; the raised arm lies in front of it.
The emblem on the left of the FOURTH image in bright red (its black background does not belong to it) on the upper sleeve, undistorted, turning with the arm. A plain dark cuff.
Reddish brown eyes.
```

## 장면 1: `30-guardian-cut-sabotage-8a.png`

```text
THE MOMENT: a massive barricade stands in the way, and this slight character drives its locking lever home in one quick, exact move. CLACK, it is locked. The contrast tells the story: a slender person, a massive barricade. Nobody passes.
THE POSE: the figure lunges to the RIGHT. Head and body lean forward together, about 20 degrees. The back is one long bow from the lower LEFT to the head. The near shoulder is pushed forward; it stays narrow. The near arm drives the lever forward: the upper arm goes down and forward, the elbow is BENT and low, the forearm comes up to the fist, the wrist is cocked. The fist is in front of the face at the height of the mouth, and clear green can be seen between the face and the fist.
THE ARM: the whole body is seen from the side. Only the arm NEAR to the viewer can be seen; it begins at the near shoulder, has the emblem on its upper arm, and does the work. The other arm is hidden behind the body. No arm hangs down at the side.
THE BARRICADE is the one in the FOURTH image, and it is THICK and HEAVY: a square armoured pillar with broad diagonal stripes in worn ochre yellow and dull black, a heavy dark steel cap on top, heavy dark steel clamps with big bolts that stick out on both sides, and a round, dull red lamp in a steel ring. It stands upright and immovable in the RIGHT half of the picture, from the height of the hair down to the bottom edge, where the picture cuts it off. With its clamps it is about three quarters as wide as the head with its hair. It is NOT a pole, NOT a staff, NOT something one could carry. Paint it in the same soft style and with the same thick outline as the character, simpler than in the FOURTH image, with fewer scratches; the lamp does not shine, and the black background and the glow of the FOURTH image do not belong to it.
THE LEVER: ONE short, thick, straight steel bar. Its lower end is bolted to the middle clamp of the barricade with a big round hinge. From there it points up and a little to the LEFT, toward the character. The small fist holds its upper end; a dark grip sticks out just above the fist. Fist and lever are partly in front of the left edge of the barricade, so that hand, lever and barricade are clearly ONE thing: it is being locked.
THE MOOD: the eye is narrowed and fixed on somebody on the RIGHT, the upper eyelid low and straight, the thin eyebrow lowered, the mouth a small, firm line. Cold, exact, unstoppable; not shouting, not snarling, not sad.
```

## 장면 2: `29-luddite-cut-sabotage-8a.png`

```text
THE MOMENT: wound up like a spring for one big backhand blow. A split second later the arm whips out to the RIGHT and the spanner smashes the terminal.
THE POSE, exactly as in the FIFTH image: the torso is turned toward the viewer, we see the zip and the open coat. The head is turned sharply to the RIGHT, into full profile, and looks at the target over the raised elbow. Body and head lean about 10 degrees to the RIGHT, the head is pushed forward, the chin is low above the collar. The shoulders are twisted to the LEFT as far as they go, against the head.
THE ARM is the one on the RIGHT side of the picture. Its narrow shoulder is pushed forward. The upper arm looks short, because it comes toward the viewer; that must not make it look fat. The ELBOW is sharply bent and points to the RIGHT, straight at the target, like a weapon. From the elbow the forearm goes back ACROSS THE CHEST to the LEFT and a little upward, close below the chin, without covering the chin. The fist is on the LEFT side of the picture, in front of the other shoulder, a little lower than the chin. The sleeve lies close to the thin arm and is drawn tight over the pointed elbow, with two or three short folds in the bend.
The other arm simply goes down at the LEFT edge of the body: only its shoulder and its upper sleeve can be seen, half behind the fist; its hand is outside the picture.
THE PROP: the fist holds ONE steel ADJUSTABLE WRENCH below its middle, like a hammer: the one in the FOURTH image, with an open jaw and a small ribbed screw under it. It is large, about as long as the head is high, and looks heavy in the small hand. From the fist it points up and to the LEFT, about 30 degrees from upright, so that its jaw is beside the back of the head, at the height of the ear, with clear green between the jaw and the hair. Below the fist the small ring end comes out, on the same straight line. The wrench is rigid and straight, in front of the shoulder, never behind the body.
THE MOOD: the breath is held before the blow. The thin eyebrow is drawn down hard, the eye is wide awake and fixed on the target on the RIGHT, the mouth is one short, firm, closed line. Fierce and eager, not hateful, not sad, not shouting.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutin.py assets/characters/v2/30-guardian-cut-sabotage-8a.png
```

마지막 줄이 `PASS`여야 한다. 그다음 `output/work/character-look/`에 생기는 `check-….png`(게임에서 보이는 모습)를 보고, 새 그림을 **첫째와 다섯째 참고 이미지와 나란히 놓고** 견준다. `check-…-face.png`의 왼쪽은 원화의 정면이고 가운데는 지금 게임에 있는 그림이니 견주지 않는다.

**하나라도 어긋나면 다시 뽑는 것**

- [ ] **날씬하다.** 다섯째 밑그림과 같은 크기로 나란히 놓았을 때 어깨, 등, 소매, 주먹이 밑그림보다 굵은 곳이 없다.
- [ ] **주먹이 얼굴보다 확실히 작다.** 높이가 머리 높이(머리카락 꼭대기에서 턱까지)의 3분의 1쯤이다.
- [ ] **소매가 부풀지 않았다.** 팔꿈치가 둥근 공처럼 보이지 않고 안에 가는 팔이 있는 것이 느껴진다.
- [ ] **얼굴과 표정이 둘째 참고 이미지와 같다.** 볼, 코, 손마디에 붉은 기가 없다.
- [ ] **머리의 윤곽이 원화와 같은 둥근 모양 하나다.** 뒤통수에서 따로 뻗어 나온 꼬리, 뿔, 갈고리 모양의 덩어리가 하나도 없다. 안쪽은 가는 가닥으로 나뉘어 있다.
- [ ] **옷이 몸에 붙어 있다.** 등 뒤로 펄럭이는 천이 없다. 보존관은 등의 선이 옷깃에서 아래 끝까지 매끈하다.
- [ ] 보존관: **가슴에 사원증, 배지, 줄이 없다.** 군청색 천뿐이다.
- [ ] 보존관: **바리케이드가 두껍다.** 게임의 것과 같은 물건으로 보이고, 손과 레버와 기둥이 이어져 있어 잠그는 중임을 바로 안다.
- [ ] **손은 하나이고 손등이 보인다.** 보존관은 가까운 쪽 팔로 쥐고, 옆에 늘어뜨린 팔이 없다.
- [ ] 러다이트: **팔꿈치가 오른쪽을 겨누고, 팔이 가슴 앞을 가로질러 주먹이 왼쪽 어깨 앞에 있다.** 몸통은 이쪽을 향하고 얼굴만 옆을 본다. 다섯째 밑그림과 나란히 놓고 견준다.
- [ ] 얼굴이 완전한 옆모습이고 원화와 같은 사람이다. 코와 턱이 길어지거나 뾰족해지지 않았다.
- [ ] 뻣뻣하지 않다. 허리에서 머리까지 휘어진 선 하나로 이어지고, 팔꿈치가 굽었고, 머리가 가슴보다 앞에 있다.

**나머지**

- [ ] 화풍이 원화와 같다. 선이 굵고 부드러우며 명암이 서서히 변한다. 바리케이드도 같은 화풍이다.
- [ ] 보존관의 소매에 크림색 줄이 둘이다. 좁은 것 하나, 넓은 것 하나.
- [ ] 러다이트의 스패너가 넷째 참고 이미지와 같은 조절 스패너이고, 휘지 않았고 얼굴을 가리지 않는다. 빨간 끈은 오른쪽 어깨에서 왼쪽 아래로 내려가고, 팔이 그 앞에 있다.
- [ ] 검사 도구가 알려 주는 왼쪽 여백과 오른쪽 여백을 더해 **25%가 넘는다.** 넘지 않으면 휴대폰에서 소품이 잘린다.
- [ ] 홍조, 볼의 빗금, 속눈썹, 송곳니, 귀걸이, 글자, 워터마크가 없다. 배경은 단색 초록이다.

## 보고

남긴 그림의 이름, 장마다 검사 도구의 마지막 줄, 마음에 걸리는 점을 한 줄씩 적는다.
