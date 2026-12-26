# TV 접전 화면의 러다이트 한 장 (Codex용)

> `39-luddite-end-draw-b.png`를 그려서 TV에 넣었다 (2026-12-26). 두 손이 그림 가장자리에 5픽셀까지 다가가 검사 도구의 여백 기준에는 못 미치지만, 잘리지 않아 그대로 쓴다.

교실 TV의 `접전` 화면에서는 왼쪽에 보존관, 오른쪽에 러다이트가 마주 선다. 지금 러다이트 그림(`39-luddite-end-draw-a.png`)은 **오른쪽**을 봐서 상대를 등진다. 그림을 좌우로 뒤집으면 빨간 끈과 소매 문양까지 뒤집혀 다른 그림과 어긋난다. 그래서 **왼쪽을 보는 그림을 한 장 새로 그린다.**

| 저장할 파일 (`assets/characters/v2/`) | 인물 | 한눈에 보일 것 |
|---|---|---|
| `39-luddite-end-draw-b.png` | 러다이트 | **왼쪽의 상대를 보며** 두 손바닥을 펴고 크게 으쓱. "비겼네? 다시 하지 뭐." |

지금 그림은 학생 화면에서 계속 쓴다. 덮어쓰지 않는다.

## 규칙

1. **처음부터 새로 뽑는다.** 있는 그림을 뒤집거나 편집하지 않는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알린다.
2. **얼굴은 왼쪽을 보지만 끈과 문양은 뒤집히지 않는다.** 빨간 끈은 언제나 그림의 **오른쪽 어깨에서 왼쪽 골반**으로 내려간다. 소매 문양은 참고 이미지의 방향 그대로다. 가장 틀리기 쉬운 곳이다.
3. `39-luddite-end-draw-a.png`를 참고 이미지로 넣지 않는다. 오른쪽을 보는 얼굴이 따라온다.
4. 여섯 번까지 뽑아 본다. 그래도 통과하지 못하면 가장 나은 것을 두고 무엇이 어긋났는지 보고한다.
5. `imagegen` 스킬의 기본 도구(`image_gen`)로, **세로로 긴 2:3**(1024×1536)으로 만든다. 늘이거나 줄이거나 덧칠하지 않는다.
6. PNG를 저장하는 데까지만 한다. 코드와 검사 도구를 고치지 않고, 커밋하지 않는다. 한 장이 되면 멈추고 보고한다.

## 참고 이미지

이 순서로 넣는다. 모두 `assets/characters/v2/` 아래에 있다.

1. `guide/end-luddite.png`: **인물, 화풍, 옷, 몸집, 화면에서의 크기**. 원화의 정면을 확대한 것이다.
2. `guide/hair-luddite.png`: 머리카락과 얼굴을 **마무리하는 정도**.
3. `guide/props-luddite.png`: 왼쪽에 있는 **소매의 문양**. 스패너는 그리지 않는다.

## 프롬프트

아래 세 글을 이어 붙여 쓴다.

### 공통

```text
Draw ONE character for the result screen of a game. The character stands large beside the words "victory", "defeat" or "draw" and is looked at for a long time. It must read at a glance, even as a small shape: one clear emotion, one clear gesture of the whole upper body.

The FIRST image is the approved original drawing of the character, enlarged. It decides WHO this is, HOW IT IS PAINTED, the clothes, the slim build and HOW LARGE the character stands in the picture. It is blurry only because it was enlarged: keep its softness, not its blur. It is a reference drawing: do NOT take over its limply hanging arms or its empty expression.
The SECOND image is the head of the same character from a finished picture. It shows only how finely the hair and the face are finished: hair of many narrow strands within one closed outline. Do NOT copy its expression or the direction of its look.

BUILD: slender and light, as in the FIRST image, with thin arms. A closed fist is only one third as high as the head with its hair, a sleeve with the forearm in it no thicker than two fifths of the head. The cloth lies close to the arms and the body; nothing is padded, puffed up or bulky.

BODY LANGUAGE: loose and a little rough, neither girlish nor macho. The posture must NOT be cute, coy or graceful. No head leaning on something, no hug, no hands or fists at the cheeks, the chin or the mouth, no shoulders drawn in to look small, no swaying hip, no body twisted at the waist, no knees or elbows pressed together, no pout.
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

### 인물

```text
WHO: a slim student in the late teens who reads as a girl with short hair, cool and a little tomboyish: soft cheeks, a short lower face, a small chin, large eyes, thin eyebrows, a tiny nose, a slim neck, slender hands. Not a child, not chibi, not an adult man. Narrow, softly sloping shoulders.
HAIR: short, tousled, wavy dark brown hair; its outline is ONE round, fluffy shape broken by many small curls with thin tips, and two thin, looped strands stand up on the crown. Reddish brown eyes.
CLOTHES, exactly as in the FIRST image: a long, hooded charcoal grey coat of thin, soft cloth, neutral grey, never near-black, closed with a pale zip up to a dark high collar; patch pockets, a light ash grey panel on each shoulder, plain dark cuffs, dark grey trousers. The hood is DOWN: it lies in soft folds around the neck and shows its bright red lining.
A bright red strap with steel buckles ALWAYS runs from the shoulder on the RIGHT side down across the chest to the hip on the LEFT. The emblem on the left of the THIRD image, in bright red and without its black background, sits on both upper sleeves, undistorted, turning with the arm. The spanner in the THIRD image does not belong to this picture.
```

### 장면

```text
THE MOMENT: neither side has won. The opponent stands just outside the LEFT edge of the picture. Well, what can you do? Again, then.
THIS CHARACTER LOOKS TO THE LEFT. Only the body and the face turn: the picture is NOT mirrored. The red strap still begins at the shoulder on the RIGHT side of the picture and ends at the hip on the LEFT, and the emblem on the sleeves reads exactly as in the THIRD image.
THE POSE: one big, careless shrug toward the opponent. The body is turned a little to the LEFT, the feet are planted apart, both shoulders are pulled up, the chin is up and a little forward. The head leans back only slightly; it is not laid on the shoulder.
THE HANDS: both elbows are bent and stand a little away from the waist; the forearms open to the two sides, both palms turned up at the height of the chest, the fingers relaxed and slightly spread. Both hands are empty and completely inside the picture, the one on the LEFT, toward the opponent, a little higher than the other.
THE FACE: turned three quarters to the LEFT. BOTH eyes are open and look at the opponent on the LEFT; one thin eyebrow is higher than the other; the mouth is a lopsided grin with closed lips. Easy-going, cheeky, already thinking of the next round. No wink, no tongue, not sweet, not disappointed.
```

## 검사

프로젝트 폴더에서 돌린다. 마지막 줄이 `PASS`여야 한다.

```sh
python3 scripts/characters/ending.py assets/characters/v2/39-luddite-end-draw-b.png
```

나머지는 눈으로 본다. `output/work/character-look/check-39-luddite-end-draw-b-face.png`는 원화(왼쪽)와 나란히 놓은 것이다.

- [ ] 얼굴과 눈이 **왼쪽**을 본다.
- [ ] 빨간 끈이 그림의 **오른쪽 어깨에서 왼쪽 골반**으로 내려간다. 원화와 같은 방향이다.
- [ ] 소매 문양이 뒤집히지 않았다. 굵은 사선이 오른쪽 위에서 왼쪽 아래로 내려가고, `L`의 아랫줄이 오른쪽을 향한다.
- [ ] 두 손바닥이 위를 보고, 두 손이 그림 안에 다 들어 있다. 손은 두 개, 손가락은 다섯 개다.
- [ ] 후드가 내려가 있고, 원화와 같은 사람이다. 허리가 잘록하지 않고 귀여운 척하지 않는다.
- [ ] 홍조, 볼의 빗금, 속눈썹, 송곳니가 없다. 배경은 단색 초록이다.

## 보고

그린 그림, 검사 도구의 마지막 결과, 몇 번 만에 나왔는지, 마음에 걸리는 점을 알려 준다.
