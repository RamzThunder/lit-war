# 대기 동작 잇는 그림 그리기 (Codex용)

**끝난 주문.** 여섯 장 모두 검사를 통과해 게임에 들어갔다. 순서와 빠르기는 `scripts/characters/idle.py`의 `play`를 `src/prototype/assets/createTextures.js`의 `IDLE_MOTIONS`에 옮긴 것이다. 장마다 색이 조금씩 달라서, `assemble.py`가 12번 칸을 게임의 선 자세와 견주어 맞춘다. 아래는 그때의 주문 기록이다.

[첫 주문](ART-ORDER-IDLE.md)으로 나온 열한 자세는 좋았다. 그런데 자세와 자세 사이가 비어 있어서 게임에서 **뚝뚝 끊긴다.** 이번에는 그 사이를 잇는 그림을 그린다. 넘기면 움직이는 플립북을 만든다고 생각하면 된다.

동작마다 한 장씩, 모두 여섯 장이다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 견본 (`assets/characters/v2/guide/`) | 동작 | 그대로 둘 칸 |
|---|---|---|---|---|
| 1 | `18-guardian-idle-read.png` | `idle-read.png` | 몰래 책 읽기 | 5, 8, 12 |
| 2 | `17-guardian-idle-stretch.png` | `idle-stretch.png` | 기지개 | 3, 5, 7, 10, 12 |
| 3 | `19-guardian-idle-card.png` | `idle-card.png` | 사원증 보기 | 3, 6, 9, 12 |
| 4 | `20-luddite-idle-lookout.png` | `idle-lookout.png` | 망보기 | 2, 6, 8, 10, 12 |
| 5 | `21-luddite-idle-bag.png` | `idle-bag.png` | 가방 확인 | 3, 6, 8, 11, 12 |
| 6 | `22-luddite-idle-spanner.png` | `idle-spanner.png` | 스패너 던지기 | 4, 7, 9, 12 |

## 견본

1536×1024 초록 바탕의 4×3 칸이다. 왼쪽 위에서 오른쪽 아래로 시간이 흐른다.

- **그대로 둘 칸**에는 이미 확정된 자세가 서 있다. 손대지 않는다. 12번은 항상 선 자세다.
- **나머지 칸**에는 비슷한 자세를 임시로 세워 두었다. 앞뒤 칸을 잇는 중간 자세로 고쳐 그린다. 임시 그림이 그대로 남으면 안 된다.
- **중간 자세란:** 팔꿈치, 손, 어깨, 고개가 앞 칸과 뒤 칸의 **가운데쯤**에 있는 순간이다. 두 칸을 겹쳐 놓은 그림도, 새로운 포즈도 아니다. 한 칸에 손이 움직이는 거리는 얼굴 하나 크기를 넘지 않는다.
- **팔만 움직이지 않는다.** 고개와 어깨가 먼저 움직이고 손이 따라간다. 소매의 주름도 조금씩 바뀐다.
- **다리, 신발, 코트 아랫단, 키, 머리 크기, 얼굴, 옷, 색은 모든 칸에서 같다.** 발은 한 픽셀도 움직이지 않는다.
- 팔꿈치와 소품은 칸 가운데에서 좌우로 110픽셀 안에 있고, 아무것도 머리 꼭대기보다 높지 않다.

## 책 읽기에서 고치는 점

첫 그림은 손과 책이 허리띠 근처에서 사라져서 어디에 넣는지 알 수 없었다. 책은 **손의 반대쪽 코트 앞섶 안쪽, 가슴에 달린 안주머니**에 들어간다. 양복 안주머니에서 지갑을 꺼내는 동작과 같다.

- 그림의 **왼쪽 손**이 가슴을 가로질러, 그림의 **오른쪽 앞섶**(배지와 사원증이 달린 쪽) 안으로 들어간다.
- 그림의 오른쪽 손은 그 앞섶의 깃을 잡고 살짝 벌려 준다. 벌어진 틈으로 코트의 어두운 안감과 조끼가 보인다.
- 들어간 손은 손목까지 앞섶 **뒤에** 가려진다. 배지와 사원증은 앞섶과 함께 움직이고 손보다 앞에 있다.
- 높이는 가슴이다. 허리띠보다 분명히 위다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. 한 번에 한 장씩 만든다.
2. 참고 이미지는 이 순서로 두 장을 넣는다. 다른 그림은 넣지 않는다.
   1. 고쳐 그릴 견본: 위 표의 파일
   2. 인물 원화: 보존관은 `assets/characters/v2/01-guardian-model.png`, 러다이트는 `assets/characters/v2/02-luddite-model.png`
3. 프롬프트는 **공통** 뒤에 그 동작의 설명을 이어 붙여 쓴다.
4. 만들 때마다 [검사](#검사)를 하고, **움직이는 그림을 꼭 본다.** 어긋난 칸이 있으면 그 칸과 틀린 점만 짚어 다시 고친다. 한 장에 여섯 번까지 해 본다.
5. 첫 장(책 읽기)이 여섯 번 안에 검사를 통과하지 못하면 멈춰서 보고한다. 통과하면 나머지 다섯 장을 이어서 그린다.
6. 그림을 늘이거나 줄이거나 오려 붙이거나 두 그림을 겹쳐 섞지 않는다.
7. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Edit the FIRST attached image: a flip-book of one small movement of one character, 4 columns and 3 rows on flat green, read left to right, row by row, cells 1 to 12. Shown one after the other in a game, the cells must look like one smooth, continuous movement. Some cells already hold the approved key poses: keep them exactly as they are. The other cells only hold a stand-in figure: redraw its upper body as the IN-BETWEEN pose described below.

WHAT AN IN-BETWEEN IS: the moment halfway between the cell before it and the cell after it. Every elbow, hand, shoulder and the head lies about halfway along its path between the two. It is one clean, solid drawing, never two overlapping poses, never a new idea. From one cell to the next a hand travels no farther than the size of the head. The head and the shoulders lead, the arms follow, the sleeves crease a little differently in every cell. Soft and relaxed, as if caught from life, never like a mannequin.

KEEP IN EVERY CELL, exactly as in the first image: both legs, the shoes, the lower half of the coat and its hem, the place where the figure stands, its height, the SMALL head, the face, the hairstyle, the outfit, the outlines and the colours. The feet do not move by a single pixel from cell to cell. The figure never gets larger, wider or younger. NOT chibi. Arms keep their length and slimness, hands stay small. Each figure has exactly two arms and two hands. A prop keeps its size, shape and colour in all cells.
Everything stays close to the body: no elbow, hand or prop is farther from the middle of the cell than one and a half times the width of the shoulders, and nothing is higher than the top of the hair or the hood.
"Left" and "right" always mean the left and right side of the PICTURE, not of the character. The body faces the viewer in all cells.

Style: exactly the style of the first image: 2D anime game character, clean thin dark outlines, crisp cel shading, the same colours. No exaggerated faces.
No rim light, no glow, no shadow on the ground, no motion lines, no blur, no sweat drops, no symbols, no letters on the props.
Background: the same flat pure green #00FF00. No green on the character or the props. No text, numbers, lines or frames.
```

## 1. 책 읽기 (`18`)

```text
The movement: the student secretly takes a small old book out of the INSIDE BREAST POCKET of the coat, reads, is startled, and hides it there again. Cells 5, 8 and 12 are approved: keep them.
THE POCKET: it is on the INNER side of the coat front on the RIGHT, the front that carries the round badge and the white ID card, at the height of the chest, clearly ABOVE the belt. The hand on the LEFT reaches across the chest and slides in between that coat front and the vest, as when taking a wallet out of a suit jacket. The hand on the RIGHT holds the edge of the same coat front and pulls it open a little, so that the dark inside of the coat shows. The hand that has gone in is hidden up to the wrist BEHIND the coat front; the badge and the card lie in front of it and move with the cloth.
(1) the eyes and the chin going down toward the RIGHT coat front; the hand on the left on its way up across the belly, the hand on the right rising toward the coat edge;
(2) the RIGHT coat front held open by the hand on the right; the hand on the left inside it at the height of the chest, hidden up to the wrist; head bent, looking in;
(3) the hand on the left coming out again with the small brown book: half of the book is still behind the coat front, the other hand still holds the edge;
(4) the book is out, closed, in front of the chest in the hand on the left; the hand on the right has let go of the coat, which falls closed, and touches the book to open it; head bent over it;
(5) approved, keep: reading the open book;
(6) still reading, the fingers of the hand on the right turning a page: one cream page stands up in the middle of the open book;
(7) the book closing between both hands, half shut, the chin rising, the head beginning to turn to the LEFT, eyes already looking there;
(8) approved, keep: the closed book pressed to the chest, head turned to the LEFT;
(9) the head coming back through the middle, facing the viewer, eyes already on the RIGHT; the closed book in the hand on the left moving toward the RIGHT coat front, the other hand taking hold of the coat edge;
(10) the head turned to the RIGHT, on guard; the RIGHT coat front held open, the hand on the left pushing the book into the inside breast pocket: only one corner of the book still shows beside the coat front. Not at the belt, not at the waist;
(11) the coat front falling closed, the empty hand on the left sliding out and down past the belly, the other hand letting go, the head almost facing the viewer again, relieved;
(12) approved, keep: standing.
```

## 2. 기지개 (`17`)

```text
The movement: a tired stretch. Cells 3, 5, 7, 10 and 12 are approved: keep them.
(1) the shoulders beginning to rise, the forearms lifting away from the sides, hands at the height of the belt, chin dipping a little;
(2) both hands in front of the lower chest, elbows out to the sides, eyes half closed;
(3) approved, keep: hands beside the neck;
(4) the hands sliding behind the head, the elbows rising outward, at the height of the shoulders, chest beginning to open;
(5) approved, keep: the full stretch;
(6) the same stretch, the upper body beginning to bend to the LEFT: halfway between cell 5 and cell 7;
(7) approved, keep: bent to the LEFT;
(8) upright again, the hands just loosened from the head, beside the ears, elbows sinking outward, the breath going out;
(9) both arms falling, the hands at the height of the waist a little away from the body, elbows loose, shoulders sinking, head beginning to drop;
(10) approved, keep: slumped;
(11) the head halfway up again, the shoulders levelling, the arms almost at the sides;
(12) approved, keep: standing.
```

## 3. 사원증 보기 (`19`)

```text
The movement: a look at the ID card, a sigh, a shrug. The white card hangs from the round badge on the RIGHT side of the chest and stays on its cord all the time. Cells 3, 6, 9 and 12 are approved: keep them.
(1) the eyes and the chin going down toward the card; the hand on the left rising in front of the belly;
(2) the hand on the left has reached the card where it hangs and closes around it; head bent;
(3) approved, keep: the card held below the chin;
(4) the card sinking a little, the shoulders lowering; the hand on the right coming up in front of the belly;
(5) the card at the height of the chest; the hand on the right beside the shoulder on its way to the neck, elbow out, the head beginning to tilt, eyes closing;
(6) approved, keep: rubbing the back of the neck, a sigh;
(7) almost the same as cell 6: the hand rubs a little lower on the neck, the shoulder on the right a little lower, the head tilted a little less;
(8) the card just let go and swinging on its cord; both hands in front of the body at the height of the waist, opening, the head turning to the LEFT;
(9) approved, keep: the shrug;
(10) the shrug sinking: forearms lower and closer to the body, palms turning down, the head coming back toward the viewer;
(11) both arms almost at the sides, the card hanging nearly straight, the face calm;
(12) approved, keep: standing.
```

## 4. 망보기 (`20`)

```text
The movement: the hood goes up, a look to both sides, the hood goes down. The hood belongs to the charcoal coat and is red inside. The bright red strap always runs from the shoulder on the RIGHT down to the hip on the LEFT. Cells 2, 6, 8, 10 and 12 are approved: keep them.
(1) both hands rising in front of the chest, elbows out, the chin dipping;
(2) approved, keep: both hands at the edges of the hood behind the neck;
(3) the hood halfway up: it covers the back of the hair, the hands at its edges beside the temples, elbows out at the height of the shoulders;
(4) the hood up, exactly as large as in cell 6, facing the viewer, both hands still holding its edges beside the cheeks;
(5) the hood up; the hand on the left going down toward the strap, the other hand going down to the side, the head beginning to turn to the LEFT;
(6) approved, keep: looking to the LEFT, a hand on the strap;
(7) the same hand on the strap, the head passing the middle, facing the viewer, the eyes already on the RIGHT;
(8) approved, keep: looking to the RIGHT;
(9) the hood sliding back: it has left the front of the hair and covers only the back of the head, both hands at its edges beside the ears, elbows out;
(10) approved, keep: the hood off, hands behind the neck;
(11) both arms coming down in front of the chest, elbows loose, the hood lying on the shoulders, the face relaxed;
(12) approved, keep: standing.
```

## 5. 가방 확인 (`21`)

```text
The movement: the bag comes round from the back, a paper is taken out, read and put back. The bright red strap always runs from the shoulder on the RIGHT down to the bag on the LEFT. The bag and the sheet of old cream paper keep their size. Cells 3, 6, 8, 11 and 12 are approved: keep them.
(1) the shoulder on the left dipping, the hand on the left reaching back beside the hip, the eyes following it; only the edge of the bag shows behind the coat;
(2) the hand has the bag, which has come halfway round the hip on the LEFT into view;
(3) approved, keep: the bag at the hip;
(4) the bag sliding in front of the belly, closed, one hand on each side of it, head bending down;
(5) the hand on the right lifting the flap: the bag half open; the other hand holds the bag;
(6) approved, keep: the open bag, a hand inside;
(7) the paper on its way up: the hand on the right holds it just above the open bag, half of the height it has in cell 8, the eyes on it;
(8) approved, keep: reading the paper;
(9) the paper going back down: its lower half is already in the bag, the head following it;
(10) the flap falling closed under the hand on the right, the bag moving from the belly toward the hip on the LEFT, the head beginning to rise;
(11) approved, keep: the bag at the hip, a hand on the flap;
(12) approved, keep: standing.
```

## 6. 스패너 던지기 (`22`)

```text
The movement: a spanner is taken out of the coat pocket on the LEFT, tossed, caught and put away. From cell 2 to cell 10 the hand on the RIGHT rests in the coat pocket on its side. The plain steel spanner keeps the size it has in cell 4. Cells 4, 7, 9 and 12 are approved: keep them.
(1) the hand on the left sliding into the coat pocket on its side, the eyes going down to it, the other hand sliding into the pocket on the RIGHT;
(2) the hand on the left drawing the spanner out: half of the spanner still in the pocket;
(3) the spanner out, held at the height of the hip on the LEFT, the forearm rising forward;
(4) approved, keep: the spanner upright on the palm;
(5) the wind-up: the same hand a little lower, the elbow straighter, the spanner on the palm tilting outward, the eyes going up;
(6) just let go: the open hand rising, the spanner in the air a little above it, tilted halfway over, a gap of green around it;
(7) approved, keep: the spanner upside down in the air, at its highest;
(8) the spanner falling, lying level, just above the open hand, a gap of green around it, the eyes following it down;
(9) approved, keep: caught;
(10) the spanner going back: half of it in the coat pocket on the LEFT, the eyes on it, the shoulders loose;
(11) both hands just out of the pockets and empty, sinking to the sides, the face lifting to the viewer;
(12) approved, keep: standing.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/check.py assets/characters/v2/18-guardian-idle-read.png
```

마지막 줄이 `PASS`여야 한다. 확정된 칸이 그대로인지, 나머지 칸을 정말 새로 그렸는지, 다리와 아랫단이 움직이지 않았는지, 게임의 한 칸에 들어가는지, 머리가 커지지 않았는지를 잰다.

**이어지는지는 재지 못한다.** `output/work/character-look/check-….gif`를 열면 게임과 같은 순서와 빠르기로 움직인다. 이것을 보고 확인한다.

- [ ] 손이 갑자기 튀거나 사라지는 칸이 없다. 이어서 볼 때 한 동작으로 보인다.
- [ ] 중간 칸에 팔이나 손이 셋으로 보이거나, 두 자세가 겹쳐 보이지 않는다.
- [ ] 책은 그림의 오른쪽 앞섶 안에서 나와 같은 곳으로 들어간다. 가슴 높이이고 허리띠보다 위다.
- [ ] 책, 사원증, 종이, 가방, 스패너의 크기와 색이 모든 칸에서 같다.
- [ ] 러다이트의 끈은 언제나 그림의 오른쪽 어깨에서 왼쪽 엉덩이로 내려간다. 후드의 크기가 4번부터 8번까지 같다.
- [ ] 발과 코트 아랫단이 가만히 있다.
- [ ] 손이나 후드가 머리를 가린 칸도 머리 크기가 다른 칸과 같다. 검사가 재지 않는 칸이다.
- [ ] 배경은 단색 초록이고 그림자, 글자, 움직임을 나타내는 선이 없다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 움직이는 그림의 위치를 알려 준다. 장마다 몇 번 만에 나왔는지, 아직 끊기거나 마음에 걸리는 칸이 있으면 번호를 적는다.
