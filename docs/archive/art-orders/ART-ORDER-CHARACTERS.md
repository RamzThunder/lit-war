# 캐릭터 그림 주문서 (Codex용)

게임 속 두 캐릭터를 **14번 생성해 PNG 14장**으로 새로 그린다. 서기, 달리기, 동작을 모두 같은 옷과 같은 머리로 맞추는 것이 목적이다.

지금 그림은 서 있을 때와 걸을 때가 서로 다르다. 러다이트는 걷기 시작하면 긴 코트와 빨간 옷깃이 사라지고, 보존관은 머리색이 바뀐다. 새 그림에서는 이런 일이 없어야 한다.

## 상태: 끝난 주문

14장이 모두 나왔고 게임에 연결했다. **이 문서로는 더 그리지 않는다.** 아래는 주문의 기록이다.

- 뒷모습 달리기 두 장(04, 07)은 자세가 틀려 [한 번 더 주문했다](ART-ORDER-RUN-BACK.md). 게임에 쓰는 파일은 그 문서의 맨 위에 있다.
- 보존관 옆모습 달리기(05)는 팔의 흔들림이 틀려 [다시 그렸다](ART-ORDER-RUN-SIDE.md). 게임에는 처음 그림의 팔만 고친 `05-guardian-run-side-3.png`를 쓴다. 두 번째 그림(`-2`)은 키가 크고 딱딱해서 쓰지 않는다.
- 동작 그림 여섯 장(09~14)은 몸의 비율이 기준 그림과 달라 [다시 주문했다](ART-ORDER-ACT.md). 게임에 쓰는 파일은 그 문서의 맨 위에 있고, 여기의 09~14는 쓰지 않는다.
- 잘못 그려진 칸은 원본을 고치지 않고 `scripts/characters/assemble.py`가 조립할 때 바로잡는다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. API 키가 필요한 CLI 방식으로 바꾸지 않는다.
2. 주문 번호 하나에 생성 한 번이다. 여러 주문을 한 장에 합치지 않는다.
3. 시작하기 전에 `assets/characters/v2/01-guardian-model.png`와 `02-luddite-model.png`를 `view_image`로 연다. 얼굴, 머리, 옷, 색, 몸의 비율은 모두 이 두 장을 따른다.
4. 그림마다 그 진영의 기준 그림과 **로고 파일**을 반드시 참고 이미지로 함께 넣는다. 설정화(`guardian-luddite-sheet.png`)는 옷과 머리가 조금 달라서 넣지 않는다.
   - 보존관: `01-guardian-model.png` + `assets/concept/logos/guardian-logo.png`
   - 러다이트: `02-luddite-model.png` + `assets/concept/logos/luddite-logo.png`
5. 같은 진영의 그림을 앞서 만들었더라도 그것을 기준 그림 대신 쓰지 않는다. 조금씩 달라진 것이 쌓인다.
6. 모든 프롬프트 앞에 **공통 스타일**과 그 진영의 **인물 설명**을 그대로 붙인다.
7. 결과가 조건에 어긋나면 어긋난 점 하나만 짚어 다시 만든다. 두 번 고쳐도 안 되면 가장 나은 것을 남기고 다음으로 넘어간 뒤, 마지막 보고에 적는다.
8. **생성한 PNG를 저장하는 데까지만 한다.** 칸을 자르거나 크기를 맞추거나 WebP로 바꾸는 일은 나중에 따로 한다. 01과 02를 비롯한 기존 파일을 덮어쓰지 않고, 코드를 고치지 않고, 커밋하지 않는다.

### 공통 스타일

```text
2D anime game character sprite sheet. Clean thin dark outlines, crisp cel shading in two or three tones, natural teenage proportions exactly as in the reference (the full height is about six and a half to seven heads, NOT chibi, no enlarged head). Serious, quiet mood.
Flat, even, neutral lighting: no rim light, no glow, no coloured light, no cast shadow and no ground shadow. The game adds light and shadow itself.
Every figure in the image is the SAME person in the SAME outfit, drawn at the SAME scale: identical head size, hair colour, coat length and colours in every cell. Feet of every figure in a row stand on the same invisible ground line.
Each figure is complete, fully inside its own cell, with a wide empty gap to its neighbours. Nothing crosses into another cell.
Background: one flat pure green #00FF00 everywhere, with no gradient, grid lines, frames or floor. No green anywhere on the character.
No text, letters, numbers, labels, arrows or watermark. The only marking allowed is the team emblem, copied exactly from the attached logo file.
```

### 인물 설명: 보존관

```text
The archive guardian. Chin-length bob in dark blue-violet, the same colour in every figure. The fringe is parted so that both eyes and the brows are visible; light, evenly lit face.
Long navy coat to mid-calf, belted at the waist, clear medium navy (about #32486E), never near-black. Cream trim down the front edges and around the hem, two cream bands on each cuff, a wide cream panel down the centre of the back. White shirt, dark grey vest, and on the character's LEFT side of the chest a small round cream badge with a white ID card hanging from it. The team emblem from the attached guardian logo file, embroidered in cream directly on the navy cloth: large between the shoulder blades (about 40 percent of the shoulder width) and small on both upper arms. Copy its shape exactly: a pointed hexagonal shield split by a vertical line, with nested bracket-shaped bars on each side. Never a plain or empty hexagon.
Slate grey straight trousers (about #535862), dark leather loafers with a lighter sole edge.
```

### 인물 설명: 러다이트

```text
The Luddite, exactly the person in the attached model sheet: a student in the late teens with narrow sloping shoulders and a slim neck and wrists. The coat is loose and slightly too big for this slight frame; it hangs, it does not make the shoulders look broad.
Androgynous, so that a viewer cannot tell whether this is a boy or a girl. Soft oval face with a small rounded chin and smooth cheeks, large clear eyes, thin soft brows, a tiny nose shown only by a small dot, small calm mouth. No angular jaw, no long nose line, no thick brows, no Adam's apple, no muscular or broad look.
Soft, tousled wavy hair in dark brown with lighter reddish-brown strands, curling outward at the sides and reaching the nape, a few loose curls on top; the tips of the ears just show. The same colour and length in every figure. The fringe leaves both eyes visible; light, evenly lit face, warm reddish-brown eyes.
Hooded charcoal coat, clearly grey and never near-black (about #4B474A), whose split tails end just below the knees, with two large cargo pockets on each side and short red strap ends hanging under the hem. The coat tails are ALWAYS there: standing, running, kneeling, from every side. High collar with bright red lining, visible from the front and the side. A light ash grey panel (about #8F8A8B) on each shoulder.
A bright red strap runs from the character's LEFT shoulder across the chest and across the back down to the RIGHT hip, where a dark messenger bag rests at the back. The strap and the bag never change sides. The team emblem from the attached Luddite logo file, printed in bright red: large on the upper back (about 40 percent of the shoulder width) and small on both upper arms. Copy its shape exactly: a broken double ring like a gun sight with four short ticks, crossed by one long bold slash and two shorter bold strokes. Never a plain circle with an X.
Medium grey loose cargo trousers (about #5C5B5E), lighter than the coat, with small red zip pulls. Dark sneakers with thick white soles.
```

## 주문 목록

01과 02는 끝났고 03부터 그린다. 모두 3:2 가로 그림(1536×1024)이고 배경은 단색 초록이다. 파일은 `assets/characters/v2/`에 저장한다.

| 번호 | 파일 | 내용 | 칸 |
|---|---|---|---|
| 01 | `01-guardian-model.png` | 보존관 기준 그림 (확정) | 가로 3칸 |
| 02 | `02-luddite-model.png` | 러다이트 기준 그림 (확정) | 가로 3칸 |
| 03 | `03-guardian-run-front.png` | 보존관 달리기, 앞 | 4×2 |
| 04 | `04-guardian-run-back.png` | 보존관 달리기, 뒤 | 4×2 |
| 05 | `05-guardian-run-side.png` | 보존관 달리기, 옆 | 4×2 |
| 06 | `06-luddite-run-front.png` | 러다이트 달리기, 앞 | 4×2 |
| 07 | `07-luddite-run-back.png` | 러다이트 달리기, 뒤 | 4×2 |
| 08 | `08-luddite-run-side.png` | 러다이트 달리기, 옆 | 4×2 |
| 09 | `09-guardian-act-front.png` | 보존관 동작, 앞 | 4×3 |
| 10 | `10-guardian-act-back.png` | 보존관 동작, 뒤 | 4×3 |
| 11 | `11-guardian-act-side.png` | 보존관 동작, 옆 | 4×3 |
| 12 | `12-luddite-act-front.png` | 러다이트 동작, 앞 | 4×3 |
| 13 | `13-luddite-act-back.png` | 러다이트 동작, 뒤 | 4×3 |
| 14 | `14-luddite-act-side.png` | 러다이트 동작, 옆 | 4×3 |

옆모습은 **오른쪽을 보는 것만** 그린다. 왼쪽은 게임이 뒤집어 쓴다.

---

## 기준 그림 (01, 02): 확정

앞, 오른쪽 옆, 뒤의 선 자세 세 개다. 게임에서 서 있는 모습으로도 그대로 쓰므로, 달리기와 동작의 머리 크기와 옷이 여기에 맞아야 한다.

게임은 이 두 장을 손대지 않고 줄여서 선 자세로 쓴다. 달리는 그림은 머리 크기가 여기에 맞도록 줄이고, 모든 장의 옷 색도 이 두 장에 맞춘다(`scripts/characters/assemble.py`).

## 달리기 (03~08)

게임 속 이동 속도에 맞는 **가벼운 달리기**다. 걷기도, 전력 질주도 아니다. 8칸을 순서대로 돌리면 끊기지 않고 이어져야 한다.

### 앞(03, 06)과 뒤(04, 07)

`{VIEW}`에 앞은 `the FRONT, running toward the viewer`, 뒤는 `the BACK, running away from the viewer`를 넣는다.

```text
An eight-frame running cycle of the attached character seen from {VIEW}. Grid of 4 columns and 2 rows, read left to right, then the second row.
A light jog: body upright with a slight forward lean, elbows bent about 90 degrees, hands loosely closed, arms swinging opposite to the legs.
Frame 1: the right foot lands, left leg behind. Frame 2: weight sinks onto the bent right leg, body at its lowest. Frame 3: the left knee passes forward beside the right leg. Frame 4: push-off from the right toes, both feet just off the ground, body at its highest.
Frames 5 to 8: exactly the same four poses with left and right swapped.
The coat tails and hair follow the motion softly and return to the start by frame 8, so the cycle loops. The body stays centred in every cell and does not turn to the side.
```

### 옆(05, 08)

```text
An eight-frame running cycle of the attached character in strict side view, running to the RIGHT. Grid of 4 columns and 2 rows, read left to right, then the second row.
A light jog: slight forward lean, elbows bent about 90 degrees, arms swinging opposite to the legs, stride about as long as the leg.
Frame 1: the near foot lands in front under a slightly bent knee, the far leg stretched behind. Frame 2: weight sinks onto the near leg, body at its lowest. Frame 3: the far knee passes forward beside the near leg. Frame 4: push-off from the near toes, both feet off the ground, body at its highest.
Frames 5 to 8: the same four poses with the near and far legs and arms swapped.
The coat tails stream backward and swing with each step, and return to the start by frame 8, so the cycle loops. The hips stay at the centre of every cell.
```

## 동작 (09~14)

단말기 앞에 앉기, 자판 두드리기, 감전당하기, 감전시키기다. **번개와 불꽃은 그리지 않는다.** 게임이 따로 그린다.

`{VIEW}`에 앞은 `the FRONT`, 뒤는 `the BACK`, 옆은 `strict side view facing RIGHT`를 넣는다.

```text
Twelve action poses of the attached character seen from {VIEW}. Grid of 4 columns and 3 rows, read left to right, row by row. The whole sheet uses one scale: a crouching figure is lower in its cell, never enlarged to fill it.
Row 1, using a low console on the floor: (1) bending the knees, halfway down; (2) kneeling on both knees, sitting on the heels, hands reaching forward at waist height; (3) the same kneeling pose, left hand pressing a key; (4) the same kneeling pose, right hand pressing a key.
Row 2, struck by an electric shock: (5) startled, shoulders jerking up, fingers spread; (6) thrown backward off balance, arms flung out, eyes shut; (7) doubled over, knees buckling, arms pulled in; (8) recovering, down on one knee with one hand on it.
Row 3, attacking with an open palm: (9) winding up, one hand drawn back at chest height; (10) thrusting the open palm straight ahead; (11) the arm fully extended, front knee bent, body braced; (12) lowering the arm, returning to standing.
No lightning, sparks, smoke, motion lines or other effects. No console, chair or any object.
```

- 1번 칸과 12번 칸은 기준 그림의 선 자세와 자연스럽게 이어져야 한다.
- 앞모습의 10·11번은 손바닥을 보는 사람 쪽으로, 뒷모습은 화면 안쪽으로 뻗는다.

---

## 확인

- [ ] 새 PNG 12장이 표의 이름대로 `assets/characters/v2/`에 있고, 01과 02는 그대로다.
- [ ] 등과 팔의 문양이 로고 파일과 같은 모양이다. 빈 육각형이나 단순한 원에 X가 아니다.
- [ ] 러다이트의 빨간 끈은 항상 인물의 왼쪽 어깨에서 오른쪽 엉덩이로 내려간다. 앞모습에서는 화면 오른쪽 위에서 왼쪽 아래로, 뒷모습에서는 왼쪽 위에서 오른쪽 아래로 보인다.
- [ ] 같은 진영의 7장을 나란히 놓았을 때 머리색, 코트 길이, 옷깃, 가방 위치가 같다.
- [ ] 러다이트의 긴 코트 자락과 빨간 옷깃이 모든 칸에 있다(뒷모습의 옷깃은 제외).
- [ ] 한 장 안에서 머리 크기가 모두 같다. 앉은 자세를 크게 키운 칸이 없다.
- [ ] 달리기는 1번과 5번, 2번과 6번처럼 네 칸 떨어진 자세가 서로 좌우만 바뀐 모양이다.
- [ ] 손가락, 발, 팔의 개수가 맞고 잘린 곳이 없다.
- [ ] 배경은 단색 초록이고, 인물에 초록이 번지지 않았다. 바닥 그림자가 없다.
- [ ] 글자, 숫자, 화살표, 칸 선이 없다. 신분증과 문양도 확대해서 본다.

## 보고

14장을 `#242C32` 바탕에 모은 확인용 그림을 `output/work/character-look/check.png`로 저장하고 보여 준다. 다시 만든 주문과 아직 마음에 걸리는 주문을 번호로 알려 준다.
