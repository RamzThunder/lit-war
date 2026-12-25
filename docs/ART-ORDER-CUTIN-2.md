# 러다이트 얼굴 컷 다시 그리기 (Google Flow용)

**끝난 주문.** 1번(`25-luddite-cut-attack-2.png`)이 게임에 들어갔다. 그림에 생긴 송곳니와 홍조와 속눈썹은 지웠다. 2번은 [코덱스에게 새로 주문했다](ART-ORDER-CUTIN-3.md). 아래는 그때의 주문 기록이다.

[첫 주문](ART-ORDER-CUTIN.md)으로 나온 러다이트 두 장은 자세와 옷이 좋다. 그런데 **얼굴이 원화보다 남자답고, 화풍도 원화와 다르다.** 원화는 뭉글뭉글하고 부드러운데, 컷은 딱 떨어지는 TV 애니메이션 같다. 첫 주문서가 "또렷한 셀 명암"을 시킨 탓이다. 원화의 얼굴과 화풍으로 새로 그린다.

| | 원화 | 첫 컷 |
|---|---|---|
| 선 | 굵고 부드러우며, 굵기가 변한다 | 가늘고 고르다 |
| 명암 | 붓으로 칠한 듯 서서히 변한다 | 모서리가 딱 떨어진다 |
| 옷 | 넓고 조용한 면, 주름이 적다 | 뾰족한 세모 그림자가 많다 |
| 머리카락 | 끝이 둥글게 말린 큰 덩어리 | 가늘고 뾰족한 가닥 |
| 얼굴 | 볼이 둥글고 턱과 입이 작다 | 턱이 길고 입이 크고 눈썹이 굵다 |

**보존관은 첫 그림으로 확정이다 (2026-12-25).** `23-guardian-cut-attack.png`와 `24-guardian-cut-hit.png`를 쓴다. 여성스럽게 다시 그린 `23-guardian-cut-attack-2.png`는 쓰지 않는다. 화풍까지 맞출지는 러다이트가 나온 뒤에 정한다.

## 순서

Flow는 웹사이트라서 이 폴더의 파일을 읽거나 저장하지 못한다. 참고 그림을 한 장만 넣어도 되도록, 왼쪽에 원화(얼굴과 화풍), 오른쪽에 회색으로 흐린 첫 컷(자세)을 붙인 판을 만들어 두었다. 첫 컷의 얼굴과 화풍을 따라 그리지 않게 하려고 흐렸다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 넣을 그림 |
|---|---|---|
| 1 | `25-luddite-cut-attack-2.png` | `guide/board-luddite-attack.png` |
| 2 | `26-luddite-cut-hit-2.png` | `guide/board-luddite-hit.png` (1번이 정해지면 왼쪽을 그 얼굴로 바꾼다) |

1번을 선생님이 보고 정한 다음에 2번을 그린다. 비율은 가로 16:9다. 양옆에 남는 초록 배경은 잘라 내면 되고, 구석에 제작 표시가 찍혀도 캐릭터에 겹치지만 않으면 된다. 프롬프트는 **공통**, **표정**, **크기** 순서로 이어 붙인다.

## 공통

```text
Paint a NEW picture of an approved game character.

The attached image is a reference board with two panels, separated by a white line.
PANEL A, on the left, in colour: the approved drawing, enlarged. It decides WHO this is and HOW IT IS PAINTED: the face, the hair, the colours and above all the soft, hand-painted look.
PANEL B, on the right, grey and blurred: it decides ONLY the pose, the turn of the head and the body, the gesture, the prop, on which side the strap and the emblems are, and the size of the figure. It is no model for the face, the colours or the style.
The result is ONE picture with ONE figure, in the full colours of panel A and the pose of panel B. It is not a board: no panels, no white line, no grey background, no second figure.

STYLE, as in PANEL A:
- Soft, rounded, slightly chunky shapes. The hair is a few big, soft locks with round, curling tips, not many thin sharp spikes.
- The dark outline is rather thick and soft, strongest around the silhouette, and its width varies. Few lines inside the shapes. No thin, even, vector-like lines.
- The shading is painted: gentle, gradual transitions, muted colours, low contrast, a faint warmth around the eyes.
- The clothes are large, quiet areas with only a few soft folds. No hard-edged, triangular shadows.
- NOT crisp cel shading, NOT a screenshot from a TV anime, not vector art, not glossy, not 3D. It is a finished, detailed painting all the same: soft, but not blurred.

THE FACE is the face of PANEL A, turned and with the expression described below. It is a student in the late teens who reads as a GIRL with short hair, cool and a little tomboyish. Viewers easily take a short-haired character in a hoodie for a boy, so in doubt choose the more feminine line:
- soft cheeks, a SHORT lower face and a small, delicate chin; no long or wide jaw;
- large, softly rounded eyes; the upper eyelid is one smooth dark line. NO EYELASHES, no lash tips at the outer corner;
- thin, short eyebrows, partly hidden under the fringe; the nose is a tiny soft mark; the mouth is small;
- side locks fall over the cheeks and mostly hide the ears; a slim neck without tendons; slender hands.
Feminine does not mean gentle: the look stays sharp and strong, never sweet, sleepy or blank.

NOT: no make-up, no jewellery, no ribbons, no longer hair. The clothes stay loose and closed. Not a child, not chibi.
BACKGROUND: perfectly even pure green #00FF00, no green on the character. No text, no glow, no speed lines. "LEFT" and "RIGHT" always mean the sides of the PICTURE.
```

## 표정 1: `25-luddite-cut-attack-2.png`

```text
The tousled dark brown hair keeps its shape; soft curls fall over the cheeks and in front of the ears, as in panel A.
Expression: a mischievous, lopsided smirk like a cat that has already won. The mouth is SMALL: one corner goes up, the lips open only a little and show one small canine tooth, not a full row of teeth. One thin eyebrow is raised, the eyes are half narrowed and sparkle, looking to the RIGHT. Playful and sure of winning; not cruel, not a broad grin.
The spanner is held as in panel B, by a slender hand.
```

## 표정 2: `26-luddite-cut-hit-2.png`

```text
The tousled dark brown hair keeps its shape; soft curls fall over the cheeks, some locks fly up and to the RIGHT.
Expression: frustrated and stubborn, like someone who has lost a game by one second. One eye is squeezed shut, drawn as one clean curved line without lashes, the other glares to the LEFT. The thin eyebrows are drawn a little together, without a crease. The mouth is SMALL, the teeth clenched in one narrow row, the corners pulled down. Not in pain, not crying, not ugly.
The raised arm and the fist are as in panel B; the hand is slender.
```

## 크기

```text
SIZE: landscape 16:9. The figure has the size and the height it has in panel B and runs out of the bottom edge; the extra width on both sides is nothing but plain green.
```

## 검사

양옆을 3:2로 잘라 위 표의 이름으로 저장한 뒤, 프로젝트 폴더에서 돌린다.

```sh
python3 scripts/characters/cutin.py assets/characters/v2/25-luddite-cut-attack-2.png
```

마지막 줄이 `PASS`여야 한다. 얼굴과 화풍은 도구가 재지 못하므로 `output/work/character-look/check-…-face.png`에서 원화(왼쪽)와 나란히 본다.

- [ ] 원화와 같은 사람이 그린 그림으로 보인다. 선이 굵고 부드러우며, 옷에 딱 떨어지는 세모 그림자가 없다.
- [ ] 원화와 같은 사람이고, 짧은 머리의 여학생으로 보인다. 그러면서 눈빛은 날카롭다.
- [ ] **속눈썹이 없다.**
- [ ] 자세, 손, 소품, 문양, 좌우가 첫 컷과 같다.
- [ ] 작게 줄여 봐도 어떤 감정인지 바로 안다.
