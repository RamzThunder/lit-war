# 동작 그림 다시 그리기 (Codex용)

## 상태: 끝난 주문

여섯 장이 모두 나왔고 게임에 연결했다. **더 그릴 것은 없다.** 아래는 주문의 기록이다.

- 러다이트 옆모습은 10번 칸만 반대쪽 팔이라 한 번 더 고쳤다. 게임에는 `14-luddite-act-side-3.png`를 쓰고 `-2`는 쓰지 않는다.
- 검사는 보존관 세 장과 러다이트 앞이 통과했다. 러다이트 옆 5번과 뒤 1번은 머리 폭이 허용치 7%를 1%씩 넘었지만 게임 크기에서는 1픽셀이 안 되어 그대로 쓴다.
- 자판을 누르는 두 칸이 같은 손인 그림(러다이트 앞과 옆, 보존관 옆)은 3번 대신 2번과 4번을 번갈아 쓴다.
- 서 있는 모습은 12번 칸이 아니라 기준 그림(01, 02)을 손대지 않고 줄여서 쓴다.
- 원화가 이미 서 있는 견본과 스스로 돌리는 검사가 잘 들었다. 다음 캐릭터 그림도 이렇게 주문한다. 어느 손을 쓰는지는 처음부터 적는다.

두 캐릭터의 **동작 그림 여섯 장(09~14)**을 다시 그린다. 자세는 좋았고 **몸의 비율이 틀렸다.** 이번 주문에서는 비율이 가장 중요하다. 자세가 조금 아쉬워도 비율이 맞는 그림이 낫다.

## 무엇이 틀렸나

지난 주문서에도 "비율은 기준 그림 그대로"라고 적었지만 지켜지지 않았다. 12번 칸(선 자세)을 기준 그림과 같은 키로 맞춰 재면 이렇게 다르다.

| | 보존관 | 러다이트 |
|---|---|---|
| 머리 폭 (앞 / 옆) | 13% / 24% 큼 | 26% / 31% 큼 |
| 몸과 팔의 폭 (앞 / 옆) | 23% / 17% 넓음 | 24% / 38% 넓음 |
| 발의 폭 (앞 / 옆) | 28% / 46% 큼 | 36% / 51% 큼 |
| 손끝 높이 (기준은 키의 54%) | 60%까지 내려옴 | 60%까지 내려옴 |

- 머리와 손발이 크고 팔이 길어서 다리가 짧아 보인다.
- 앉은 칸(1~4)의 머리는 선 칸보다 더 크다.

`output/work/character-look/12-기준과-동작그림-비율.png`를 열면 기준과 틀린 그림이 나란히 있다. 눈으로 보기만 하고 참고 이미지로 넣지는 않는다.

## 그리는 순서

1. **러다이트 앞** 한 장을 먼저 그려 [검사](#검사)를 통과시킨다. 통과하지 못하면 다음 장으로 넘어가지 않고 멈춰서 보고한다.
2. 통과하면 러다이트 옆과 뒤를 그린다.
3. **여기서 멈추고 세 장을 보여 준다.** 보존관 세 장은 선생님이 확인한 뒤에 그린다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 견본 (`assets/characters/v2/guide/`) |
|---|---|---|
| 1 | `12-luddite-act-front-2.png` | `act-luddite-front.png` |
| 2 | `14-luddite-act-side-2.png` | `act-luddite-side.png` |
| 3 | `13-luddite-act-back-2.png` | `act-luddite-back.png` |
| 확인 뒤 4 | `09-guardian-act-front-2.png` | `act-guardian-front.png` |
| 확인 뒤 5 | `11-guardian-act-side-2.png` | `act-guardian-side.png` |
| 확인 뒤 6 | `10-guardian-act-back-2.png` | `act-guardian-back.png` |

## 견본

견본은 1536×1024 초록 바탕의 4×3 칸이다. **열한 칸은 비어 있고, 오른쪽 아래 12번 칸에 확정된 원화가 이미 서 있다.** 이 견본을 고쳐 그리는 방식으로 빈 칸을 채운다. 12번의 인물이 나머지 열한 명의 자다.

- 한 칸은 384×341이다. 선 인물의 키는 300픽셀이고, 발바닥은 각 줄의 위에서 325픽셀 되는 곳에 있다.
- 열한 칸 모두 12번과 **같은 사람, 같은 크기**다. 자세를 바꿔도 뼈의 길이와 머리 크기는 바뀌지 않는다.

키 300픽셀일 때의 크기다.

| | 보존관 앞 / 옆 / 뒤 | 러다이트 앞 / 옆 / 뒤 |
|---|---|---|
| 머리 폭 | 48 / 47 / 48 | 49 / 50 / 50 |
| 몸과 늘어뜨린 팔의 폭 | 82 / 53 / 82 | 85 / 57 / 85 |
| 늘어뜨린 손끝까지 (머리끝에서) | 약 161 | 약 160 |

- **머리는 작다.** 폭이 키의 6분의 1쯤이고, 앉은 칸에서도 똑같다. 얼굴을 잘 보이게 하려고 키우지 않는다.
- 팔은 가늘고, 내리면 손끝이 허벅지 위쪽에서 끝난다. 손과 신발도 12번과 같은 크기다.
- 무릎 꿇고 앉은 칸(2~4)의 높이는 대략 180~195픽셀이다. 칸을 채우려고 키우지 않는다.

**견본에서 따를 것:** 얼굴, 머리카락, 옷, 색, 선의 굵기, 몸의 비율, 크기, 칸의 위치.
**견본에서 따르지 않을 것:** 똑바로 선 뻣뻣한 자세. 열한 칸은 아래 설명대로 움직이고, 코트 자락과 머리카락도 몸을 따라 부드럽게 움직인다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. 한 번에 한 장씩 만든다.
2. 참고 이미지는 이 순서로 세 장을 넣는다. **이전 09~14와 달리기 그림은 넣지 않는다.** 틀린 비율을 다시 베끼게 된다.

   | | 보존관 | 러다이트 |
   |---|---|---|
   | 첫째 (고쳐 그릴 견본) | 위 표의 견본 | 위 표의 견본 |
   | 둘째 (인물 원화) | `assets/characters/v2/01-guardian-model.png` | `assets/characters/v2/02-luddite-model.png` |
   | 셋째 (문양) | `assets/concept/logos/guardian-logo.png` | `assets/concept/logos/luddite-logo.png` |

3. 프롬프트는 **공통**, 그 진영의 **인물**, **보는 방향**을 이어 붙여 쓴다.
4. 만들 때마다 [검사](#검사)를 돌린다. `FAIL`이 나오면 그 줄에 적힌 점만 짚어 다시 만든다. 한 장에 여섯 번까지 해 본다.
5. **검사를 통과시키려고 그림을 늘이거나 줄이거나 오려 붙이지 않는다.** 원화를 12번 칸에 덧붙이지도 않는다. 통과하지 못했으면 못했다고 보고한다.
6. PNG를 새 이름으로 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Edit the FIRST attached image. It is a sprite sheet of 4 columns and 3 rows on flat green. Eleven cells are empty; the approved character already stands in the twelfth cell, bottom right. Keep that twelfth figure exactly as it is. Fill the eleven empty cells with the SAME person in the action poses below.

THE MOST IMPORTANT RULE IS THE BUILD OF THE BODY. The twelfth figure is the ruler for the other eleven. Imagine the same person of the same height, photographed eleven more times from the same distance:
- The head is SMALL, exactly as wide and as tall as in the twelfth figure, in every cell, also when kneeling or crouching. The standing figure is about six and a half heads tall. Never enlarge the head to show the face. NOT chibi, not stylised, not a younger child.
- Slim torso and slim arms, exactly as wide as in the twelfth figure. Hanging arms end at the upper thigh, never lower. Small hands and small shoes, the same size as in the twelfth figure.
- Long legs: in standing poses the legs take up about half of the body height.
- A crouching or kneeling figure is only LOWER in its cell. It is never drawn larger to fill the cell. Kneeling on the heels it is a little under two thirds of the standing height.

Poses, read left to right, row by row:
Row 1, using a low console on the floor: (1) bending the knees, halfway down; (2) kneeling on both knees, sitting on the heels, both hands reaching forward at waist height; (3) the same kneeling pose, the LEFT hand pressing a key, the right hand raised a little; (4) the same kneeling pose, the RIGHT hand pressing a key, the left hand raised a little.
Row 2, struck by an electric shock: (5) startled, standing, shoulders jerking up, fingers spread; (6) thrown backward off balance, arms flung out, eyes shut; (7) doubled over, knees buckling, arms pulled in; (8) recovering, down on one knee with one hand on it.
Row 3, attacking with an open palm: (9) winding up, standing, one hand drawn back at chest height; (10) stepping in and thrusting the open palm straight ahead; (11) the arm fully extended, front knee bent, body braced; (12) the figure that is already there, unchanged.
The coat and the hair follow each movement softly; the poses are alive, not stiff like the standing figure.

Layout: every figure stays inside its own cell with a wide green gap to its neighbours. All figures of a row rest on one ground line, at the same height in each row as in row three.
Style: exactly the drawing style of the second image: 2D anime game character, clean thin dark outlines, crisp cel shading in two or three tones, the same colours. Serious, quiet mood. Flat neutral light: no rim light, no glow, no cast shadow, no ground shadow.
No console, chair or any object. No lightning, sparks, smoke, motion lines or smears beside the hands.
Background: one flat pure green #00FF00, no floor, no lines, no frames. No green on the character. No text, numbers, arrows or watermark.
```

## 보는 방향

| 견본 | 붙일 문장 |
|---|---|
| 앞 | `All eleven figures are seen from the FRONT, facing the viewer like the twelfth. In (10) and (11) the open palm is thrust toward the viewer.` |
| 옆 | `All eleven figures are seen in strict side view facing RIGHT, like the twelfth. In (10) and (11) the arm reaches to the right.` |
| 뒤 | `All eleven figures are seen from straight BEHIND, like the twelfth: the back of the head faces the viewer and the face is never visible. In (10) and (11) the arm reaches away from the viewer, raised far enough to the side that the hand shows past the shoulder.` |

## 인물: 러다이트

```text
The Luddite, exactly the person in the second image: a slight, androgynous student in the late teens with narrow sloping shoulders, a slim neck and thin wrists. The coat is loose, but the body under it is thin; the sleeves and shoulders never look broad or puffy.
Soft, tousled wavy hair in dark brown with reddish-brown strands, curling outward, reaching the nape. The fringe leaves both reddish-brown eyes visible.
Hooded charcoal coat, clearly grey and never near-black (about #4B474A), its split tails ending just below the knees, with two cargo pockets on each side and short red strap ends under the hem. The tails are there in every cell, also when kneeling. High collar with bright red lining. A light ash grey panel (about #8F8A8B) on each shoulder.
A bright red strap runs from the character's LEFT shoulder down to a dark messenger bag at the RIGHT hip. The strap and the bag never change sides.
The emblem from the third image in bright red, large on the upper back and small on both upper arms: a broken double ring like a gun sight with four short ticks, crossed by one long bold slash and two shorter bold strokes. Never a plain circle with an X.
Medium grey loose cargo trousers (about #5C5B5E), lighter than the coat, with small red zip pulls. Dark sneakers with thick white soles.
```

## 인물: 보존관

```text
The archive guardian, exactly the person in the second image: a slim student in the late teens with narrow shoulders and a slim neck.
Chin-length bob in dark blue-violet, the same colour in every cell. The fringe is parted so that both eyes are visible.
Long navy coat to mid-calf, belted high at the waist, clear medium navy (about #32486E), never near-black. Cream trim down the front edges and around the hem, two cream bands on each cuff, a wide cream panel straight down the middle of the back. White shirt, dark grey vest, and on the character's LEFT side of the chest a small round cream badge with a white ID card hanging from it.
The emblem from the third image in cream on the navy cloth, large between the shoulder blades and small on both upper arms: a pointed hexagonal shield split by a vertical line, with nested bracket-shaped bars on each side. Never a plain or empty hexagon.
Slate grey straight trousers (about #535862), dark leather loafers with a lighter sole edge.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/check.py assets/characters/v2/12-luddite-act-front-2.png
```

12번 칸의 머리, 몸, 발의 폭과 윤곽을 원화와 비교하고, 나머지 칸의 머리 크기도 잰다. 마지막 줄이 `PASS`여야 한다. 지난 여섯 장은 모두 `NOT PASSED`였다.

검사가 재지 못하는 것은 눈으로 본다. 검사가 `output/work/character-look/check-….png`에 원화(맨 왼쪽)와 열두 칸을 같은 크기로 늘어놓아 준다.

- [ ] 팔 길이, 손 크기, 신발 크기, 어깨 폭이 원화와 같다. 특히 5, 9, 10번처럼 선 칸을 원화와 견준다.
- [ ] 6번과 7번의 머리도 다른 칸과 같은 크기다. 이 두 칸은 고개가 기울어 검사가 재지 않는다.
- [ ] 3번은 왼손, 4번은 오른손이 자판을 누른다. 두 칸이 똑같지 않다.
- [ ] 얼굴, 머리 모양, 옷, 색이 원화와 같다.
- [ ] 러다이트의 끈은 항상 인물의 왼쪽 어깨에서 오른쪽 엉덩이로 내려간다. 코트 자락이 모든 칸에 있다.
- [ ] 등과 팔의 문양이 로고 파일과 같은 모양이다.
- [ ] 손 옆에 번진 자국이 없고, 손가락과 팔다리의 개수가 맞는다.
- [ ] 배경은 단색 초록이고 그림자, 글자, 선이 없다.

## 보고

그린 그림, 검사 도구가 찍은 마지막 결과 전체, 비교 그림을 함께 보여 준다. 몇 번 만에 통과했는지, 아직 마음에 걸리는 칸이 있으면 번호를 알려 준다.
