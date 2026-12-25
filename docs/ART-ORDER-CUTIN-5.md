# 얼굴 컷 세 장 고치기 (Codex용)

**끝난 주문.** 29-2, 30-2, 23-4번이 게임에 들어갔다. 23번은 23-5까지 나왔으나, 코와 입이 두 눈 사이에 더 잘 놓인 23-4번을 쓴다. 아래는 그때의 주문 기록이다.

[지난 주문](ART-ORDER-CUTIN-4.md)의 네 장 가운데 세 장(24-2, 32, 33번)은 그대로 게임에 쓴다. 화풍이 원화와 잘 맞는다. 남은 한 장과 그 전에 나온 두 장에서 **틀린 곳이 하나씩** 보여서, 그곳만 고친다. 새로 그리는 것이 아니다. 자세, 옷, 화풍, 크기, 자리는 이미 좋다.

| 순서 | 고칠 그림 | 저장할 파일 (`assets/characters/v2/`) | 틀린 곳 |
|---|---|---|---|
| 1 | `29-luddite-cut-sabotage.png` | `29-luddite-cut-sabotage-2.png` | 스패너가 아래쪽 손을 지나면서 꺾인다. 위쪽 자루를 곧게 이으면 끝의 고리가 지금 자리보다 오른쪽에 와야 한다. 17도쯤 어긋났다 |
| 2 | `30-guardian-cut-sabotage.png` | `30-guardian-cut-sabotage-2.png` | 얼굴이 너무 많이 돌아갔다. 먼 쪽 눈이 머리카락과 볼에 잘려 가까운 눈의 40%밖에 안 보이고, 코와 입이 얼굴 가장자리로 몰렸다 |
| 3 | `23-guardian-cut-attack-3.png` | `23-guardian-cut-attack-4.png` | 2번과 같다. 눈동자까지 구석에 몰려 곁눈질처럼 보인다 |

## 참고 이미지

한 장을 만들 때 이 순서로 넣는다. **첫째가 고칠 그림이다.** 도구가 편집할 그림을 따로 받으면 첫째를 거기에 넣는다.

| | 1번 | 2번 | 3번 |
|---|---|---|---|
| 첫째 (**고칠 그림**) | `assets/characters/v2/29-luddite-cut-sabotage.png` | `assets/characters/v2/30-guardian-cut-sabotage.png` | `assets/characters/v2/23-guardian-cut-attack-3.png` |
| 둘째 (얼굴과 화풍: 원화) | `assets/characters/v2/guide/cutin-luddite.png` | `assets/characters/v2/guide/cutin-guardian.png` | `assets/characters/v2/guide/cutin-guardian.png` |
| 셋째 (고칠 곳의 견본) | `assets/characters/v2/guide/axis-luddite-sabotage.png` | `assets/characters/v2/guide/turn-guardian-right.png` | `assets/characters/v2/guide/turn-guardian-right.png` |

- `axis-luddite-sabotage.png`: 회색으로 흐린 1번에 **분홍 선**을 그은 것이다. 스패너의 머리부터 끝까지 이 선 위에 있어야 한다. 선 자체는 그리지 않는다.
- `turn-guardian-right.png`: 얼굴을 **얼마나 돌리는지**만 본다. 두 눈의 크기, 눈과 코와 입의 자리, 턱의 자리가 맞는 견본이다. 화풍은 보지 않게 회색으로 흐려 두었다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 첫째 그림을 **편집**한다. 코드(Pillow, SVG, 캔버스 등)로 그리거나 오려 붙여 만들지 않는다.
2. 크기는 그대로 **1536×1024**다.
3. 프롬프트는 **공통**에 그 장의 **고칠 것**을 이어 붙여 쓴다. 한 번에 한 장씩 만든다.
4. 만들 때마다 [검사](#검사)를 한다. 한 장에 다섯 번까지 해 본다. 다시 할 때는 언제나 **원래의 첫째 그림**에서 시작한다. 고친 것을 또 고치면 화풍이 조금씩 무너진다.
5. 다섯 번 안에 안 되면 가장 나은 것을 두고 다음 장으로 넘어가며, 무엇이 어긋났는지 보고한다.
6. 사용 한도에 걸리면 다른 방법으로 때우지 말고 멈춘다. 어디까지 됐는지 보고한다.
7. 좌우를 뒤집지 않는다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Correct ONE mistake in a finished game picture. The FIRST image is the picture to correct. Return the SAME picture with only the change described below.

KEEP exactly as in the first image: the framing, the size and the place of the figure and of the head, the pose, the hands and what they hold, the hairstyle, the clothes, the emblems, all colours, the flat pure green background #00FF00, and above all the soft, hand-painted look: rather thick, soft outlines, gentle gradual shading, few lines. Do not sharpen it, do not add detail, do not turn it into crisp cel shading.
The SECOND image is the original drawing of the character: the same person, the same face, the same softness. It is blurry only because it was enlarged.
The THIRD image is a grey guide. It shows ONLY the point to correct, as described below. Do not copy its greyness, its blur or its lines.

"LEFT" and "RIGHT" always mean the sides of the PICTURE, not of the character.
NEVER add: blush, hatching on the cheeks, eyelashes, a fang, make-up, sweat, sparks, speed lines, glow, text, a watermark.
```

## 고칠 것 1: `29-luddite-cut-sabotage-2.png`

```text
THE MISTAKE: the steel spanner is bent. Above the lower fist it runs in one direction, below it in another, so that the ring at its end sits too far to the LEFT.
THE CORRECTION: the spanner is ONE rigid, perfectly straight steel bar. Its open jaw, the shaft above the upper fist, the short piece between the two fists and the ring at the lower end all lie on ONE straight line, the pink line of the third image. Leave the jaw and the upper shaft where they are and let everything below follow their direction: the ring end comes out of the lower fist further to the RIGHT, close to the cuff, and may be partly hidden by the wrist or the cuff. The shaft has the same width all the way down.
Both fists really hold the bar: it passes through the middle of each closed hand, the fingers wrap around it at a right angle. Turn the lower fist and its wrist a little if they need it. Two hands, five fingers each. Do not draw the pink line.
The face, the hair, the arms, the strap and the coat stay as they are.
```

## 고칠 것 2: `30-guardian-cut-sabotage-2.png`

```text
THE MISTAKE: the face is turned too far. The eye on the RIGHT is cut off by the hair and the edge of the cheek, the nose and the mouth are squeezed against the edge of the face, and a large empty cheek is left on the other side.
THE CORRECTION: redraw ONLY the face inside the hair, turned LESS: about 25 degrees from the front, as in the third image. It is closer to a front view than to a side view.
- BOTH eyes are completely visible, with both corners. The eye on the RIGHT is a little narrower than the other one, about three quarters of its width, never less than two thirds. No hair covers it, and a strip of skin is left between its outer corner and the edge of the face.
- The irises sit only a little to the RIGHT of the middle of the eyes; there is white on both sides of them. The look goes to the RIGHT, but it is not a sideways glance out of the corner of the eye.
- The nose is a tiny mark BETWEEN the two eyes, not below the eye on the RIGHT. The mouth is centred below the nose, and the point of the chin is right below the mouth.
- The edge of the cheek on the RIGHT is one soft curve: in at the eye, a little out at the cheek, then down to the small chin.
The expression stays: eyelids low and straight, thin eyebrows a little drawn together, the mouth a small, firm line. Strict and unmoved. The hair, the ear on the LEFT, the tape and both fists stay as they are; only the fringe above the eye on the RIGHT may be a little shorter. The tape does not cover the chin.
```

## 고칠 것 3: `23-guardian-cut-attack-4.png`

```text
THE MISTAKE: the face is turned too far. The eye on the RIGHT is cut off by the hair, the irises are pushed into the corners of the eyes like a sideways glance, the nose and the mouth are squeezed against the edge of the face, and a large empty cheek is left on the other side.
THE CORRECTION: redraw ONLY the face inside the hair, turned LESS: about 25 degrees from the front, as in the third image. It is closer to a front view than to a side view.
- BOTH eyes are completely visible, with both corners. The eye on the RIGHT is a little narrower than the other one, about three quarters of its width, never less than two thirds. No hair covers it, and a strip of skin is left between its outer corner and the edge of the face.
- The irises sit only a little to the RIGHT of the middle of the eyes; there is white on both sides of them. This character looks straight at somebody who stands on the RIGHT, not out of the corner of the eye.
- The nose is a tiny mark BETWEEN the two eyes, not below the eye on the RIGHT. The mouth is centred below the nose, and the point of the chin is right below the mouth.
- The edge of the cheek on the RIGHT is one soft curve: in at the eye, a little out at the cheek, then down to the small chin.
The expression stays: the usually sleepy eyes have turned sharp, upper eyelids low and straight, thin eyebrows drawn together, a cold, exact gaze, the mouth a small firm line. Calm and dangerous. The hair, the ear on the LEFT, the ID card, its cord and the hand stay as they are; only the fringe above the eye on the RIGHT may be a little shorter.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/cutin.py assets/characters/v2/29-luddite-cut-sabotage-2.png
```

마지막 줄이 `PASS`여야 한다. 나머지는 고친 그림을 **크게 확대해서** 눈으로 본다. 도구는 아래의 것들을 재지 못한다.

1번

- [ ] 스패너의 입 한가운데와 끝 고리의 구멍에 자를 대면, 두 손 사이의 자루가 그 선 위에 있다. 자루의 굵기도 그대로다.
- [ ] 두 주먹이 자루를 제대로 감싼다. 손가락이 다섯 개씩이다. 분홍 선이 남지 않았다.

2번, 3번

- [ ] 먼 쪽(오른쪽) 눈이 양 끝까지 다 보인다. 폭이 가까운 눈의 3분의 2가 넘는다.
- [ ] 먼 쪽 눈의 바깥과 얼굴 가장자리 사이에 살이 조금 보인다.
- [ ] 코가 두 눈 사이에 있다. 입은 그 아래, 턱 끝은 입 바로 아래에 있다.
- [ ] 눈동자 양옆에 흰자가 다 보인다. 곁눈질이 아니다.
- [ ] 원화와 같은 사람이다. `check-…-face.png`에서 왼쪽이 원화다.

모두

- [ ] 첫째 그림과 번갈아 보면 틀린 곳만 바뀌었다. 머리의 크기와 자리, 손, 옷, 문양이 그대로다.
- [ ] 화풍이 딱딱해지지 않았다. 홍조, 볼의 빗금, 속눈썹, 송곳니가 없다.
- [ ] 배경은 단색 초록이다. 워터마크가 없다.

## 보고

고친 그림, 검사 도구의 마지막 결과 전체, 미리보기의 위치를 알려 준다. 장마다 몇 번 만에 나왔는지, 마음에 걸리는 점이 있으면 함께 적는다.
