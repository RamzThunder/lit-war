# 대기 동작 그리기 (Codex용)

**끝난 주문.** 두 장 모두 검사를 통과해 게임에 들어갔다. 동작의 순서와 빠르기는 `src/prototype/assets/createTextures.js`의 `IDLE_MOTIONS`에서, 나오는 때는 `src/prototype/scenes/idleMotions.js`에서 고친다. 원화를 모든 칸에 세워 두고 윗몸만 고치게 한 방식이 잘 들었다. 게임에서 보니 자세 사이가 끊겨서 [잇는 그림을 다시 주문했다](ART-ORDER-IDLE-2.md). 책을 넣고 꺼내는 자리(5번, 8번)도 그때 고쳤다. 검사 도구는 새 주문에 맞춰 바뀌어 이 두 장은 더 재지 않는다. 아래는 그때의 주문 기록이다.

게임에서 가만히 서 있으면 가끔 나오는 짧은 동작이다. 캐릭터마다 **세 동작, 그림 한 장**이고 모두 두 장이다. 정면만 그린다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 견본 (`assets/characters/v2/guide/`) | 동작 |
|---|---|---|---|
| 1 | `15-guardian-idle-front.png` | `idle-guardian-front.png` | 기지개, 몰래 책 읽기, 사원증 보기 |
| 2 | `16-luddite-idle-front.png` | `idle-luddite-front.png` | 망보기, 가방 확인, 스패너 던지기 |

보존관은 이름만 거창한 임시 계약직이라 조금 지쳐 있다. 러다이트는 적의 시설에 숨어든 저항군이라 조심스럽지만 손은 여유롭다.

## 견본

1536×1024 초록 바탕의 4×3 칸이고, **열두 칸 모두에 확정된 원화가 서 있다.** 이 그림을 고쳐서 윗몸의 자세만 바꾼다. 처음부터 새로 그리지 않는다.

- **그대로 두는 것:** 다리, 신발, 코트 아랫단, 선 자리, 키, 머리 크기, 얼굴, 옷, 색. 게임에서는 선 자세에서 동작으로 바로 이어지므로, 발이 움직이거나 몸이 커지면 바로 눈에 띈다.
- **바꾸는 것:** 1번부터 11번까지의 팔, 어깨, 고개, 표정과 소품. 12번은 손대지 않는다.
- **자세는 말로만 적었다.** 자연스러운 몸짓은 그리는 쪽에 맡긴다. 어깨와 고개가 팔을 따라 움직이고 소매가 접혀야 한다. 마네킹에 팔만 바꿔 단 것처럼 보이면 안 된다.
- **작게 보인다.** 게임 화면에서 인물의 키는 약 100픽셀이다. 손가락보다 팔꿈치와 어깨가 만드는 큰 모양으로 동작을 알아볼 수 있어야 한다.
- **자리가 좁다.** 게임의 한 칸에 들어가야 하므로 팔꿈치와 소품은 칸 가운데에서 좌우로 110픽셀 안에 있고, 아무것도 머리 꼭대기보다 높이 올라가지 않는다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. 한 번에 한 장씩 만든다.
2. 참고 이미지는 이 순서로 세 장을 넣는다. 예전 달리기와 동작 그림은 넣지 않는다.

   | | 보존관 | 러다이트 |
   |---|---|---|
   | 첫째 (고쳐 그릴 견본) | `assets/characters/v2/guide/idle-guardian-front.png` | `assets/characters/v2/guide/idle-luddite-front.png` |
   | 둘째 (인물 원화) | `assets/characters/v2/01-guardian-model.png` | `assets/characters/v2/02-luddite-model.png` |
   | 셋째 (문양) | `assets/concept/logos/guardian-logo.png` | `assets/concept/logos/luddite-logo.png` |

3. 프롬프트는 **공통** 뒤에 그 캐릭터의 **동작**을 이어 붙여 쓴다.
4. 만들 때마다 [검사](#검사)를 한다. 어긋난 칸이 있으면 그 칸과 틀린 점만 짚어 다시 고친다. 한 장에 여섯 번까지 해 본다.
5. 보존관을 먼저 그린다. 여섯 번 안에 검사를 통과하지 못하면 러다이트로 넘어가지 않고 멈춰서 보고한다.
6. 검사를 통과시키려고 그림을 늘이거나 줄이거나 오려 붙이지 않는다.
7. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Edit the FIRST attached image: a sprite sheet of 4 columns and 3 rows on flat green, with the same approved character standing in all twelve cells. It becomes a set of three small idle motions for a game: what this person does while waiting. Change ONLY THE UPPER BODY of figures 1 to 11 as described below: arms, hands, shoulders, the turn of the head, the expression, and a small prop. Cells are numbered left to right, row by row. Figure 12, bottom right, stays exactly as it is.

KEEP IN EVERY CELL, exactly as in the first image: both legs, the shoes, the lower half of the coat and its hem, the place where the figure stands, its height, the SMALL head, the face, the hairstyle, the outfit, the outlines and the colours. The feet do not move by a single pixel from cell to cell. The body never gets larger, wider or younger. NOT chibi.

The movement is natural and relaxed, as if caught from life: the shoulders rise, sink and turn with the arms, the head and neck follow, the chest breathes, the sleeves crease softly at the elbows. It must not look like a stiff mannequin with new arms attached. Arms keep their length and slimness, hands stay small. Each figure has exactly two arms and two hands.
The figures are shown very small in the game, so each pose must be readable from its outline alone: clear elbows, clear shoulders, a clear tilt or turn of the head.
Everything stays close to the body: no elbow, hand or prop is farther from the middle of the cell than one and a half times the width of the shoulders, and nothing is higher than the top of the hair.
"Left" and "right" below always mean the left and right side of the PICTURE, not of the character. All figures face the viewer.

Style: exactly the style of the first image: 2D anime game character, clean thin dark outlines, crisp cel shading, the same colours. Quiet, slightly dry humour, never cartoonish: no exaggerated faces.
No rim light, no glow, no shadow on the ground, no motion lines, no sweat drops, no symbols, no letters on the props.
Background: the same flat pure green #00FF00. No green on the character or the props. No text, numbers, lines or frames.
```

## 동작: 보존관

```text
The character is a slim student in a long navy coat with cream trim, dark blue-violet bob, and a white ID card hanging from a round cream badge on the RIGHT side of the chest. The card stays there in every cell except where a hand holds it. The props are one small old book with a plain brown cover and cream pages.

Motion A, a tired stretch (cells 1 to 4):
(1) both hands coming up beside the neck, elbows bent and pointing outward and down, chin dipping, eyes half closed;
(2) hands clasped behind the head, both elbows spread wide to the sides at the height of the ears, chest pushed out, shoulders back, eyes closed in a small yawn;
(3) the same stretch, the upper body bending softly toward the LEFT, the left elbow lower and the right elbow higher, but not higher than the hair; the legs do not move;
(4) the stretch is over: both arms dropped and dangling loosely a little away from the body, shoulders slumped, head hanging forward, a long breath out.

Motion B, secretly reading (cells 5 to 8):
(5) looking down, the hand on the left side reaching across under the front of the coat below the badge, the other hand holding the coat front open a little;
(6) the small book held open with both hands in front of the chest, elbows out, head bent over the page, eyes lowered, absorbed and calm;
(7) startled: the closed book pressed flat against the chest with both hands, shoulders raised, the head turned to the LEFT, eyes looking sideways;
(8) the head turned to the RIGHT, checking the other side, while the hand on the left side pushes the book back under the coat; half of the book still shows.

Motion C, looking at the ID card (cells 9 to 11):
(9) the hand on the left side has reached across and lifts the ID card on its cord to just below the chin; the head is bent, eyes on the card; the other arm hangs down;
(10) a sigh: the card still in that hand but lowered to the chest, eyes closed, head tilted to one side, the other hand rubbing the back of the neck with the elbow sticking out to the RIGHT;
(11) a small resigned shrug: the card let go and hanging a little crooked, both forearms lifted a little to the sides with open palms, shoulders up, looking off to the LEFT.
```

## 동작: 러다이트

```text
The character is a slight, androgynous student in a hooded charcoal coat with a bright red collar lining, tousled dark brown hair, and a bright red strap that ALWAYS runs from the shoulder on the RIGHT side of the picture down to the hip on the LEFT side, where a dark messenger bag hangs at the back. The strap never changes sides. The props are one sheet of old cream paper and one plain steel spanner, as long as the forearm. The hood is the hood of this coat, charcoal outside and red inside.

Motion A, keeping a lookout (cells 1 to 4):
(1) both hands holding the edges of the hood and drawing it up over the back of the head, elbows out to the sides, head bent forward;
(2) the hood up, only a little wider than the hair, a rim of red lining and some curls around the face; shoulders drawn in, one hand gripping the strap at the chest, the head turned to the LEFT, a watchful look;
(3) the hood still up, the same hand on the strap, the head and shoulders turned to the RIGHT, watchful;
(4) both hands pushing the hood back off the head, elbows out to the sides, hair ruffled, face relaxed again.

Motion B, checking the bag (cells 5 to 8):
(5) one hand pulling the bag forward by its strap: the bag comes round the hip on the LEFT side into view, the shoulders turning with it, eyes on the bag;
(6) the bag held in front of the belly, one hand lifting its flap, the other inside it, head bent over it, the edges of old cream papers showing;
(7) one sheet of old cream paper held up in front of the chest in the hand on the RIGHT side, the head bent toward it, reading, the face softening; the other hand keeps the bag open;
(8) the paper is gone, the bag is shut and slides back to the hip on the LEFT side, one hand pressing its flap closed, the face lifted again, content.

Motion C, tossing a spanner (cells 9 to 11). In all three the hand on the RIGHT side rests in the coat pocket:
(9) the hand on the LEFT side held out in front of the hip, elbow bent, palm up, the spanner standing upright in it, eyes on the spanner, about to toss it;
(10) the same hand open and empty; the spanner turns over in the air above it at the height of the shoulder, upside down, with a gap of green between the spanner, the hand, the arm and the hair; the eyes and the chin follow it;
(11) caught: the fist on the LEFT side holds the spanner by its middle at the height of the chest, the shoulders loose, the head a little tilted, a hint of a smile.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/check.py assets/characters/v2/15-guardian-idle-front.png
```

마지막 줄이 `PASS`여야 한다. 칸마다 다리와 아랫단이 견본과 90% 이상 같은지, 게임의 한 칸에 들어가는지, 머리가 커지지 않았는지, 자세가 실제로 바뀌었는지를 잰다.

동작이 자연스러운지는 재지 못한다. `output/work/character-look/check-….gif`가 세 동작을 게임과 비슷한 빠르기로 이어서 보여 주므로 그것을 보고 확인한다. 게임에서는 6번과 7번처럼 같은 칸을 되풀이해 쓰기도 한다.

- [ ] 이어서 볼 때 발과 코트 아랫단이 가만히 있다. 윗몸만 움직인다.
- [ ] 작게 줄여 봐도 무엇을 하는지 알 수 있다.
- [ ] 팔이 몸에 자연스럽게 붙어 있고 어깨와 고개가 함께 움직인다. 뻣뻣하지 않다.
- [ ] 모든 칸에 팔과 손이 둘씩이고, 손가락이 뭉개지지 않았다.
- [ ] 보존관의 사원증은 그림의 오른쪽 가슴에 있다. 책의 크기와 색이 6, 7, 8번에서 같다.
- [ ] 러다이트의 끈은 언제나 그림의 오른쪽 어깨에서 왼쪽 엉덩이로 내려간다. 스패너의 크기가 9, 10, 11번에서 같다.
- [ ] 1번부터 4번까지의 러다이트가 다른 칸과 같은 크기의 머리를 하고 있다. 후드 때문에 검사가 재지 않는다. 보존관의 1번부터 3번도 같다.
- [ ] 배경은 단색 초록이고 그림자, 글자, 움직임을 나타내는 선이 없다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 움직이는 그림의 위치를 알려 준다. 몇 번 만에 나왔는지, 아직 마음에 걸리는 칸이 있으면 번호를 적는다.
