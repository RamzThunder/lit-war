# 접전 엔딩 다시 그리기 (Codex용)

접전 엔딩 영상은 두 캐릭터가 확정되기 전에 그렸다. 그래서 영상 속 두 사람이 지금 게임의 보존관, 러다이트와 다르다. **사람이 나오는 그림 열두 장을 새 그림 아홉 장으로 바꾼다.** 장소, 카메라, 두 사람이 하는 일은 그대로 두고 **사람만 지금 캐릭터로** 바꾼다.

**두 번에 나누어 그린다.** 1차 두 장이 나머지의 바탕이 되므로, 1차를 그리면 멈추고 확인을 기다린다.

## 그릴 그림

저장할 곳: `assets/endings/cuts/draw/v5/`

| 차례 | 파일 | 장면 | 나오는 때와 대사 | 바꿀 그림 (`assets/endings/cuts/draw/`) |
|---|---|---|---|---|
| **1차** | `a1-door-still.png` | 잠긴 문 앞에 마주 선 두 사람. 봄밤 | 0:24 러다이트 "결국 둘 다 못 들어가네."<br>0:34 말없이 서 있다 | `04.png`, `04-03-a.png` |
| **1차** | `b1-bench-both-write.png` | 벤치 양 끝에 등지고 앉아 둘 다 적는다. 흐린 늦가을 | 1:06 "지금 눈 내리고…" "매화 향기 홀로 아득하니." | `05-v2.png` |
| 2차 | `a2-guardian-points.png` | 보존관이 삿대질하고 러다이트가 기막혀한다 | 0:27 보존관 "네가 망가뜨리지만 않았어도."<br>0:29 러다이트 "...허?" | `04-02-hq-guardian-points.png`, `04-02-hq-both-still.png` |
| 2차 | `a3-luddite-points.png` | 러다이트가 삿대질한다 | 0:31 러다이트 "네가 HUMAN 밑에서 일하지만 않았어도." | `04-02-hq-luddite-points.png` |
| 2차 | `a4-door-autumn.png` | 같은 자리에 그대로 선 두 사람. 흐린 늦가을 | 0:43 "그런데도 아무도 먼저 돌아서지 않았다." | `04-03-b.png` |
| 2차 | `b2-bench-luddite-stands.png` | 보존관은 앉아 종이를 꺼내고 러다이트는 빈손으로 서 있다 | 0:52 러다이트 "뭐 해?" | `04-03-d-guardian-paper-v2.png` |
| 2차 | `b3-bench-luddite-sits.png` | 러다이트가 털썩 앉아 가방에서 종이를 꺼낸다 | 1:03 대사 없음 | `04-03-d-luddite-sits-v3.png` |
| 2차 | `c1-pens.png` | 두 사람의 손과 종이. 화면을 반으로 나눈다 | 1:15 "다음 구절을 각자의 종이에 기록했다." | `05-pens.png` |
| 2차 | `c2-leaving.png` | 쪽지를 들고 서로 다른 쪽으로 돌아선 뒷모습 | 1:20 "HUMAN은 인간들의 기록실 접근을 차단했다." | `06-v2.png` |

보존관은 적고 러다이트는 서 있는 장면(0:56)은 `b1`의 왼쪽과 `b2`의 오른쪽을 이어서 만든다. 따로 그리지 않는다.

## 지금 그림에서 틀린 점

**보존관**

- 허리를 조이고 옷자락을 치마처럼 퍼뜨렸다. 지금은 마른 소년이고 코트가 곧게 떨어진다.
- 머리가 끝을 자로 자른 헬멧 같다. 지금은 가는 가닥이 모인 단발이고 끝이 살짝 흩어진다.
- 코트가 거의 검다. 지금은 남색이 분명하다.
- 벤치에서 끈 달린 군화를 신었다. 지금은 검은 단화다.
- 오른쪽을 볼 때 사원증이 보인다. 사원증은 왼쪽 가슴에 있어 이쪽에서는 보이지 않는다.

**러다이트**

- 허리까지 오는 **짧은 점퍼**에 주머니 달린 바지다. 지금은 무릎 아래까지 오는 **긴 코트** 한 벌이다. 가장 크게 다른 점이다.
- 어깨가 넓은 어른 남자 몸집이다. 지금은 마른 학생이다.
- 어깨의 밝은 회색 천과 코트 끝의 빨간 끈이 없다.

**장면끼리 어긋난 점**

- 손 클로즈업만 주황 불빛이 켜진 밤이다. 앞뒤 장면은 흐린 낮이다.
- 마지막 장면은 제자리에 서 있는데 다리만 걷는 모양이다.

## 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. **가로로 긴 16:9**(지금 그림은 1672×941)로 만든다. 늘이거나 덧칠하지 않는다.
2. **한 그림에 세 번까지만 뽑는다.** 처음 나온 그림이 통과하면 거기서 끝낸다. 세 번 안에 안 되면 가장 나은 것을 저장하고 무엇이 어긋났는지 보고한다.
3. **1차 두 장을 그리면 멈춘다.** 확인을 받은 뒤에 2차를 시작한다.
4. 2차의 `a2`, `a3`, `a4`는 언제나 `a1`에서, `b2`, `b3`는 언제나 `b1`에서 만든다. 2차 그림을 다시 다음 그림의 바탕으로 쓰지 않는다.
5. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알리고, 표에 적힌 이미지로 처음부터 다시 뽑는다.
6. **문양만 틀렸으면 다시 뽑지 않는다.** 나중에 로고를 얹는다. 어느 그림의 어느 문양이 틀렸는지만 적어 둔다.
7. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드를 고치지 않고, 커밋하지 않는다.

## 넣을 이미지와 글

| 그림 | 넣는 이미지 (이 순서로) | 이어 붙일 글 |
|---|---|---|
| `a1` | `04.png` · 보존관 · 러다이트 · 원화 | 새로 그리기 + 두 사람 + `a1` |
| `b1` | `05-v2.png` · 보존관 · 러다이트 · 원화 | 새로 그리기 + 두 사람 + `b1` |
| `c1` | `05-pens.png` · 보존관 · 러다이트 · 원화 | 새로 그리기 + 두 사람 + `c1` |
| `c2` | `06-v2.png` · 보존관 · 러다이트 · 원화 | 새로 그리기 + 두 사람 + `c2` |
| `a2`, `a3` | `v5/a1-door-still.png` · 보존관 · 러다이트 | 한 곳만 바꾸기 + 두 사람 + 그 장면 |
| `a4` | `v5/a1-door-still.png` · `04-03-b.png` | `a4` 하나만 |
| `b2`, `b3` | `v5/b1-bench-both-write.png` · 보존관 · 러다이트 | 한 곳만 바꾸기 + 두 사람 + 그 장면 |

| 이름 | 파일 | 따를 것 | 따르지 않을 것 |
|---|---|---|---|
| 숫자로 시작하는 그림 | `assets/endings/cuts/draw/` | 장소, 카메라, 계절, 빛, 두 사람의 자리와 하는 일 | **사람의 옷, 머리, 몸집, 신발**, 거친 질감 |
| 보존관 | `assets/characters/v2/guide/film-guardian.png` | 옷, 머리, 몸집. 왼쪽은 옆모습, 오른쪽은 뒷모습 | 차렷 자세, 흰 바탕 |
| 러다이트 | `assets/characters/v2/guide/film-luddite.png` | 옷, 머리, 몸집. 왼쪽은 옆모습, 오른쪽은 뒷모습 | 차렷 자세, 흰 바탕 |
| 원화 | `assets/concept/characters/guardian-luddite-sheet.png` | **화풍.** 부드럽고 굵은 선, 천천히 번지는 명암 | 표의 틀과 배경. 옷은 위의 두 견본을 따른다 |

## 공통 글

### 새로 그리기

```text
Draw ONE wide still for the ending film of a Korean story game. Two young people from opposing sides have both been locked out of an archive.

The FIRST image is the old version of this very shot. Keep from it the place, the camera, the season, the light, where the two people are and what they do. Its two PEOPLE are outdated, they were drawn before the characters were final: do NOT copy their clothes, hair, build or shoes.
The SECOND image is the guardian of the archive, the THIRD image is the luddite. Both are final; each is shown from the side and from behind. They decide WHO the two are, what they wear and how slim they are.
The FOURTH image is the original painting of both characters. It decides HOW THE PEOPLE ARE PAINTED. For the cut of the clothes follow the SECOND and THIRD image.

STYLE: soft, hand-painted illustration. The dark outline of the people is rather thick and soft, strongest around the silhouette, and its width varies. The clothes are large, quiet areas with only a few soft folds; the shading changes gradually. The place behind them is painted by the same hand, a little softer and quieter than the people, so that they belong into it: the light of the scene falls on them, their feet and coats touch the ground or the bench with a soft shadow, and the wet tiles reflect them.
NOT crisp cel shading, no gritty or scratchy texture on the clothes, no glowing orange edge around the people, not a photograph, not 3D.

FACES ARE NEVER SHOWN in this film: no eyes, nose, mouth, cheek or chin, no profile, no face in a reflection. The camera or the turned head hides them; nothing is blurred or covered.
Nobody else is in the picture. No text, no captions, no watermark.
```

### 한 곳만 바꾸기

```text
The FIRST image is a finished picture from the ending film of a Korean story game. Paint the same picture again with ONLY the change described below. The place, the camera, the light, the way of painting, the size and the place of both people and everything that is not named stay exactly as in the FIRST image: in the film the two pictures follow directly on each other.
The SECOND image is the guardian, the THIRD image is the luddite, each from the side and from behind. Use them only for parts of the clothes that the change brings into view.

FACES ARE NEVER SHOWN in this film: no eyes, nose, mouth, cheek or chin, no profile, no face in a reflection. The camera or the turned head hides them; nothing is blurred or covered.
Nobody else is in the picture. No text, no captions, no watermark.
```

### 두 사람

```text
"LEFT" and "RIGHT" always mean the sides of the PICTURE.

THE GUARDIAN, always on the LEFT: a slim, slightly prickly boy in his late teens with narrow shoulders, thin arms and small hands.
Hair: a chin-length bob of dark blue-violet, made of many narrow strands with a soft purple sheen, its ends loose and slightly curled. Not a smooth helmet with a straight edge.
Clothes: a long NAVY BLUE coat down to the shins, still clearly blue in this light and never nearly black, with thin champagne edges, broad champagne cuffs over a white shirt cuff, a flat belt, one broad champagne stripe straight down the middle of the back below the belt and two champagne lines around the hem. The coat falls STRAIGHT and close to the body: no pinched waist, no wide swinging skirt. A champagne hexagonal emblem on the upper sleeve and on the back. Dark grey straight trousers. Plain black loafers, no boots.

THE LUDDITE, always on the RIGHT: a slim student in the late teens with narrow shoulders and thin arms, loose and a little rough in posture. Not a broad adult man.
Hair: short, tousled, wavy dark brown hair, one round fluffy shape broken by many small curls with thin tips; two thin looped strands stand up on the crown.
Clothes: ONE LONG hooded charcoal grey COAT that reaches from the shoulders to below the knees in one piece. It is NOT a short jacket. It hangs straight, with a slit up the middle of the back, large patch pockets one above the other on both sides of its lower part and a small red tab hanging from the hem on each side. A light ash grey panel on each shoulder; the hood lies down on the back; the inside of the collar is bright red; plain dark cuffs. Baggy dark grey trousers, chunky black sneakers with thick white soles.
A bright red strap runs from the shoulder that is on the LEFT when the luddite is seen from behind down across the body to the opposite hip, where a flat charcoal messenger bag hangs. A bright red round emblem on the upper sleeve and on the back.

Both are about equally tall and equally slim. Every hand is small and slender and has five fingers.
```

## 장면 글

### `a1-door-still.png` (1차)

```text
THE SHOT: a spring night after rain, cherry blossoms, warm lamps, the locked door with its glowing red padlock in the middle. The two stand face to face in front of it, seen exactly from the side: the guardian on the LEFT looks to the right, the luddite on the RIGHT looks to the left.
Nothing happens yet. All arms hang down, all hands are empty. The guardian stands upright and stiff. The luddite stands loosely, with the weight on one leg.
The camera is too close to show their heads: the upper edge of the picture passes through their necks. Both long coats are visible almost completely, down to the hems.
The guardian's ID card hangs on the far side of the chest and is NOT visible from here. The luddite's red strap lies over the near shoulder and runs down across the chest; the bag hangs behind the back.
```

### `b1-bench-both-write.png` (1차)

```text
THE SHOT: a cold, overcast day in late autumn. The camera stands behind a long metal bench; the locked archive lies beyond it. The two sit at the two far ends of the bench, with their backs to each other and to us, and both are writing.
THE GUARDIAN sits at the LEFT end, turned to the LEFT, the back almost straight, the head bowed over a white sheet that lies on a flat, dark navy folder on the thigh. One hand holds the pen, the other holds the sheet.
THE LUDDITE sits at the RIGHT end, turned to the RIGHT, slouching, one foot pulled up a little, the head bent over a small white notepad on the thigh. One hand holds the pen, the other holds the pad.
Both heads are turned away from us so far that only hair can be seen. The tails of BOTH long coats fall over the back edge of the bench and hang down behind it.
The wide middle of the bench between them is completely empty.
```

### `a2-guardian-points.png`

```text
THE CHANGE: the argument has started.
THE GUARDIAN has raised the arm that is nearer to us and points at the luddite at the height of the chest: the slender arm almost straight, the index finger clearly visible against the dark door, the other fingers closed. The fingertip stops well before the luddite. The other arm still hangs down.
THE LUDDITE cannot believe it: the upper body leans back by only a few degrees, the shoulders are pulled up a little, the nearer hand is half open beside the hip with the palm turned up. "...Huh?"
The glowing padlock on the door can still be recognised.
```

### `a3-luddite-points.png`

```text
THE CHANGE: now the luddite hits back.
THE LUDDITE has raised the arm that is nearer to us and points at the guardian at the height of the chest, the upper body leaning forward a little: the slender arm almost straight, the sleeve slipping back slightly, the index finger clearly visible against the dark door, the other fingers closed. The fingertip stops well before the guardian. The other arm still hangs down. The red strap stays where it is.
THE GUARDIAN does not move and stands exactly as in the FIRST image, both arms down.
The glowing padlock on the door can still be recognised.
```

### `a4-door-autumn.png`

이 글 하나만 쓴다. 앞의 공통 글을 붙이지 않는다.

```text
The FIRST image is a finished picture from the ending film of a Korean story game. Paint the same picture again at another time of the year. In the film the FIRST image slowly melts into this one, so the camera, the door, the building and above all the two people, their size, their place, their pose, their clothes and the way they are painted stay EXACTLY as in the FIRST image.
The SECOND image shows only the season and the light. Do NOT take its people: their clothes are outdated.
THE CHANGE: it is a cold, overcast day in late autumn. The cherry branches are bare, a few dry leaves lie on the wet tiles, no blossoms are left. The light is grey-blue and flat; the lamps beside the door glow red instead of orange, and the red padlock is still lit.
The guardian's coat stays clearly navy blue in this light. No faces: the upper edge of the picture passes through the necks as before. No text, no watermark.
```

### `b2-bench-luddite-stands.png`

```text
THE CHANGE: a few minutes earlier.
THE GUARDIAN sits in the same place and in the same direction but is not writing yet: one hand holds the flat, dark navy folder open on the thigh, the other is just lifting a white sheet out of it. No pen. The head is bowed over the folder.
THE LUDDITE is not sitting: the luddite stands beside the RIGHT end of the bench, on our side of it, seen straight from behind and complete from the hair to the sneakers, looking at the locked door. Both arms hang down, both hands are empty. The long coat hangs straight down to below the knees and shows the slit in the back; the bag hangs at the hip on the RIGHT.
The wide middle of the bench stays completely empty.
```

### `b3-bench-luddite-sits.png`

```text
THE CHANGE: a moment earlier.
THE GUARDIAN is writing exactly as in the FIRST image.
THE LUDDITE has just dropped onto the RIGHT end of the bench, turned to the RIGHT like in the FIRST image, a little crooked, one hand still propped on the bench. The other hand is pulling a small white notepad out of the messenger bag at the hip. No pen yet. The tails of the long coat fall over the back edge of the bench.
The wide middle of the bench stays completely empty.
```

### `c1-pens.png`

```text
THE SHOT: two close-ups side by side, separated by ONE thin, straight, vertical black line in the middle. Both people are sitting on the bench and writing; we see only their hands, their sleeves, their laps and the paper. It is the same cold, overcast DAY as on the bench: soft grey-blue daylight, no lamps, no night, no orange lights.
LEFT HALF, THE GUARDIAN: two slender hands on a white sheet that lies on a flat, dark navy folder on the lap; one hand writes with a dark blue pen, the other holds the edge of the sheet. Navy sleeves with broad champagne cuffs and a white shirt cuff.
RIGHT HALF, THE LUDDITE: two slender hands with a small white notepad on the raised thigh; one hand writes with a silver pen, the other holds the pad. Charcoal sleeves with plain dark cuffs, the lower part of the long charcoal coat over the thigh, a piece of the bright red strap.
THE PAPER IS COMPLETELY BLANK in both halves: no lines, no writing, no scribbles; the words are added later. The tip of each pen touches the paper near its middle, and most of the paper, above all its upper half, is not covered by the hands.
```

### `c2-leaving.png`

```text
THE SHOT: the same place at dusk, the wet tiles reflect the red lights. There is no bench. The two are about to go different ways and are seen from behind, complete from the hair to the shoes, far apart: the guardian on the LEFT, turned a little to the LEFT, the luddite on the RIGHT, turned a little to the RIGHT.
THEY STAND STILL: both soles of both people are flat on the ground, the weight rests on one leg, the coats hang down quietly. Nobody is walking, no heel is lifted.
Each holds ONE folded white note in the lowered outer hand: the guardian in the hand on the LEFT, the luddite in the hand on the RIGHT. The notes hang free beside the coats, bright against the dark place. In the film everything else goes dark and only these two notes stay lit.
Both heads are turned away from us so far that only hair can be seen.
```

## 눈으로 볼 것

모든 그림

- [ ] 러다이트의 코트가 어깨부터 무릎 아래까지 **한 벌로 이어진다.** 짧은 점퍼에 바지가 아니다.
- [ ] 보존관의 허리가 조이지 않고 코트가 곧게 떨어진다. 남색이 보인다. 신발은 단화다.
- [ ] 두 사람 모두 마른 학생이다. 손이 크거나 굵지 않고 손가락이 다섯 개다.
- [ ] 얼굴이 조금도 보이지 않는다.
- [ ] 원화와 나란히 놓으면 같은 사람이 그린 것처럼 보인다. 선이 굵고 부드럽다.
- [ ] 두 사람이 바닥이나 벤치에 닿아 있다. 떠 보이지 않는다.

장면마다

- [ ] `a1`~`a3`: 보존관의 사원증이 보이지 않는다.
- [ ] `a2`~`a4`: `a1`과 번갈아 보면 바뀐 곳만 움직인다. 문과 건물이 흔들리지 않는다.
- [ ] `b1`~`b3`: 벤치 가운데가 비어 있다. 번갈아 보면 바뀐 사람만 움직인다.
- [ ] `c1`: 종이가 백지다. 주황 불빛이 없는 낮이다.
- [ ] `c2`: 두 사람의 발바닥이 모두 땅에 붙어 있다. 쪽지 두 장이 옷과 떨어져 또렷하다.

## 보고

그림마다 몇 번 만에 나왔는지, 틀린 문양이 어디인지, 마음에 걸리는 점이 무엇인지 알려 준다. **1차 두 장을 그리면 여기까지 보고하고 멈춘다.**
