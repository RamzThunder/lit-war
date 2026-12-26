# 결과 그림 다시 그리기: 보존관 승리와 패배, 러다이트 패배 (Codex용)

[첫 주문](ART-ORDER-RESULT.md)의 1번, 3번, 4번을 다시 그린다. 그림의 질은 좋았다. 고칠 것은 두 가지다.

- **자세 (보존관 승리, 러다이트 패배):** 보존관은 고개를 기울여 책에 볼을 기댔고, 러다이트는 두 주먹을 볼에 모아 둘 다 귀엽고 여성스러운 몸짓으로 읽혔다.
- **소품 (보존관 승리, 보존관 패배):** 보존관은 HUMAN에게 고용된 직원이다. 근무 중에는 책이 아니라 **HUMAN이 지급한 태블릿**을 든다. 책은 남몰래 숨겨 두고 보는 물건이라 이 그림들에는 나오지 않는다.

> **2026-12-26 고침.** 보존관의 소품이 책에서 태블릿으로 바뀌었고 4번이 늘었다. 이 글을 전에 읽었다면 처음부터 다시 읽는다. 옛 글로 그린 `34-guardian-end-win-d.png`는 책을 들고 있고 눈썹이 사나워 쓰지 않는다. 지우거나 덮어쓰지 말고, 새 이름 `f`와 `g`로 다시 그린다. 3번(러다이트)은 바뀐 것이 없으므로 이미 그렸다면 그대로 둔다.

이번에는 이렇게 읽혀야 한다.

- **보존관:** 규정대로 일하는 직원이 임무를 끝내고 기뻐한다. 자세는 반듯한데 기쁨이 새어 나온다.
- **러다이트:** 아깝게 져서 머리를 마구 헝클며 짜증을 낸다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 한눈에 보일 것 |
|---|---|---|---|
| 1 | `34-guardian-end-win-f.png` | 보존관 | 반듯하게 서서 태블릿을 옆구리에 끼고, 가슴 앞에서 **주먹을 작고 단단하게 불끈** |
| 2 | `34-guardian-end-win-g.png` | 보존관 | 반듯하게 서서 태블릿을 옆구리에 끼고, **각 잡힌 거수경례**를 하며 활짝 웃음 |
| 3 | `37-luddite-end-lose-b.png` | 러다이트 | **두 손을 머리카락에 파묻고 마구 헝클며** 으아악 |
| 4 | `36-guardian-end-lose-b.png` | 보존관 | 이마를 짚고 고개를 숙임. 늘어뜨린 손에 **태블릿** (자세는 지난번 그대로, 소품만 바뀐다) |

1번과 2번은 둘 가운데 하나를 고를 후보다. **네 장을 모두 그린 다음 멈추고 보고한다.**

## 가장 중요한 규칙

1. **그림 하나마다 처음부터 새로 뽑는다.** 나온 그림을 다시 넣어 편집하지 않는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알린다.
2. **34번 a부터 e까지와 36번 a, 37번 a를 참고 이미지로 넣지 않는다.** 바꾸려는 자세와 책이 그대로 따라온다. 얼굴 컷(23번부터 33번)과 다른 결과 그림(35번, 38번부터 41번)도 넣지 않는다.
3. **공통 글은 아래 것을 쓴다.** 첫 주문의 공통 글에는 "느슨하게, 고개를 기울여서"가 들어 있어 이번 그림과 맞지 않는다.
4. 한 장에 여섯 번까지 뽑아 본다. 그래도 통과하지 못하면 가장 나은 것을 두고 무엇이 어긋났는지 보고한다.

## 참고 이미지

한 장을 만들 때 이 순서로 넣는다. 모두 `assets/characters/v2/` 아래에 있다.

| | 보존관 (1번, 2번, 4번) | 러다이트 (3번) |
|---|---|---|
| 첫째 (**인물, 화풍, 옷, 몸집, 화면에서의 크기**: 원화의 정면을 확대한 것) | `guide/end-guardian.png` | `guide/end-luddite.png` |
| 둘째 (머리카락과 얼굴을 **마무리하는 정도**) | `guide/hair-guardian.png` | `guide/hair-luddite.png` |
| 셋째 | 없음 | `guide/props-luddite.png` (소매의 문양. 스패너는 그리지 않는다) |

## 그 밖의 규칙

- `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드로 그리거나 기존 그림을 오려 붙이지 않는다.
- **세로로 긴 2:3**(1024×1536)으로 만든다.
- 프롬프트는 **공통**, 그 인물의 **인물**, 그 장의 **장면**을 이어 붙여 쓴다. 한 번에 한 장씩 만든다.
- 그림을 늘이거나 줄이거나 덧칠하거나 좌우로 뒤집지 않는다.
- 사용 한도에 걸리면 다른 방법으로 때우지 말고 멈춘다. 어디까지 됐는지 보고한다.
- PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Draw ONE character for the result screen of a game. The character stands large beside the words "victory" or "defeat" and is looked at for a long time. It must read at a glance, even as a small shape: one clear emotion, one clear gesture of the whole upper body.

The FIRST image is the approved original drawing of the character, enlarged. It decides WHO this is, HOW IT IS PAINTED, the clothes, the slim build and HOW LARGE the character stands in the picture. It is blurry only because it was enlarged: keep its softness, not its blur. It stands stiffly because it is a reference drawing: NEVER take over its posture or its empty expression.
The SECOND image is the head of the same character from a finished picture. It shows only how finely the hair and the face are finished: hair of many narrow strands within one closed outline. Do NOT copy its expression or the direction of its look.

WHO: a slim student in the late teens who reads as a girl with short hair, cool and a little tomboyish: soft cheeks, a short lower face, a small chin, large eyes, thin eyebrows, a tiny nose, a slim neck, slender hands. Not a child, not chibi, not an adult man.

BUILD: slender and light, as in the FIRST image. Narrow, softly sloping shoulders, a slim waist, thin arms. A closed fist is only one third as high as the head with its hair, a sleeve with the forearm in it no thicker than two fifths of the head. The cloth lies close to the arms and the body; nothing is padded, puffed up or bulky.

BODY LANGUAGE: that of a person at work, neither girlish nor manly. The face stays as described above, but the posture must NOT be cute, coy or graceful. No head leaning on something, no hug, no hands or fists at the cheeks, the chin or the mouth, no shoulders drawn in to look small, no swaying hip, no knees or elbows pressed together, no pout.
The gesture has real strength in it: the muscles are tense where the scene says so, the outline has corners as well as curves. Lively, not a doll and not a pose for a photograph.

STYLE, as in the FIRST image:
- The dark outline is rather thick and soft, strongest around the silhouette, and its width varies. Few lines inside the clothes. No thin, even, vector-like lines.
- The shading is painted: gentle, gradual transitions, muted colours, low contrast. The shine on the hair is a soft, broken band, not hard white-edged streaks.
- The clothes are large, quiet areas with only a few soft folds. No hard-edged, triangular shadows.
- NOT crisp cel shading, NOT a screenshot from a TV anime, not vector art, not glossy, not 3D. It is a finished, detailed painting all the same: soft, but not blurred.

NEVER: blush or coloured cheeks (the skin is one even, pale tone), hatching or small lines on the cheeks or nose, eyelashes or lash tips, a fang or pointed tooth, make-up, jewellery, tears, sweat drops, blood, wounds. A closed eye is ONE clean, curved line.
No more than two hands, each with five fingers.

FRAMING: portrait 2:3, the character from the hair down to the middle of the thighs, as in the FIRST image. The head with its hair is about a quarter of the height of the picture. The figure is cut off ONLY by the bottom edge. Hair, elbows, hands and props stay completely inside the picture, with empty green above, on the left and on the right.
ON A PHONE ONLY THE UPPER 60 PERCENT OF THE PICTURE CAN BE SEEN. The face, the hands and the prop that tell the story must be in this upper part. They never cover the eyes or the mouth. Nothing floats loose.

"LEFT" and "RIGHT" always mean the sides of the PICTURE, not of the character.
BACKGROUND: flat pure green #00FF00, perfectly even; no green on the character. No confetti, no sparks, no glow, no speed lines, no shadow on the ground, no text, no frame, no watermark.
```

## 인물: 보존관

```text
HAIR: a short, smooth, dark blue-violet bob that ends at the jaw, with a soft fringe; its outline is ONE closed, rounded shape made of many narrow strands. Grey-violet eyes, usually tired.
CLOTHES, exactly as in the FIRST image: a long, tailored navy coat, belted at the slim waist, open below the belt, with cream trim along the lapels, on the shoulder straps and down the front edges; a dark grey waistcoat, a white shirt collar, a small dark tie, dark grey trousers. Each cuff has exactly TWO cream bands, a narrow one on the side of the elbow and a broad one on the side of the hand, and a little of the white shirt cuff shows. The hexagonal cream emblem sits on both upper arms, undistorted, turning with the arm.
On the RIGHT side of the chest sits a round cream badge, from which ONE plain white ID card hangs on a short dark cord; it shows only a grey square, no text, no face. Where an arm or a prop lies in front of it, it is simply hidden: never move it to another place, never draw a second one.
```

## 인물: 러다이트

```text
HAIR: short, tousled, wavy dark brown hair; its outline is ONE round, fluffy shape broken by many small curls with thin tips, and two thin, looped strands stand up on the crown. Reddish brown eyes.
CLOTHES, exactly as in the FIRST image: a long, hooded charcoal grey coat of thin, soft cloth, neutral grey, never near-black, closed with a pale zip up to a dark high collar; patch pockets, a light ash grey panel on each shoulder, plain dark cuffs, dark grey trousers. The hood is DOWN: it lies in soft folds around the neck and shows its bright red lining.
A bright red strap with steel buckles ALWAYS runs from the shoulder on the RIGHT side down across the chest to the hip on the LEFT. The emblem on the left of the THIRD image, in bright red and without its black background, sits on both upper sleeves, undistorted, turning with the arm. The spanner in the THIRD image does not belong to this picture.
```

## 장면 1: `34-guardian-end-win-f.png`

```text
THE MOMENT: the duty is done, every record is back in its place. An officer who does everything by the book hears the good news, stays at the post as the rules demand, and cannot keep the joy in.
THE POSE: upright, as on duty. The head is LEVEL and straight above the neck, not tilted to any side. The shoulders are square, level and open, the back is straight, the weight is on both feet, the hips are straight. The body is turned a little to the RIGHT. It is firm, not stiff: the chest is lifted by a deep breath and the raised arm is full of tension.
THE HANDS: the arm on the LEFT side is bent sharply, the elbow pointing down and a little away from the body; its hand is a tight, closed fist beside the collarbone, the thumb outside across the fingers, the closed fingers toward the viewer. It is the short, hard "yes!" of somebody in uniform. The fist stands clear of the face, the hair and the chest, with green between the forearm and the body, so that it can be read from the outline alone. The other arm, on the RIGHT side, carries the tablet upright against the side of the ribs, the way an inspector carries a clipboard: its top edge reaches the armpit, its flat BACK is turned to the viewer, the forearm runs underneath and the fingers close around the lower corner from the front. It covers only the side of the body: the tie, the waistcoat and the belt buckle stay visible. It is NOT hugged and NOT held in front of the chest.
THE PROP: ONE tablet computer, standard equipment issued by the employer: a flat, rectangular slab with rounded corners, about as high as the face from the fringe to the chin and two thirds as wide, no thicker than a finger. The back is matt, dark slate grey metal, a little darker than the coat, with a slim cream edge like the trim of the coat and a sturdier, plain corner piece at each of the four corners; in the middle sits the same hexagonal cream emblem as on the sleeve. Used every day, but well cared for. No camera, no logo of a real brand, no lettering, no keyboard, no pen, no cable; the screen cannot be seen and does not glow. There is NO book in this picture. The tablet may hide the ID card; the round badge shows above it.
THE FACE: turned slightly to the RIGHT. BOTH eyes are OPEN, wide awake and bright for once, looking straight ahead past the viewer; the eyebrows are thin, relaxed and raised a little in two soft arches, and do NOT slant down toward the nose; the cheeks stay soft and the chin small and rounded, as in the FIRST image; the mouth is open in a broad, honest smile that shows one plain, even row of upper teeth. Relieved and proud of good work. Not the battle grin of a comic-book hero, not a sweet smile, not closed eyes, not a smirk, not a wild shout.
```

## 장면 2: `34-guardian-end-win-g.png`

```text
THE MOMENT: the duty is done, every record is back in its place. An officer who does everything by the book reports it, in perfect form, and beams all over the face while doing so.
THE POSE: upright, as in front of a superior. The head is LEVEL and straight above the neck, not tilted to any side, the chin slightly up. The shoulders are square and level, the chest is out, the back is straight, the weight is on both feet, the hips are straight. The body is turned a little to the RIGHT.
THE HANDS: a formal salute with the arm on the LEFT side. The upper arm points out to the LEFT, almost at the height of the shoulder; the forearm comes back up to the head in one straight line with the wrist and the hand. The hand is flat, all fingers straight and closed, the thumb laid against them, the palm turned down; the fingertips touch the fringe at the outer end of the eyebrow. The hand covers neither eye. NOT a casual salute with two fingers, no bent wrist. The elbow stays completely inside the picture. The other arm, on the RIGHT side, carries the tablet upright against the side of the ribs, the way an inspector carries a clipboard: its top edge reaches the armpit, its flat BACK is turned to the viewer, the forearm runs underneath and the fingers close around the lower corner from the front. It covers only the side of the body: the tie, the waistcoat and the belt buckle stay visible. It is NOT hugged and NOT held in front of the chest.
THE PROP: ONE tablet computer, standard equipment issued by the employer: a flat, rectangular slab with rounded corners, about as high as the face from the fringe to the chin and two thirds as wide, no thicker than a finger. The back is matt, dark slate grey metal, a little darker than the coat, with a slim cream edge like the trim of the coat and a sturdier, plain corner piece at each of the four corners; in the middle sits the same hexagonal cream emblem as on the sleeve. Used every day, but well cared for. No camera, no logo of a real brand, no lettering, no keyboard, no pen, no cable; the screen cannot be seen and does not glow. There is NO book in this picture. The tablet may hide the ID card; the round badge shows above it.
THE FACE: turned slightly to the RIGHT. BOTH eyes are OPEN, wide awake and bright for once, looking straight ahead; the eyebrows are thin, relaxed and raised a little in two soft arches, and do NOT slant down toward the nose; the cheeks stay soft and the chin small and rounded, as in the FIRST image; the mouth is open in a broad, honest smile that shows one plain, even row of upper teeth. Proud and happy. Not the battle grin of a comic-book hero, not a sweet smile, not closed eyes, no wink, not a strict soldier's face.
```

## 장면 3: `37-luddite-end-lose-b.png`

```text
THE MOMENT: lost, and by a hair. Aaargh! It was so close!
THE POSE: the body faces the viewer and is bent forward a little from the waist, the feet apart, the shoulders pushed up by the raised arms. Both elbows stick out wide, one to the LEFT and one to the RIGHT, at about the height of the chin, one a little higher than the other; there is green between the arms and the head. The head is lowered a little and turned a little to the LEFT. So that both elbows fit, the head may stand a little lower in the picture than in the FIRST image.
THE HANDS: both hands are buried in the hair, one on each side above the ear, the fingers spread and hooked like claws, in the middle of scrubbing it to a mess. The backs of the hands and the knuckles can be seen, the fingertips disappear between the curls. The hands touch neither the ears nor the cheeks and cover no part of the face.
THE HAIR is much wilder than in the FIRST image: thick tufts stand up between the fingers and in the middle, the two looped strands are bent in different directions, the fringe hangs crooked. It is still ONE fluffy, closed outline of many narrow strands, not single loose hairs.
THE FACE: BOTH eyes are open and glare up to the LEFT, past the viewer; the thin eyebrows are pulled down hard toward the nose, with one short, clean crease between them; the mouth is wide open and crooked in a loud groan of annoyance, with one plain, even row of upper teeth. Furious with oneself, hot-tempered, a bit funny. Not sad, not crying, not in pain, not a monster, no closed eye, no clenched teeth.
```

## 장면 4: `36-guardian-end-lose-b.png`

공통 글은 머리를 기대는 자세를 금지한다. **이 장만 예외다.** 이마를 짚은 손은 장면 글에 적힌 대로 그린다.

```text
THE MOMENT: a whole night of work, and the records are gone all the same.
THE POSE: the body is turned a little to the RIGHT and has lost its tension: the shoulders hang, the back is a little round, the head is bowed forward and to the LEFT into the hand. In this one scene the head may lean on the hand: it is the exhaustion of a worker at the end of the shift, heavy, not graceful.
THE HANDS: the arm on the LEFT side is bent; its hand holds the forehead, the fingertips pushed into the fringe and lifting it a little, the palm at the temple. The hand covers NEITHER eye. The other arm hangs down straight; its hand holds the tablet by the long edge, loosely, against the thigh, the flat BACK turned to the viewer.
THE PROP: ONE tablet computer, standard equipment issued by the employer: a flat, rectangular slab with rounded corners, about as high as the face from the fringe to the chin and two thirds as wide, no thicker than a finger. The back is matt, dark slate grey metal, a little darker than the coat, with a slim cream edge like the trim of the coat and a sturdier, plain corner piece at each of the four corners; in the middle sits the same hexagonal cream emblem as on the sleeve. Used every day, but well cared for. No camera, no logo of a real brand, no lettering, no keyboard, no pen, no cable; the screen cannot be seen and does not glow. There is NO book in this picture.
THE FACE: both eyes are half open and look down at the floor past the viewer, the thin eyebrows drawn up toward the middle, the mouth a small, crooked, closed line. Worn out and vexed, "all that for nothing", and a tiny bit comical. Not crying, not in pain, not desperate.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/ending.py assets/characters/v2/34-guardian-end-win-f.png
```

마지막 줄이 `PASS`여야 한다. 나머지는 `output/work/character-look/`에 생기는 두 장을 눈으로 본다. `check-….png`는 노트북과 휴대폰에서 보이는 모습이고, `check-…-face.png`는 원화(왼쪽)와 나란히 놓은 것이다.

**자세 (이번에 다시 그리는 까닭)**

- [ ] 1번과 2번: 보존관의 고개와 어깨가 **수평**이다. 볼을 기대거나 무엇을 끌어안지 않았다.
- [ ] 1번과 2번: 보존관의 두 눈이 **떠 있고**, 이를 보이며 활짝 웃는다. 눈썹이 코 쪽으로 사납게 내려오지 않는다.
- [ ] 1번의 주먹은 얼굴과 몸에서 떨어져 있어 윤곽만 봐도 주먹이다. 2번의 경례는 손가락을 모두 편 정식 경례다.
- [ ] 러다이트의 두 손이 볼이 아니라 **머리카락 속**에 있고, 팔꿈치가 양옆으로 벌어져 있다. 후드는 내려가 있다.
- [ ] 러다이트가 슬프거나 아파 보이지 않고 **짜증이 나** 보인다.
- [ ] 휴대폰 쪽에서도 얼굴과 손이 다 보인다. 4번은 이마를 짚은 손만 보이면 된다.

**소품**

- [ ] 보존관이 든 것이 한눈에 **태블릿**으로 보인다. 책이나 서류철로 보이지 않고, 그림 어디에도 책이 없다.
- [ ] 1번, 2번, 4번의 태블릿이 **같은 물건**이다. 짙은 회색 뒷면, 크림색 테두리, 가운데 육각 문양 하나.
- [ ] 1번과 2번에서 태블릿은 옆구리에 있다. 가슴 앞에서 끌어안지 않았다.
- [ ] 글자, 실제 회사의 상표, 카메라, 빛나는 화면이 없다.

**그림**

- [ ] 화풍이 원화와 같다. 선이 굵고 부드러우며, 명암이 서서히 변한다.
- [ ] 원화와 같은 사람이다. 턱이 길어지거나 어깨가 벌어지지 않았고, 옷이 부해 보이지 않는다.
- [ ] 홍조, 볼의 빗금, 속눈썹, 송곳니, 눈물, 땀이 없다.
- [ ] 손은 두 개, 손가락은 다섯 개다. 팔이 이상한 데서 나오지 않는다.
- [ ] 보존관의 둥근 배지는 그림의 오른쪽 가슴에 있고, 사원증은 한 장뿐이거나 가려져 있다. 소매에 크림색 줄이 둘이다.
- [ ] 러다이트의 빨간 끈은 그림의 오른쪽 어깨에서 왼쪽 아래로 내려간다.
- [ ] 배경은 단색 초록이고 워터마크가 없다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 미리보기의 위치를 알려 준다. 장마다 몇 번 만에 나왔는지, 마음에 걸리는 점이 있으면 함께 적는다.
