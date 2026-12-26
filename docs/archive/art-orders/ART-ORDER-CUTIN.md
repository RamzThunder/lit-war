# 얼굴 컷 그리기 (Antigravity · Codex용)

**끝난 주문.** 네 장 모두 검사를 통과했고 자세와 손, 옷은 좋다. 얼굴이 원화보다 남자답게 나와서 [얼굴을 다시 주문했다](ART-ORDER-CUTIN-2.md). 아래는 그때의 주문 기록이다.

격투 게임에서 필살기를 쓸 때처럼, 침입하거나 함정이 터지는 순간 캐릭터의 얼굴이 화면 아래에 1초쯤 떴다가 들어간다. 그 그림을 **진영마다 두 장, 모두 네 장** 그린다. 띠와 글자와 효과는 게임이 그리므로 **인물만** 그린다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 순간 | 보는 쪽 |
|---|---|---|---|---|
| 1 | `25-luddite-cut-attack.png` | 러다이트 | 공격할 때: 씩 웃으며 자신만만 | 그림의 오른쪽 |
| 2 | `26-luddite-cut-hit.png` | 러다이트 | 당했을 때: 이를 악물고 분해함 | 그림의 왼쪽 |
| 3 | `23-guardian-cut-attack.png` | 보존관 | 공격할 때: 피곤하던 눈이 날카로워짐 | 그림의 오른쪽 |
| 4 | `24-guardian-cut-hit.png` | 보존관 | 당했을 때: 당황해서 눈이 커짐 | 그림의 왼쪽 |

공격하는 쪽은 화면 왼쪽에서, 당하는 쪽은 화면 오른쪽에서 나온다. 그래서 보는 쪽이 다르다. **좌우를 뒤집어서 만들면 안 된다.** 문양과 가방끈의 방향이 틀어진다.

## 참고 이미지

한 장을 만들 때 이 순서로 넣는다.

| | 러다이트 | 보존관 |
|---|---|---|
| 첫째 (크기와 자리) | `assets/characters/v2/guide/cutin-luddite.png` | `assets/characters/v2/guide/cutin-guardian.png` |
| 둘째 (인물 원화) | `assets/characters/v2/02-luddite-model.png` | `assets/characters/v2/01-guardian-model.png` |
| 셋째 (소매의 문양) | `assets/concept/logos/luddite-logo.png` | `assets/concept/logos/guardian-logo.png` |
| 넷째 (당했을 때만) | 방금 통과한 `25-luddite-cut-attack.png` | 방금 통과한 `23-guardian-cut-attack.png` |

- **첫째 그림**은 원화의 머리와 어깨를 확대한 것이다. 얼굴이 이만큼 커야 한다. 확대해서 흐릴 뿐이니 흐림은 따라 하지 않고 선명하게 새로 그린다. 자세와 표정은 바꾼다.
- 도구가 **세 장까지만** 받으면(Antigravity) 당했을 때는 셋째를 뺀다. 넷째 그림에 문양이 이미 들어 있다.
- **넷째 그림**은 같은 사람이 같은 그림체로 나오게 하려고 넣는다. 자세는 따라 하지 않는다.

## 작업 규칙

1. **그림 만드는 도구**로 그린다. Codex는 `imagegen` 스킬의 기본 도구(`image_gen`), Antigravity는 내장된 이미지 생성 도구다. 코드(Pillow, SVG, 캔버스 등)로 그리거나 원화를 오려 붙여 만들지 않는다.
2. **가로로 긴 3:2**로, 도구가 낼 수 있는 가장 큰 크기로 만든다. 폭이 1200픽셀보다 커야 한다.
3. 프롬프트는 **공통** 뒤에 그 인물의 **옷**과 그 장의 **장면**을 이어 붙여 쓴다. 한 번에 한 장씩 만든다.
4. 도구가 그림을 다른 폴더에 저장하면 위 표의 이름으로 복사해 넣는다. JPG로 나오면 PNG로 바꿔 저장한다.
5. 만들 때마다 [검사](#검사)를 하고 미리보기를 눈으로 본다. 어긋난 점이 있으면 그 점만 짚어 다시 고친다. 한 장에 다섯 번까지 해 본다.
6. 첫 장이 다섯 번 안에 통과하지 못하면 멈춰서 보고한다. 통과하면 나머지 세 장을 이어서 그린다.
7. 사용 한도에 걸리면 다른 방법으로 때우지 말고 멈춘다. 어디까지 됐는지 보고한다.
8. 검사를 통과시키려고 그림을 늘이거나 줄이거나 덧칠하지 않는다.
9. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Draw ONE character for a game cut-in: at the moment of a special move this picture slides in across the bottom of the screen for one second. It must read at a glance: one clear face, one clear emotion, one clear gesture.

The FIRST attached image shows the approved character enlarged on the canvas. It sets the SIZE of the head and its PLACE: the hair begins just below the upper edge, the chin is about halfway down. It is blurry only because it was enlarged: paint everything new and crisp. The SECOND image is the approved drawing of the character: follow its face, hairstyle, clothes and colours exactly. The THIRD image is the emblem on the sleeves.

KEEP: the same person, a slim, androgynous student in the late teens, with the same face shape, the same eye colour, the same hairstyle and the same clothes as in the second image. Not younger, not older, not chibi.
CHANGE: the turn of the body, the tilt of the head, the expression and the hands, as described below.

Framing: landscape 3:2, the character from the chest up, large, near the middle. The body is cut off ONLY by the bottom edge, where the coat runs out of the picture. Hair, hands and props stay completely inside the picture, with empty green above, on the left and on the right. No more than two hands, each with five fingers. Nothing covers the eyes or the mouth.

"LEFT" and "RIGHT" always mean the sides of the PICTURE, not of the character.

Style: exactly the style of the second image: 2D anime game character, clean dark outlines, crisp cel shading in two or three tones, the same colours. Because the face is larger, the eyes and the hair may have a little more detail. Flat neutral light: no rim light, no glow.
Background: flat pure green #00FF00, perfectly even. No green on the character. No band, no speed lines, no sparks, no lightning, no shadow, no text, no frame, no watermark. No blood, no wounds, no tears.
```

## 옷: 러다이트

```text
Tousled dark brown hair, reddish brown eyes. A hooded charcoal grey coat, never near-black, with a light ash grey panel on each shoulder; the hood is DOWN and shows its bright red lining around the neck. Under it a dark high collar with a pale zip. A bright red strap with steel buckles ALWAYS runs from the shoulder on the RIGHT side down to the LEFT; it never changes sides. The emblem of the third image, a broken double ring like a gun sight crossed by slashes, is in bright red on both upper arms, undistorted where it can be seen.
```

## 옷: 보존관

```text
A dark blue-violet bob with soft fringe, grey-violet eyes. A long navy coat with cream trim along the lapels and on the shoulders, over a dark grey waistcoat, a white shirt collar and a small dark tie. Two cream bands on each cuff. On the RIGHT side of the chest hangs a round cream badge, from which a plain white ID card hangs on a thin cord. The card shows only one grey square: no text, no face. The emblem of the third image, a pointed hexagonal shield with nested brackets, is in cream on both upper arms, undistorted where it can be seen.
```

## 장면 1: `25-luddite-cut-attack.png`

```text
THE MOMENT: the raid begins, and this one has been waiting for it.
The body is turned three quarters toward the RIGHT, leaning a little forward; the head is tilted, the chin slightly up, the eyes look to the RIGHT. A lopsided, confident grin, one corner of the mouth higher, a glimpse of teeth; one eyebrow raised, the eyes narrowed and bright. Playful and sure of winning, not cruel, not evil.
The hand on the LEFT side holds one plain steel spanner that rests on the shoulder of that side; its upper end is beside the hair and completely inside the picture. The other arm hangs down, its hand out of the picture.
```

## 장면 2: `26-luddite-cut-hit.png`

```text
THE MOMENT: an electric shock has just hit, and the plan has failed.
The body is turned three quarters toward the LEFT, the shoulders hunched, the head pulled in and tipped a little to the RIGHT as if pushed back. The teeth are clenched and visible as one clean row, the corners of the mouth pulled down; the eyebrows are drawn together, one eye is squeezed shut, the other glares to the LEFT. Frustrated and stubborn, not frightened, not crying. Some locks of hair fly up and to the RIGHT.
One forearm is raised across the chest as a guard, the hand closed to a fist below the chin. No spanner.
```

## 장면 3: `23-guardian-cut-attack.png`

```text
THE MOMENT: the tired temporary worker has had enough and shows the badge.
The body is turned three quarters toward the RIGHT, upright; the chin is slightly down, the eyes look to the RIGHT from under the fringe. The usually sleepy eyes have turned sharp: upper eyelids low and straight, eyebrows drawn together, a cold, exact gaze; the mouth is a small firm line. Calm and dangerous, not shouting, not furious.
The hand on the LEFT side holds up the white ID card between two fingers beside the chin, as a detective shows a badge; the thin cord runs from the card down to the round cream badge on the chest. The card does not cover the face. The other arm hangs down, its hand out of the picture.
```

## 장면 4: `24-guardian-cut-hit.png`

```text
THE MOMENT: somebody has broken into the archive, and nobody told the temporary worker.
The body is turned three quarters toward the LEFT and thrown back a little, the head tipped to the RIGHT. The eyes are wide open with small pupils, the eyebrows high, the mouth open in a short, startled gasp. Taken by surprise and a little comical, not in pain, not crying. Hair and coat collar are swept to the RIGHT.
One hand is raised in front of the chest on the LEFT side, open, the fingers spread. The white ID card has jumped up on its cord and hangs in the air beside the shoulder on the RIGHT side.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutin.py assets/characters/v2/25-luddite-cut-attack.png
```

마지막 줄이 `PASS`여야 한다. 크기, 둘레의 여백, 아래로 이어진 몸, 떨어져 나온 조각, 인물에 묻은 초록, 코트의 색을 잰다.

얼굴은 도구가 재지 못한다. 그림과, `output/work/character-look/`에 생기는 미리보기 `check-….png`를 보고 확인한다.

- [ ] 원화 옆에 놓았을 때 같은 사람으로 보인다. 나이, 얼굴형, 눈 색, 머리 모양이 같다.
- [ ] 미리보기를 작게 줄여 봐도 어떤 감정인지 바로 안다.
- [ ] 얼굴 크기가 첫째 그림과 비슷하다. 네 장의 얼굴 크기가 서로 비슷하다.
- [ ] 보는 쪽이 맞다. 공격은 오른쪽, 당했을 때는 왼쪽이다.
- [ ] 러다이트의 빨간 끈은 그림의 오른쪽 어깨에서 왼쪽 아래로 내려간다. 보존관의 둥근 배지는 그림의 오른쪽 가슴에 있다.
- [ ] 손은 두 개까지, 손가락은 다섯 개다. 팔이 이상한 데서 나오지 않는다.
- [ ] 문양이 뭉개지지 않았다. 사원증에 글자가 없다.
- [ ] 번개, 속도선, 빛, 글자, 워터마크가 없다. 배경은 단색 초록이다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 미리보기의 위치를 알려 준다. 어떤 도구로 몇 번 만에 나왔는지, 마음에 걸리는 점이 있으면 함께 적는다.
