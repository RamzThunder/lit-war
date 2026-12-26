# 게임이 끝난 뒤의 그림 여덟 장 (Codex용)

> 여덟 장 모두 그려서 게임에 넣었다(2026-12-26). 보존관 넉 장(1, 3, 5, 7번)과 러다이트 패배(4번)는 다시 그려 바꿨다. 이 글의 보존관 설명과 자세는 허리를 잘록하고 비틀리게 만들었으니 다시 쓰지 않는다: [ART-ORDER-RESULT-2.md](ART-ORDER-RESULT-2.md)

게임이 끝난 뒤 학생 화면과 교실 TV에 크게 서는 인물 그림이다. 지금은 게임 중에 나오는 얼굴 컷을 빌려 쓰고 있어서, 게임을 막 마친 학생에게는 이미 본 그림이다. 그래서 **게임 중에는 한 번도 안 나온 자세와 표정**으로 새로 그린다.

얼굴 컷과 다른 점이 둘 있다. **세로로 긴 그림**이고, 가슴이 아니라 **허벅지까지** 나온다. 화면에 1초 스치는 것이 아니라 오래 서 있는다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 나오는 때 | 한눈에 보일 것 |
|---|---|---|---|---|
| 1 | `34-guardian-end-win-a.png` | 보존관 | 승리 | 되찾은 옛 책 세 권을 두 팔로 끌어안고 **처음으로 활짝 웃음** |
| 2 | `35-luddite-end-win-a.png` | 러다이트 | 승리 | 뽑아낸 굵은 전선을 **머리 위로 번쩍** 치켜듦 |
| 3 | `36-guardian-end-lose-a.png` | 보존관 | 패배 | 고개를 떨구고 **이마를 짚음** |
| 4 | `37-luddite-end-lose-a.png` | 러다이트 | 패배 | 후드를 뒤집어쓰고 두 손으로 끌어내리며 **토라짐** |
| 5 | `38-guardian-end-draw-a.png` | 보존관 | 접전 | **팔짱**을 끼고 눈썹 하나를 올림. "인정은 하지" |
| 6 | `39-luddite-end-draw-a.png` | 러다이트 | 접전 | 두 손바닥을 들어 보이며 **어깨를 으쓱** |
| 7 | `40-guardian-end-wait-a.png` | 보존관 | 결과 발표 직전 | **오른쪽**의 상대를 똑바로 보며 소매를 여밈 |
| 8 | `41-luddite-end-wait-a.png` | 러다이트 | 결과 발표 직전 | **왼쪽**의 상대에게 몸을 기울이고 주머니에 손을 넣은 채 씩 웃음 |

7번과 8번은 한 화면의 양 끝에서 **서로 마주 본다.** 8번만 왼쪽을 본다.

## 가장 중요한 규칙

1. **한 장 그리고 멈춘다.** 1번이 [검사](#검사)를 통과하면 거기서 멈추고 보여 준다. 괜찮다는 답을 들은 다음에 2번부터 차례로 간다.
2. **그림 하나마다 처음부터 새로 뽑는다.** 나온 그림을 다시 넣어 편집하지 않는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알린다.
3. **예전 얼굴 컷(23번부터 33번)을 참고 이미지로 넣지 않는다.** 그 자세가 따라오면 새로 그리는 뜻이 없다. 필요한 머리는 따로 잘라 두었다(둘째 참고 이미지).
4. **뻣뻣하면 실패다.** 첫째 참고 이미지는 차렷 자세이니 얼굴, 옷, 몸집만 가져온다.
5. 한 장에 여섯 번까지 뽑아 본다. 그래도 통과하지 못하면 가장 나은 것을 두고 무엇이 어긋났는지 보고한다. 더 나은 것이 나오면 `-b`, `-c`로 저장한다.

## 참고 이미지

한 장을 만들 때 이 순서로 넣는다. 모두 `assets/characters/v2/` 아래에 있다.

| | 보존관 (1, 3, 5, 7번) | 러다이트 (2, 4, 6, 8번) |
|---|---|---|
| 첫째 (**인물, 화풍, 옷, 몸집, 화면에서의 크기**: 원화의 정면을 확대한 것) | `guide/end-guardian.png` | `guide/end-luddite.png` |
| 둘째 (머리카락과 얼굴을 **마무리하는 정도**) | `guide/hair-guardian.png` | `guide/hair-luddite.png` |
| 셋째 | `guide/clothes-guardian.png` (옷의 옆과 뒤. **7번에만** 넣는다) | `guide/props-luddite.png` (소매의 문양. 스패너는 이번에 그리지 않는다) |

**화풍과 몸집의 기준은 언제나 첫째, 원화다.** 흐릿한 것은 확대했기 때문이니 흐림까지 따라 하지는 않는다.

## 그 밖의 규칙

- `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드(Pillow, SVG, 캔버스 등)로 그리거나 기존 그림을 오려 붙이지 않는다.
- **세로로 긴 2:3**(1024×1536)으로 만든다.
- 프롬프트는 **공통**, 그 인물의 **인물**, 그 장의 **장면**을 이어 붙여 쓴다. 한 번에 한 장씩 만든다.
- 그림을 늘이거나 줄이거나 덧칠하지 않는다. 좌우를 뒤집지 않는다. 뒤집으면 문양과 끈의 방향이 틀린다.
- 사용 한도에 걸리면 다른 방법으로 때우지 말고 멈춘다. 어디까지 됐는지 보고한다.
- PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Draw ONE character for the result screen of a game. The character stands large beside the words "victory", "defeat" or "draw" and is looked at for a long time. It must read at a glance, even as a small shape: one clear emotion, one clear gesture of the whole upper body.

The FIRST image is the approved original drawing of the character, enlarged. It decides WHO this is, HOW IT IS PAINTED, the clothes, the slim build and HOW LARGE the character stands in the picture. It is blurry only because it was enlarged: keep its softness, not its blur. It stands stiffly because it is a reference drawing: NEVER take over its posture or its empty expression.
The SECOND image is the head of the same character from a finished picture. It shows only how finely the hair and the face are finished: hair of many narrow strands within one closed outline. Do NOT copy its expression or the direction of its look.

WHO: a slim student in the late teens who reads as a girl with short hair, cool and a little tomboyish: soft cheeks, a short lower face, a small chin, large eyes, thin eyebrows, a tiny nose, a slim neck, slender hands. Not a child, not chibi, not an adult man.

BUILD: slender and light, as in the FIRST image. Narrow, softly sloping shoulders, a slim waist, thin arms. A closed fist is only one third as high as the head with its hair, a sleeve with the forearm in it no thicker than two fifths of the head. The cloth lies close to the arms and the body; nothing is padded, puffed up or bulky.

POSE: alive and relaxed, one flowing line from the hip to the head. The weight is on one leg, the hips and the shoulders tilt against each other, the head has a tilt of its own. Elbows and wrists are bent naturally. No straight, symmetrical, doll-like stance. The gesture belongs to a feeling, it is not a pose for a photograph.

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
CLOTHES, exactly as in the FIRST image: a long, hooded charcoal grey coat of thin, soft cloth, neutral grey, never near-black, closed with a pale zip up to a dark high collar; patch pockets, a light ash grey panel on each shoulder, plain dark cuffs, dark grey trousers. The hood is DOWN (unless the scene says otherwise): it lies in soft folds around the neck and shows its bright red lining.
A bright red strap with steel buckles ALWAYS runs from the shoulder on the RIGHT side down across the chest to the hip on the LEFT. The emblem on the left of the THIRD image, in bright red and without its black background, sits on both upper sleeves, undistorted, turning with the arm. The spanner in the THIRD image does not belong to this picture.
```

## 장면 1: `34-guardian-end-win-a.png`

```text
THE MOMENT: it is over, and every record is safe. The one who is always tired hugs the rescued books and, for the first time, smiles with the whole face.
THE POSE: the body is turned a little to the RIGHT, the weight on one leg, the shoulders drawn up slightly in the hug. The head tips to the LEFT and down, so that the cheek almost rests on the upper edge of the books.
THE PROP: THREE old books of different size and thickness, held upright against the chest in both arms like something precious: worn cloth covers in dark brown, dull red and muted ochre, rubbed corners, yellowed pages, no lettering at all. One thin faded ribbon hangs out of one of them. They reach from the belt up to the collar and hide the badge and the ID card.
THE HANDS: both arms wrap around the books from the two sides; both hands lie flat on the front cover, one above the other, fingers relaxed.
THE FACE: both eyes are closed with happiness, each ONE smooth line curved upward like a bow; the eyebrows are relaxed and raised; the mouth is open in a small, soft, honest laugh. Relieved, warm, proud. Not a smirk, not a wild shout, not crying.
```

## 장면 2: `35-luddite-end-win-a.png`

```text
THE MOMENT: the plug has been pulled, the whole system is dark, and everybody shall see it.
THE POSE: the arm on the LEFT side is thrown straight up, high above the head, the fist closed around the trophy. The whole body follows it in one long bow: the hip pushed to the RIGHT, the chest open, the shoulder on the LEFT much higher than the other. The other arm is bent, its hand a small fist beside the waist, the elbow pointing out to the RIGHT. So that everything fits, the head stands lower in the picture than in the FIRST image, its hair beginning about a quarter below the upper edge; the size of the head stays the same, and the picture ends at the hip.
THE PROP: ONE thick, dark grey electric cable, torn out of a machine. The fist holds it just below its big, plain, round plug with two short steel pins; the plug sticks up out of the fist. Below the fist the cable falls in ONE loose curve behind the raised arm and disappears behind the back. No sparks, no torn wires, no second cable.
THE FACE: turned three quarters to the RIGHT, the chin up. Both eyes are wide open and shine, the thin eyebrows are high, the mouth is open in a big, bright laugh with one plain, even row of upper teeth. Overjoyed and cheeky, not mean, not mad.
```

## 장면 3: `36-guardian-end-lose-a.png`

```text
THE MOMENT: a whole night of work, and the records are gone all the same.
THE POSE: the body is turned a little to the RIGHT and has lost its tension: the shoulders hang, the back is a little round, the head is bowed forward and to the LEFT, resting in the hand.
THE HANDS: the arm on the LEFT side is bent; its hand holds the forehead, the fingertips pushed into the fringe and lifting it a little, the palm at the temple. The hand covers NEITHER eye. The other arm hangs down; its hand holds one closed old brown book by the spine, loosely, against the thigh.
THE FACE: both eyes are half open and look down at the floor past the viewer, the thin eyebrows drawn up toward the middle, the mouth a small, crooked, closed line. Worn out and vexed, "all that for nothing", and a tiny bit comical. Not crying, not in pain, not desperate.
```

## 장면 4: `37-luddite-end-lose-a.png`

```text
THE MOMENT: lost, and in a proper sulk about it. Next time will be different.
THE HOOD IS UP in this picture, unlike in the FIRST image: it is pulled over the head and frames the face with its bright red lining. The fringe and a few brown curls are squeezed out in front of it; the two looped strands are hidden.
THE POSE: the body is turned a little to the LEFT, the shoulders pulled up to the ears, the back a little round, the elbows close to the chest. The head is drawn in and tilted to the RIGHT.
THE HANDS: both hands have grabbed the edge of the hood, one on each side of the face at the height of the cheeks, and pull it down and together. Small fists, the backs of the hands toward the viewer. They cover neither the eyes nor the mouth.
THE FACE: both eyes are open and glare sideways to the LEFT, past the viewer; the thin eyebrows are drawn down; the mouth is a small, wavy line with the corners down and the lower lip pushed out. Offended and stubborn, funny rather than sad. Not crying, not threatening, no puffed cheeks.
```

## 장면 5: `38-guardian-end-draw-a.png`

```text
THE MOMENT: neither side has won. The other one was not bad, and that much can be admitted.
THE POSE: the body is turned three quarters to the RIGHT and leans back a little on one leg, the hip pushed forward. The head is turned to the RIGHT as well, the chin slightly up.
THE HANDS: the arms are crossed in front of the chest, high and loose. One hand lies on the other upper arm with its fingers visible, the other hand disappears under the elbow. The forearms hide the ID card; the round badge may show just above them.
THE FACE: both eyes are open and look to the RIGHT at the opponent, the upper eyelids low as always; ONE thin eyebrow is raised, the other stays low; the mouth is closed and one of its corners goes up by a hair. Cool, dry respect. Not a broad smile, not arrogant, not angry.
```

## 장면 6: `39-luddite-end-draw-a.png`

```text
THE MOMENT: neither side has won. Well, what can you do? Again, then.
THE POSE: one big, loose shrug. The body faces the viewer, the weight on one leg, both shoulders pulled up, the head tilted far to the RIGHT.
THE HANDS: both elbows are bent and close to the waist; the forearms open to the two sides, both palms turned up at the height of the chest, the fingers relaxed and slightly spread. Both hands are empty and completely inside the picture, one a little higher than the other.
THE FACE: turned slightly to the RIGHT. BOTH eyes are open, the thin eyebrows are high, the mouth is a lopsided grin with closed lips, pulled to one side. Easy-going, amused, already thinking of the next round. No wink, no tongue, not disappointed.
```

## 장면 7: `40-guardian-end-wait-a.png`

```text
THE MOMENT: the game has ended, the result is not known yet. The opponent stands just outside the RIGHT edge of the picture, and neither of them looks away first.
THE POSE: the body is turned three quarters to the RIGHT, upright and composed, one foot in front, the shoulder nearer to the viewer a little lower. The head is turned three quarters to the RIGHT, the chin slightly down. The THIRD image shows the coat from the side and from behind.
THE HANDS: both forearms are in front of the body at the height of the lowest ribs. The hand of the arm nearer to the viewer closes the cuff of the other sleeve with thumb and two fingers, as one does before going on stage. The forearms hide the ID card.
THE FACE: both eyes are open, level and wide awake, fixed on the opponent on the RIGHT; the thin eyebrows are straight; the mouth is closed and still. Calm, concentrated, not afraid. Not angry, no smile.
```

## 장면 8: `41-luddite-end-wait-a.png`

```text
THE MOMENT: the game has ended, the result is not known yet. The opponent stands just outside the LEFT edge of the picture, and neither of them looks away first.
THIS CHARACTER LOOKS TO THE LEFT. The strap and the emblems stay as described: the strap still begins at the shoulder on the RIGHT side of the picture.
THE POSE: the body is turned three quarters to the LEFT and leans forward from the hip, toward the opponent; the chin is pushed forward and up, the shoulders are pulled up a little, the weight is on the front leg.
THE HANDS: both hands are deep in the pockets of the coat; only the cuffs and the bent wrists can be seen. The elbows stand out a little behind the body.
THE FACE: turned three quarters to the LEFT. Both eyes are open and fixed on the opponent on the LEFT, one thin eyebrow higher than the other; a wide grin with closed lips. Daring, playful, sure to win. Not mean, not shouting.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/ending.py assets/characters/v2/34-guardian-end-win-a.png
```

마지막 줄이 `PASS`여야 한다. 크기, 둘레의 여백, 아래로 이어진 몸, 떨어져 나온 조각, 인물에 묻은 초록, 코트의 색, 다른 그림과 자세가 겹치지 않는지를 잰다. 나머지는 `output/work/character-look/`에 생기는 두 장을 눈으로 본다.

`check-….png`는 **노트북과 휴대폰에서 보이는 모습**이다.

- [ ] 작게 줄여 봐도 이겼는지, 졌는지, 비겼는지 바로 안다.
- [ ] 휴대폰 쪽에서도 얼굴과 손과 소품이 다 보인다.
- [ ] 뻣뻣하지 않다. 엉덩이와 어깨와 머리의 기울기가 서로 다르다.
- [ ] 보는 쪽이 맞다. 8번은 왼쪽, 7번은 오른쪽이다.

`check-…-face.png`는 원화(왼쪽)와 새 그림을 나란히 놓은 것이다.

- [ ] **화풍이 원화와 같다.** 선이 굵고 부드러우며, 명암이 서서히 변한다.
- [ ] 원화와 같은 사람이다. 턱이 길어지거나 어깨가 벌어지지 않았고, 옷이 부해 보이지 않는다.
- [ ] 머리의 크기가 원화와 비슷하다.
- [ ] **홍조, 볼의 빗금, 속눈썹, 송곳니, 눈물, 땀이 없다.** 감은 눈은 매끈한 선 하나다.
- [ ] 손은 두 개까지, 손가락은 다섯 개다. 팔이 이상한 데서 나오지 않는다.
- [ ] 보존관의 둥근 배지는 그림의 오른쪽 가슴에 있고, 사원증은 한 장뿐이거나 가려져 있다. 소매에 크림색 줄이 둘이다.
- [ ] 러다이트의 빨간 끈은 그림의 오른쪽 어깨에서 왼쪽 아래로 내려간다. 8번도 그렇다.
- [ ] 책에 글자가 없다. 전선은 한 줄이고 불꽃이 없다.
- [ ] 배경은 단색 초록이고 워터마크가 없다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 미리보기의 위치를 알려 준다. 장마다 몇 번 만에 나왔는지, 마음에 걸리는 점이 있으면 함께 적는다.
