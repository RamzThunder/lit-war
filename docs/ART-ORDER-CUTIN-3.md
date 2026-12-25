# 얼굴 컷 더 그리기 (Codex용)

**끝난 주문.** 여섯 장 모두 게임에 들어갔다. 아래는 그때의 주문 기록이다.

특수 행동을 하는 순간 캐릭터 얼굴이 화면 아래에 1초쯤 떴다가 들어간다. 지금은 얼굴 네 장을 열 가지 상황에 돌려 쓴다. 한 장을 다시 그리고 다섯 장을 더해서, 상황마다 제 얼굴이 나오게 한다. 띠와 글자와 효과는 게임이 그리므로 **인물만** 그린다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 게임에서 나오는 때 | 한눈에 보일 것 | 보는 쪽 |
|---|---|---|---|---|---|
| 1 | `26-luddite-cut-hit-2.png` | 러다이트 | 침입이나 함정에 당했을 때 | 이를 악물고 분해함 | **왼쪽** |
| 2 | `27-luddite-cut-win.png` | 러다이트 | 침입에 성공했을 때 | 빼낸 옛 기록을 들고 웃음 | 오른쪽 |
| 3 | `28-guardian-cut-win.png` | 보존관 | 침입에 성공했을 때 | 되찾은 책을 어깨에 얹고 처음으로 웃음 | 오른쪽 |
| 4 | `29-luddite-cut-sabotage.png` | 러다이트 | 상대 단말기를 부술 때 | 스패너를 두 손으로 크게 휘두름 | 오른쪽 |
| 5 | `30-guardian-cut-sabotage.png` | 보존관 | 상대 통로를 막을 때 | 노랑과 검정 줄무늬 통제 띠를 팽팽히 당김 | 오른쪽 |
| 6 | `31-guardian-cut-trap.png` | 보존관 | 놓아 둔 함정이 터질 때 | 스위치를 누르며 다 알고 있었다는 미소 | 오른쪽 |

위에서부터 그린다. 중간에 멈춰도 앞의 그림부터 쓸 수 있다. 1번은 자세가 좋은 첫 그림(`26-luddite-cut-hit.png`)이 있으나, 얼굴이 원화보다 남자답고 화풍이 딱딱해서 다시 그린다.

## 참고 이미지

한 장을 만들 때 이 순서로 넣는다.

| | 러다이트 | 보존관 |
|---|---|---|
| 첫째 (**얼굴과 화풍**: 원화를 확대한 것) | `assets/characters/v2/guide/cutin-luddite.png` | `assets/characters/v2/guide/cutin-guardian.png` |
| 둘째 (머리의 크기와 자리만: 확정된 컷) | `assets/characters/v2/25-luddite-cut-attack-2.png` | `assets/characters/v2/23-guardian-cut-attack.png` |
| 셋째 (옷) | `assets/characters/v2/02-luddite-model.png` | `assets/characters/v2/01-guardian-model.png` |
| 넷째 (소매의 문양) | `assets/concept/logos/luddite-logo.png` | `assets/concept/logos/guardian-logo.png` |

다섯째는 이 장에만 넣는다.

| 그림 | 다섯째 | 볼 것 |
|---|---|---|
| 1번 | `assets/characters/v2/guide/pose-luddite-hit.png` | 자세만. 얼굴을 따라 하지 않게 회색으로 흐려 두었다 |
| 5번 | `assets/map/barricade.png` | 줄무늬의 색만 |
| 6번 | `assets/map/trap.png` | 스위치의 재질과 색만 |

**화풍의 기준은 원화다.** 원화는 뭉글뭉글하고 부드럽다. 지난번 컷들은 원화보다 선이 가늘고 명암이 딱 떨어져서 TV 애니메이션 같다는 지적을 받았다. 특히 보존관 컷(23번)이 그렇다. 그래서 확정된 컷에서는 크기와 자리만 가져오고, 그 그림체는 따라 하지 않는다. 원화를 확대한 그림이 흐릿한 것은 확대했기 때문이니, 흐림까지 따라 하지는 않는다.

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
The SECOND image is an earlier cut-in. Take from it ONLY the size of the head, its height in the picture and how a turned head sits on the shoulders. Its lines are thinner and its shading is harder than wanted: do NOT copy its style, pose, gesture or expression.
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

## 인물: 러다이트

```text
Tousled dark brown hair with soft, round, curling tips; reddish brown eyes. A hooded charcoal grey coat, never near-black, with a light ash grey panel on each shoulder; the hood is DOWN and shows its bright red lining around the neck. Under it a dark high collar with a pale zip. A bright red strap with steel buckles ALWAYS runs from the shoulder on the RIGHT side down to the LEFT. The emblem of the fourth image is in bright red on both upper arms, undistorted where it can be seen.
```

## 인물: 보존관

```text
A dark blue-violet bob with soft fringe; grey-violet eyes, usually tired. A long navy coat with cream trim along the lapels and on the shoulders, over a dark grey waistcoat, a white shirt collar and a small dark tie. Two cream bands on each cuff. On the RIGHT side of the chest sits a round cream badge, from which a plain white ID card hangs on a thin dark cord; the card shows only one grey square, no text, no face. The emblem of the fourth image is in cream on both upper arms, undistorted where it can be seen.
```

## 장면 1: `26-luddite-cut-hit-2.png`

```text
THE MOMENT: the plan has just failed, by one second.
The FIFTH image, grey and blurred, decides ONLY the pose: the body turned three quarters toward the LEFT, the shoulders hunched, the head tipped back a little to the RIGHT, one forearm raised across the chest with a closed fist below the chin. Paint it new, in the colours and the style of the first image.
The face is the face of the first image with another expression: one eye squeezed shut, drawn as one clean curved line; the other glares to the LEFT. The thin eyebrows are drawn together. The mouth is SMALL, the teeth clenched in one plain, narrow, even row, the corners pulled down. Frustrated and stubborn, not in pain, not ugly. Some locks of hair fly up and to the RIGHT. No spanner.
```

## 장면 2: `27-luddite-cut-win.png`

```text
THE MOMENT: the raid has worked, and the stolen record is in the hand.
The body is turned three quarters toward the RIGHT and leans back a little, relaxed; the chin is up, the eyes look to the RIGHT. A short, bright laugh: the mouth open, but small, the eyes narrowed with delight, both of them open. Cheeky and free, happy rather than mean.
The hand on the LEFT side holds up the trophy beside the hair: ONE old, yellowed sheet of paper, folded once and a little worn at the edges, pinched between two fingers. On it only a few faint grey lines, no readable writing. It is as large as the hand and does not cover the face. The other arm hangs down, its hand out of the picture. No spanner.
```

## 장면 3: `28-guardian-cut-win.png`

```text
THE MOMENT: the tired temporary worker has brought a record back, and is allowed to be proud for once.
The body is turned three quarters toward the RIGHT, upright and loose; the head is tilted a little to the LEFT, the eyes look to the RIGHT. The upper eyelids are half lowered, but the eyes are warm and awake; one corner of the mouth goes up in a small, dry, satisfied smile, the lips closed. Quiet triumph, not a grin.
The hand on the LEFT side rests ONE small old book with a plain brown cover against the shoulder of that side, the back of the book up, as others would shoulder a tool. The book is closed, without title or pictures, and its upper end is beside the hair. The ID card hangs quietly from the badge. The other arm hangs down, its hand out of the picture.
```

## 장면 4: `29-luddite-cut-sabotage.png`

```text
THE MOMENT: half a second before the spanner hits the terminal.
The most dynamic picture of all: the body is twisted and leans forward toward the RIGHT, the shoulder on the RIGHT side in front; the head is low between the shoulders, the eyes fixed on a point at the lower RIGHT, outside the picture. Eyebrows down, eyes wide and bright, the mouth open in one short shout, small, with a plain row of teeth. Fierce and full of joy, not hateful.
BOTH hands grip one plain steel spanner like a bat, drawn back over the shoulder on the LEFT side: the fists are beside the jaw on the LEFT, the spanner points up and to the LEFT, behind the hair, and is completely inside the picture. The hair and the strap swing to the LEFT.
```

## 장면 5: `30-guardian-cut-sabotage.png`

```text
THE MOMENT: this way is closed, by regulation.
The body is turned three quarters toward the RIGHT, upright; the head is lowered a little, the eyes look to the RIGHT, straight at whoever wanted to pass. Eyelids low and straight, eyebrows a little drawn together, the mouth a small, firm line. Strict and unmoved, like an official who has heard every excuse.
BOTH hands hold ONE strip of barrier tape and pull it tight in front of the collar: the fist on the LEFT side at the height of the chin, the fist on the RIGHT side at the height of the shoulder, so that the tape runs slightly downhill to the RIGHT. A short end hangs from each fist. The tape is as wide as the hand and has diagonal stripes in the worn ochre yellow and dull black of the FIFTH image: no text, never greenish. It does not cover the chin.
```

## 장면 6: `31-guardian-cut-trap.png`

```text
THE MOMENT: somebody has stepped into the trap, exactly as planned.
The body is turned three quarters toward the RIGHT and leans back a little; the chin is slightly up, the head tilted to the RIGHT, the eyes slide to the RIGHT from under half-lowered lids. One thin eyebrow is raised, the closed lips curve into a thin, knowing smile. Dry and clever: "I knew it." Not evil, not laughing.
The hand on the LEFT side is raised in front of the shoulder of that side and holds a small round switch, as large as the palm, its face toward the viewer: a flat ring of dark worn steel like the FIFTH image, with one pale blue button in the middle. The thumb presses the button. It does not glow. The other arm hangs down, its hand out of the picture. The ID card hangs quietly from the badge.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutin.py assets/characters/v2/26-luddite-cut-hit-2.png
```

마지막 줄이 `PASS`여야 한다. 크기, 둘레의 여백, 아래로 이어진 몸, 떨어져 나온 조각, 인물에 묻은 초록, 코트의 색을 잰다. 나머지는 `output/work/character-look/`에 생기는 두 장을 눈으로 본다.

`check-….png`는 **게임에서 보이는 모습**이다. 그림의 아래쪽은 띠에 잘린다.

- [ ] 작게 줄여 봐도 어떤 감정이고 무엇을 하는지 바로 안다. 손과 소품이 띠 위로 다 보인다.
- [ ] 보는 쪽이 맞다. 1번만 왼쪽, 나머지는 모두 오른쪽이다.

`check-…-face.png`는 왼쪽부터 원화, 확정된 컷, 새 그림을 나란히 놓은 것이다.

- [ ] **화풍이 원화(맨 왼쪽)와 같다.** 선이 굵고 부드러우며, 명암이 서서히 변한다. 가운데 컷처럼 딱 떨어지면 다시 그린다.
- [ ] 원화와 같은 사람이다. 턱이 길어지거나 어깨가 벌어지지 않았다.
- [ ] 머리의 크기와 높이가 가운데 컷과 비슷하다.
- [ ] **홍조, 볼의 빗금, 속눈썹, 송곳니가 없다.**
- [ ] 러다이트의 빨간 끈은 그림의 오른쪽 어깨에서 왼쪽 아래로 내려간다. 보존관의 둥근 배지는 그림의 오른쪽 가슴에 있다.
- [ ] 손은 두 개까지, 손가락은 다섯 개다. 팔이 이상한 데서 나오지 않는다.
- [ ] 문양이 뭉개지지 않았다. 사원증, 종이, 책, 띠에 글자가 없다.
- [ ] 번개, 속도선, 빛, 워터마크가 없다. 배경은 단색 초록이다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 미리보기의 위치를 알려 준다. 장마다 몇 번 만에 나왔는지, 마음에 걸리는 점이 있으면 함께 적는다.
