# 얼굴 컷 네 장 (Codex용)

**끝난 주문.** 24-2, 32, 33번은 게임에 들어갔다. 23-3번은 얼굴이 너무 많이 돌아가서 [그곳만 고친다](ART-ORDER-CUTIN-5.md). 아래는 그때의 주문 기록이다.

특수 행동을 하는 순간 캐릭터 얼굴이 화면 아래에 1초쯤 떴다가 들어간다. 지난 주문의 여섯 장은 모두 게임에 들어갔다. 원화처럼 선이 굵고 부드러워서 좋다.

그러고 나니 먼저 그린 **보존관 두 장이 딱딱해 보인다.** 자세와 표정은 좋으니 그대로 두고, 화풍만 원화에 맞춰 다시 그린다. 그리고 15초 동안 한 번도 감전되지 않고 도망친 학생에게 띄울 **"회피 성공" 두 장**을 새로 그린다. 띠와 글자와 효과는 게임이 그리므로 **인물만** 그린다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 게임에서 나오는 때 | 한눈에 보일 것 | 보는 쪽 |
|---|---|---|---|---|---|
| 1 | `23-guardian-cut-attack-3.png` | 보존관 | 침입을 시작할 때 | 날카로운 눈으로 사원증을 들어 보임 | 오른쪽 |
| 2 | `24-guardian-cut-hit-2.png` | 보존관 | 침입당했을 때 | 눈이 커지고 손바닥을 펼침, 사원증이 튀어 오름 | **왼쪽** |
| 3 | `32-luddite-cut-dodge.png` | 러다이트 | 끝까지 피했을 때 | 몸을 옆으로 뺀 채 윙크하며 손가락 두 개로 인사 | 오른쪽 |
| 4 | `33-guardian-cut-dodge.png` | 보존관 | 끝까지 피했을 때 | 눈을 감고 태연하게 넥타이를 고쳐 맴 | 오른쪽 |

위에서부터 그린다. 중간에 멈춰도 앞의 그림부터 쓸 수 있다.

## 참고 이미지

한 장을 만들 때 이 순서로 넣는다.

| | 보존관 | 러다이트 |
|---|---|---|
| 첫째 (**얼굴과 화풍**: 원화를 확대한 것) | `assets/characters/v2/guide/cutin-guardian.png` | `assets/characters/v2/guide/cutin-luddite.png` |
| 둘째 (머리의 크기와 자리, 선의 굵기: 지난번에 잘 나온 컷) | `assets/characters/v2/28-guardian-cut-win.png` | `assets/characters/v2/27-luddite-cut-win.png` |
| 셋째 (옷) | `assets/characters/v2/01-guardian-model.png` | `assets/characters/v2/02-luddite-model.png` |
| 넷째 (소매의 문양) | `assets/concept/logos/guardian-logo.png` | `assets/concept/logos/luddite-logo.png` |

다섯째는 1번과 2번에만 넣는다. 예전 컷을 회색으로 흐린 것이고, **자세만** 본다.

| 그림 | 다섯째 |
|---|---|
| 1번 | `assets/characters/v2/guide/pose-guardian-attack.png` |
| 2번 | `assets/characters/v2/guide/pose-guardian-hit.png` |

**화풍의 기준은 원화다.** 원화는 뭉글뭉글하고 부드럽다. 예전 컷 두 장(`23-guardian-cut-attack.png`, `24-guardian-cut-hit.png`)은 선이 가늘고 명암이 딱 떨어져서 TV 애니메이션 같다는 지적을 받았다. 그 두 장은 **참고 이미지로 넣지 않는다.** 넣으면 그림체가 따라온다. 원화를 확대한 그림이 흐릿한 것은 확대했기 때문이니, 흐림까지 따라 하지는 않는다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드(Pillow, SVG, 캔버스 등)로 그리거나 기존 그림을 오려 붙여 만들지 않는다.
2. **가로로 긴 3:2**(1536×1024)로 만든다.
3. 프롬프트는 **공통**, 그 인물의 **인물**, 그 장의 **장면**을 이어 붙여 쓴다. 한 번에 한 장씩 만든다.
4. 만들 때마다 [검사](#검사)를 하고 미리보기 두 장을 눈으로 본다. 어긋난 점이 있으면 그 점만 짚어 다시 고친다. 한 장에 다섯 번까지 해 본다. 그래도 안 되면 가장 나은 것을 두고 다음 장으로 넘어가며, 무엇이 어긋났는지 보고한다.
5. 사용 한도에 걸리면 다른 방법으로 때우지 말고 멈춘다. 어디까지 됐는지 보고한다.
6. 검사를 통과시키려고 그림을 늘이거나 줄이거나 덧칠하지 않는다. 좌우를 뒤집지 않는다. 문양과 가방끈의 방향이 틀어진다.
7. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Draw ONE character for a game cut-in: at the moment of a special move this picture rushes across the screen for one second. It must read at a glance: one clear face, one clear emotion, one clear gesture.

The FIRST image is the approved original drawing of the character, enlarged. It decides WHO this is and HOW IT IS PAINTED: the face (its shape, the eyes, the thin eyebrows, the tiny nose, the small mouth), the hair, the colours and above all the soft, hand-painted look. It is blurry only because it was enlarged: keep its softness, not its blur.
The SECOND image is a finished cut-in of the same character. Take from it the size of the head, its height in the picture and the thickness of the lines. Do NOT copy its pose, gesture, prop or expression.
The THIRD image shows the clothes from all sides. The FOURTH image is the emblem on the sleeves.

WHO: a slim student in the late teens who reads as a girl with short hair, cool and a little tomboyish: soft cheeks, a short lower face, a small chin, a slim neck, slender hands. Not a child, not chibi, not an adult man.

STYLE, as in the FIRST image:
- Soft, rounded, slightly chunky shapes. The hair is a few big, soft locks with round tips, not many thin sharp spikes.
- The dark outline is rather thick and soft, strongest around the silhouette, and its width varies. Few lines inside the shapes. No thin, even, vector-like lines.
- The shading is painted: gentle, gradual transitions, muted colours, low contrast. The shine on the hair is a soft, broken band, not hard white-edged streaks.
- The clothes are large, quiet areas with only a few soft folds. No hard-edged, triangular shadows.
- NOT crisp cel shading, NOT a screenshot from a TV anime, not vector art, not glossy, not 3D. It is a finished, detailed painting all the same: soft, but not blurred.

NEVER: blush or coloured cheeks, hatching or small lines on the cheeks or nose, eyelashes or lash tips, a fang or pointed tooth, make-up, jewellery, tears, sweat drops, blood, wounds.

FRAMING: landscape 3:2, the character from the chest up, near the middle. The hair begins just below the upper edge. The body is cut off ONLY by the bottom edge. Hair, hands and props stay completely inside the picture, with empty green above, on the left and on the right.
THE GAME HIDES THE LOWEST THIRD OF THE PICTURE. The hands and the prop, everything that tells the story, must be in the UPPER TWO THIRDS: beside the head, at the shoulders or at the collar, not at the belt. They never cover the eyes or the mouth, and they touch the figure: nothing floats loose.
No more than two hands, each with five fingers.

"LEFT" and "RIGHT" always mean the sides of the PICTURE, not of the character.
BACKGROUND: flat pure green #00FF00, perfectly even; no green on the character. No band, no speed lines, no sparks, no glow, no shadow on the ground, no text, no frame, no watermark.
```

## 인물: 보존관

```text
A dark blue-violet bob with soft fringe; grey-violet eyes, usually tired. A long navy coat with cream trim along the lapels and on the shoulders, over a dark grey waistcoat, a white shirt collar and a small dark tie. Two cream bands on each cuff. On the RIGHT side of the chest sits a round cream badge, from which a plain white ID card hangs on a thin dark cord; the card shows only one grey square, no text, no face. The emblem of the fourth image is in cream on both upper arms, undistorted where it can be seen.
```

## 인물: 러다이트

```text
Tousled dark brown hair with soft, round, curling tips; reddish brown eyes. A hooded charcoal grey coat, never near-black, with a light ash grey panel on each shoulder; the hood is DOWN and shows its bright red lining around the neck. Under it a dark high collar with a pale zip. A bright red strap with steel buckles ALWAYS runs from the shoulder on the RIGHT side down to the LEFT. The emblem of the fourth image is in bright red on both upper arms, undistorted where it can be seen.
```

## 장면 1: `23-guardian-cut-attack-3.png`

```text
THE MOMENT: the tired temporary worker has had enough and shows the badge.
The FIFTH image, grey and blurred, decides ONLY the pose: the turn of the body, the tilt of the head, the raised hand. Paint it new, in the colours and the style of the first image.
The body is turned three quarters toward the RIGHT, upright; the chin is slightly down, the eyes look to the RIGHT from under the fringe. The usually sleepy eyes have turned sharp: upper eyelids low and straight, the thin eyebrows drawn together, a cold, exact gaze; the mouth is a small firm line. Calm and dangerous, not shouting, not furious, not sad.
The hand on the LEFT side holds up the white ID card between two fingers beside the chin, as a detective shows a badge; the thin dark cord runs from the card down to the round cream badge on the chest. The card does not cover the face. There is only this ONE card. The other arm hangs down, its hand out of the picture.
```

## 장면 2: `24-guardian-cut-hit-2.png`

```text
THE MOMENT: somebody has broken into the archive, and nobody told the temporary worker.
The FIFTH image, grey and blurred, decides ONLY the pose: the turn of the body, the tilt of the head, the open hand, the flying card. Paint it new, in the colours and the style of the first image.
The body is turned three quarters toward the LEFT and thrown back a little, the head tipped to the RIGHT. The eyes are wide open with small pupils and look to the LEFT, the thin eyebrows high, the mouth open in a short, startled gasp, small and round. Taken by surprise and a little comical, not in pain, not angry, not crying. Hair and coat collar are swept to the RIGHT.
The hand on the LEFT side is raised in front of the shoulder, open, the palm toward the viewer, the five fingers spread. It is a little nearer to the body than in the fifth image. The white ID card has jumped up on its thin dark cord and hangs in the air beside the shoulder on the RIGHT side; the cord runs unbroken from the card to the round cream badge. There is only this ONE card.
```

## 장면 3: `32-luddite-cut-dodge.png`

```text
THE MOMENT: fifteen seconds of chasing, and nobody has laid a hand on this one.
The body has just swung out of the way: it leans clearly to the LEFT, the shoulder on the RIGHT side higher than the other, while the face is turned three quarters to the RIGHT, back to the pursuer. Loose hair, hood and strap still swing to the RIGHT. Light on the feet, playful, dynamic.
One eye winks, drawn as one clean curved line; the other looks to the RIGHT, bright and amused. One eyebrow is up. A lopsided, closed-lipped smile, small. "Too slow." Cheeky and friendly, not mean, no tongue, no teeth.
The hand on the LEFT side gives a lazy two-finger salute: index and middle finger together, straight, just beside the temple, the other fingers folded, the back of the hand toward the viewer. The fingers do not cover the eye. The other arm hangs down, its hand out of the picture. No spanner, no paper.
```

## 장면 4: `33-guardian-cut-dodge.png`

```text
THE MOMENT: the attack has missed for the last time, and the temporary worker is not impressed.
The body has just stepped aside: it leans a little to the LEFT, while the face is turned three quarters to the RIGHT, the chin up. The bob, the coat collar and the ID card on its cord still swing to the RIGHT; everything else is already calm again. That contrast is the joke.
BOTH eyes are peacefully closed, each drawn as ONE clean curved line without lashes; the thin eyebrows are relaxed and a little raised. The lips are slightly open in a tiny, bored sigh. Completely composed, almost sleepy, not smug, not sad.
The hand on the LEFT side straightens the knot of the small dark tie: the forearm comes up in front of the chest, thumb and two fingers hold the knot directly under the collar, well below the chin. The other arm hangs down, its hand out of the picture. No book, no switch.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutin.py assets/characters/v2/23-guardian-cut-attack-3.png
```

마지막 줄이 `PASS`여야 한다. 크기, 둘레의 여백, 아래로 이어진 몸, 떨어져 나온 조각, 인물에 묻은 초록, 코트의 색, 다른 컷과 자세가 겹치지 않는지를 잰다. 나머지는 `output/work/character-look/`에 생기는 두 장을 눈으로 본다.

`check-….png`는 **게임에서 보이는 모습**이다. 그림의 아래쪽은 띠에 잘린다.

- [ ] 작게 줄여 봐도 어떤 감정이고 무엇을 하는지 바로 안다. 손과 소품이 띠 위로 다 보인다.
- [ ] 보는 쪽이 맞다. 2번만 왼쪽, 나머지는 모두 오른쪽이다.

`check-…-face.png`는 원화, 견줄 컷, 새 그림을 왼쪽부터 나란히 놓은 것이다. 1번과 2번은 가운데에 **바꿀 예전 컷**이, 3번과 4번은 지난번에 잘 나온 컷이 온다.

- [ ] **화풍이 원화(맨 왼쪽)와 같다.** 선이 굵고 부드러우며, 명암이 서서히 변한다. 1번과 2번은 가운데의 예전 컷보다 눈에 띄게 부드러워야 한다. 비슷하면 다시 그린다.
- [ ] 1번과 2번은 예전 컷과 자세와 표정이 같다. 딱딱하던 그림체만 바뀌었다.
- [ ] 원화와 같은 사람이다. 턱이 길어지거나 어깨가 벌어지지 않았다.
- [ ] 머리의 크기와 높이가 가운데 컷과 비슷하다.
- [ ] **홍조, 볼의 빗금, 속눈썹, 송곳니가 없다.** 감은 눈은 매끈한 선 하나다.
- [ ] 러다이트의 빨간 끈은 그림의 오른쪽 어깨에서 왼쪽 아래로 내려간다. 보존관의 둥근 배지는 그림의 오른쪽 가슴에 있다.
- [ ] 사원증은 한 장뿐이고 글자가 없다. 끈이 배지까지 이어진다.
- [ ] 손은 두 개까지, 손가락은 다섯 개다. 팔이 이상한 데서 나오지 않는다.
- [ ] 번개, 속도선, 빛, 워터마크가 없다. 배경은 단색 초록이다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 미리보기의 위치를 알려 준다. 장마다 몇 번 만에 나왔는지, 마음에 걸리는 점이 있으면 함께 적는다.
