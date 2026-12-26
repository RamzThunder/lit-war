# 방해 컷 두 장 새로 그리기 (Codex용)

> **이 주문서로 그리지 않는다.** 보존관 두 장까지 나온 뒤 [일곱째 주문서](ART-ORDER-CUTIN-7.md)로 바꿨다. 아래는 기록이다.

방해 공작을 할 때 뜨는 얼굴 컷 두 장을 **처음부터 다시** 그린다. 지금까지의 29번과 30번은 고칠수록 나빠졌다. 원인은 셋이다.

- **자세가 너무 어려웠다.** 작은 스패너를 두 손으로 쥐는 것, 띠를 두 손으로 턱 밑에서 당기는 것. 한 번에 잘 나온 컷은 모두 **한 손에 물건 하나**이고 반대 팔은 화면 밖에 있다.
- **얼굴의 각도가 어중간했다.** 보존관의 얼굴은 정면과 옆 사이에서 매번 무너졌다. 원화에는 완전한 옆모습이 있으니, 이번에는 두 인물 모두 그것을 그대로 따른다. 옆모습 컷은 아직 하나도 없어서 새롭기도 하다.
- **고친 그림을 또 고쳤다.** 손을 고치면 얼굴이 무너지고, 무너진 얼굴이 다음 그림의 기준이 됐다.

그래서 **한 손에 물건 하나**로 바꾸고, 고치지 않고 매번 새로 뽑는다. 대신 얌전히 서 있으면 안 된다. 힘은 **몸의 기울기, 앞으로 튀어나오는 소품, 날리는 머리**로 준다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 게임에서 나오는 때 | 한눈에 보일 것 | 얼굴 |
|---|---|---|---|---|---|
| 1 | `30-guardian-cut-sabotage-6a.png`, `6b`, `6c` | 보존관 | 상대 통로를 막을 때 | 앞으로 내디디며 줄무늬 차단봉을 길 한가운데 **쾅 꽂음** | **완전한 옆모습**, 오른쪽을 봄 |
| 2 | `29-luddite-cut-sabotage-6a.png`, `6b`, `6c` | 러다이트 | 상대 단말기를 부술 때 | 몸을 활처럼 당기며 스패너를 **한 손으로** 머리 뒤까지 젖힘, 내려치기 직전 | **완전한 옆모습**, 오른쪽을 봄 |

위에서부터 그린다. 중간에 멈춰도 앞의 그림부터 쓸 수 있다.

## 가장 중요한 규칙

1. **새 대화에서 시작한다.** 앞서 29번이나 30번을 그리던 대화를 이어서 쓰지 않는다.
2. **`29-…`와 `30-…`로 시작하는 예전 그림은 열어 보지도, 참고 이미지로 넣지도 않는다.** 예전 주문서(`ART-ORDER-CUTIN-3.md`, `-5.md`)의 29번과 30번 장면도 따르지 않는다.
3. **나온 그림을 편집하지 않는다.** 마음에 안 들면 아래의 참고 이미지 다섯 장과 프롬프트로 처음부터 새로 뽑는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알린다. 방금 나온 그림을 다시 넣지 않는다.
4. **뻣뻣하면 실패다.** 지난 그림들은 몸이 막대기처럼 굳어 있었다. 얼굴이 잘 나왔어도 몸이 뻣뻣하면 남기지 않고 새로 뽑는다. 다섯째 밑그림은 자리를 알려 주는 것일 뿐이니, 그보다 **더 크게, 더 유연하게** 움직여도 된다. 덜 움직이면 안 된다.
5. **한 그림에 세 장을 남기고 멈춘다.** [검사](#검사)를 통과한 것을 `a`, `b`, `c`로 모두 남긴다. 고르는 것은 선생님이 한다. 하나로 줄이거나 섞지 않는다. 한 그림에 여섯 번까지 뽑아 보고, 그래도 세 장이 안 되면 통과한 것만 두고 다음으로 넘어가며 무엇이 어긋났는지 보고한다.

## 참고 이미지

한 장을 만들 때 이 순서로 **다섯 장만** 넣는다.

| | 1번 (보존관) | 2번 (러다이트) |
|---|---|---|
| 첫째 (**얼굴과 화풍**: 원화를 확대한 것) | `assets/characters/v2/guide/cutin-guardian-side.png` (원화의 옆모습) | `assets/characters/v2/guide/cutin-luddite-side.png` (원화의 옆모습) |
| 둘째 (머리의 크기, 선의 굵기: 잘 나온 컷) | `assets/characters/v2/28-guardian-cut-win.png` | `assets/characters/v2/27-luddite-cut-win.png` |
| 셋째 (옷) | `assets/characters/v2/01-guardian-model.png` | `assets/characters/v2/02-luddite-model.png` |
| 넷째 (소매의 문양) | `assets/concept/logos/guardian-logo.png` | `assets/concept/logos/luddite-logo.png` |
| 다섯째 (**자리만**: 거친 회색 밑그림) | `assets/characters/v2/guide/pose-guardian-post.png` (지움) | `assets/characters/v2/guide/pose-luddite-spanner.png` |

**얼굴과 화풍의 기준은 언제나 첫째, 원화다.** 원화는 뭉글뭉글하고 부드럽다. 흐릿한 것은 확대했기 때문이니 흐림까지 따라 하지는 않는다.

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

The FIRST image is the approved original drawing of the character, enlarged. It decides WHO this is and HOW IT IS PAINTED: the face (its shape, the eyes, the thin eyebrows, the tiny nose, the small mouth), the hair, the colours and above all the soft, hand-painted look. It is blurry only because it was enlarged: keep its softness, not its blur.
The SECOND image is a finished cut-in of the same character. Take from it the size of the head and the thickness and softness of the lines. Do NOT copy its pose, gesture, prop or expression.
The THIRD image shows the clothes from all sides. The FOURTH image is the emblem on the sleeves.
The FIFTH image is a rough grey sketch. It decides ONLY the layout: where the head, the body, the raised hand and the prop are, how large the prop is and how it leans. Its hand and its prop are clumsy, its face is smudged on purpose: draw them properly, in the colours and the style of the FIRST image.

WHO: a slim student in the late teens who reads as a girl with short hair, cool and a little tomboyish: soft cheeks, a short lower face, a small chin, a slim neck, slender hands. Not a child, not chibi, not an adult man.

MOTION, as important as the face: this is one frame out of the middle of a fast, powerful move. NOT a portrait, NOT someone standing and holding a thing, NOT a stiff doll.
- ONE flowing curve runs through the whole figure, from the hip through the back and the neck to the head. The spine is bent, never a straight upright column. The hip stays behind, the chest and the head go first.
- The shoulders are tilted and turned; one is pushed far forward or pulled far back. The neck follows, the head is ahead of the chest.
- Joints are bent and loaded: a bent elbow, a cocked wrist, a fist that really squeezes. No arm like a straight tube.
- The weight and the force can be felt in the cloth: folds pull from the shoulder and the elbow toward the hand, the sleeve bunches up at the bend.
- Hair, collar and coat lag behind in big, soft waves and show where the body came from.
- The FIRST and THIRD images stand still because they are reference drawings. Take the face and the clothes from them, NEVER their posture. The FIFTH image is stiffer than the result must be: go further than it, never less far.
All motion is in the pose: no speed lines, no blur, no effects.

STYLE, as in the FIRST image:
- Soft, rounded, slightly chunky shapes. The hair is a few big, soft locks with round tips, not many thin sharp spikes.
- The dark outline is rather thick and soft, strongest around the silhouette, and its width varies. Few lines inside the shapes. No thin, even, vector-like lines.
- The shading is painted: gentle, gradual transitions, muted colours, low contrast. The shine on the hair is a soft, broken band, not hard white-edged streaks.
- The clothes are large, quiet areas with only a few soft folds. No hard-edged, triangular shadows.
- NOT crisp cel shading, NOT a screenshot from a TV anime, not vector art, not glossy, not 3D. It is a finished, detailed painting all the same: soft, but not blurred.

NEVER: blush or coloured cheeks, hatching or small lines on the cheeks or nose, eyelashes or lash tips, a fang or pointed tooth, make-up, jewellery, tears, sweat drops, blood, wounds.

FRAMING: landscape 3:2, the character from the chest up, near the middle. The hair begins just below the upper edge. The body is cut off ONLY by the bottom edge. Hair, hands and props stay completely inside the picture, with empty green above, on the left and on the right.
THE GAME HIDES THE LOWEST THIRD OF THE PICTURE. The hands and the prop, everything that tells the story, must be in the UPPER TWO THIRDS: beside the head, at the shoulders or at the collar, not at the belt. They never cover the eyes or the mouth, and they touch the figure: nothing floats loose.
EXACTLY ONE hand can be seen, holding ONE prop. The other arm and its hand are out of sight. Never add a second hand.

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

## 장면 1: `30-guardian-cut-sabotage-6a.png`

```text
THE MOMENT: one long step into the way, and the barrier post hits the floor. Nobody passes.
THE VIEW IS A FULL PROFILE, exactly as in the FIRST image: the character faces the RIGHT edge of the picture. Only ONE eye, ONE ear and ONE side of the face can be seen. Not a three-quarter view: the head of the second image is turned differently, do not copy that.
THE POSE: the figure lunges to the RIGHT. Head and body lean forward together, about 17 degrees. The back is one long bow: the hip far behind at the lower LEFT, the chest pushed out, the head in front of everything. The near shoulder is thrown forward, under the chin. The near arm, the only one that can be seen, has just driven the post down: the upper arm goes down and forward, the elbow is BENT and low, the forearm comes up to the fist, the wrist is cocked. The whole weight of the body hangs on this arm. The fist is at the height of the chin, about half a head in front of the face. The far arm is hidden behind the body.
Hair, collar and the back of the coat are blown to the LEFT, left behind by the step: a few big, SOFT, rounded locks, not sharp spikes.
THE PROP: the fist holds ONE straight, thick barrier post, upright in front of the character like a staff planted in the ground. It is as thick as the wrist, with broad diagonal stripes in worn ochre yellow and dull black and a plain dark steel cap on top. It leans a little to the RIGHT at the top, reaches from the height of the hair down through the fist, and leaves the picture at the bottom edge. ONLY the post is rigid and straight, nothing else in the picture is; it has the same width all the way; the part above and the part below the fist lie on one line. No lamp, no text, no sign. The post does not touch or cover the face: clear green can be seen between the nose and the post.
THE HAND: one closed fist wrapped around the post, seen from the side of the fingers, the thumb closed over them. Behind it the white shirt cuff and the wide navy cuff with its two cream bands.
THE FACE IS THE PROFILE OF THE FIRST IMAGE: the same soft forehead under the fringe, the same small, slightly turned-up nose, the same small lips and short, round little chin, the same large eye. Do not make the nose, the chin or the jaw longer or sharper, do not make the character older. Only the mood changes: the eye is narrowed and fixed on somebody on the RIGHT, the upper eyelid low and straight, the thin eyebrow lowered, the mouth a small, firm line. Cold, exact, unstoppable; not shouting, not snarling, not sad.
THE CLOTHES IN PROFILE, as in the side view of the THIRD image: the emblem is on the near upper arm and turns with the raised sleeve; the round badge and the ID card hang at the front edge of the coat and swing to the LEFT. No earring.
```

## 장면 2: `29-luddite-cut-sabotage-6a.png`

```text
THE MOMENT: the spanner is as far back as it goes. A split second later it comes down on the terminal.
THE VIEW IS A FULL PROFILE, exactly as in the FIRST image: the character faces the RIGHT edge of the picture. Only ONE eye, ONE ear and ONE side of the face can be seen. Not a three-quarter view: the head of the second image is turned differently, do not copy that.
THE POSE: a drawn bow. The figure throws itself to the RIGHT, about 20 degrees forward: the hip far behind at the lower LEFT, the back arched in one long curve, the chest pushed out, the head thrust forward in front of everything, the chin down. The near arm, the only one that can be seen, is pulled back as far as it goes, like a thrower's: the upper arm runs from the shoulder back to the LEFT, the elbow is BENT sharply and far behind the body, the forearm comes up, the fist is behind the hair at the height of the eye, the wrist is cocked. The near shoulder is dragged up and back by the arm; the sleeve is stretched at the shoulder and bunched up in the elbow. The far arm is hidden behind the body. No arm hangs down at the side.
The hair and the hood are blown to the LEFT, left behind by the lunge: a few big, SOFT, curling locks, not sharp spikes.
THE PROP: this ONE hand holds ONE plain steel spanner near its lower end, like a hammer. It is large and heavy, as long as the head is high. From the fist it points up and back to the LEFT, on a diagonal, away from the head. At the far end is the open jaw, a simple U; just below the fist the small ring end comes out, on the same straight line. ONLY the spanner is rigid and straight, nothing else in the picture is. It does not touch or cover the face.
THE HAND: one closed fist wrapped around the shaft, seen from the side of the fingers, the thumb closed over them.
THE FACE IS THE PROFILE OF THE FIRST IMAGE: the same soft forehead under the fringe, the same small nose, the same short, round little chin, the same large eye. Do not make the nose, the chin or the jaw longer or sharper, do not make the character older. Only the mood changes: the eye is wide open and bright, fixed on the target at the lower RIGHT, the thin eyebrow drawn down, the mouth open in one short shout, small, with a plain even row of teeth. Fierce and full of joy, not hateful.
THE CLOTHES IN PROFILE, as in the side view of the THIRD image: the hood lies behind the neck, the collar stands open and shows its red lining at the throat; the ash grey panel is on the near shoulder, the emblem on the near upper arm, turned with the raised sleeve. In this view the red strap lies over the FAR shoulder: at most a short piece of it shows on the chest. Do not put it over the near shoulder.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutin.py assets/characters/v2/30-guardian-cut-sabotage-6a.png
```

마지막 줄이 `PASS`여야 한다. 그다음 `output/work/character-look/`에 생기는 두 장을 눈으로 본다. `check-….png`는 게임에서 보이는 모습이고, `check-…-face.png`는 왼쪽이 원화, 오른쪽이 새 그림이다. 왼쪽에 나오는 원화는 정면이니, 얼굴 선은 원화의 옆모습(`guide/cutin-guardian-side.png`, `guide/cutin-luddite-side.png`)을 따로 열어 견준다. 가운데는 지금 게임에 있는 그림이니 견주지 않는다.

- [ ] **원화와 같은 사람이다.** 턱이 길어지거나 뾰족해지지 않았고, 눈의 크기와 사이가 같다. 어긋나면 다른 것이 다 좋아도 다시 뽑는다.
- [ ] 화풍이 원화와 같다. 선이 굵고 부드러우며 명암이 서서히 변한다.
- [ ] **뻣뻣하지 않다.** 원화와 같은 사람인지와 이것, 둘 중 하나라도 어긋나면 다시 뽑는다.
  - [ ] 허리에서 머리까지 휘어진 선 하나로 이어진다. 등이 곧게 서 있지 않다.
  - [ ] 팔꿈치가 굽었고, 소매가 접힌 곳에 주름이 몰린다. 팔이 막대기 같지 않다.
  - [ ] 양어깨의 높이가 다르고, 머리가 가슴보다 앞으로 나갔다.
  - [ ] 머리와 코트 자락이 부드럽게 크게 뒤로 날린다.
  - [ ] 다섯째 밑그림과 나란히 놓으면 그만큼, 또는 그보다 더 움직인다.
- [ ] 얼굴이 **완전한 옆모습**이다. 눈이 하나만 보이고, 코와 입술과 턱의 선이 원화의 옆모습과 같다. 코나 턱이 길고 뾰족하면 다시 뽑는다.
- [ ] 팔은 하나만 보인다. 든 팔 말고 옆에 늘어뜨린 팔이 또 있으면 안 된다. 손가락은 다섯 개고, 물건이 주먹을 곧게 지나간다.
- [ ] 1번의 차단봉은 주먹 위아래가 한 직선이고 얼굴에 닿지 않는다. 2번의 스패너는 휘지 않았고 얼굴을 가리지 않는다. 빨간 끈이 가까운 쪽 어깨에 걸려 있지 않다.
- [ ] **너무 넓지 않다.** 검사 도구가 알려 주는 왼쪽 여백과 오른쪽 여백을 더해 30%가 넘는다. 넘지 않으면 휴대폰에서 소품이 잘린다.
- [ ] 작게 줄여 봐도 무엇을 들었는지 바로 안다. 얼굴을 가리지 않는다.
- [ ] 홍조, 볼의 빗금, 속눈썹, 송곳니, 글자, 번개, 워터마크가 없다. 배경은 단색 초록이다.

## 보고

남긴 그림의 이름, 장마다 검사 도구의 마지막 줄, 마음에 걸리는 점을 한 줄씩 적는다.
