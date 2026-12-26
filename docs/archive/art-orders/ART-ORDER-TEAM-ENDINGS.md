# 보존관·러다이트 엔딩 그림 다시 그리기 (Codex용)

접전 엔딩은 열두 장을 모두 새로 그려 화풍이 하나로 맞춰졌다. 남은 두 엔딩에는 **픽셀아트의 흔적**(계단처럼 깨진 선, 네모난 점)이 남은 그림이 여섯 장 있고, 화풍은 괜찮지만 **옷이 옛것**인 그림이 두 장 있다. **이 여덟 장을 접전 엔딩과 같은 화풍으로 다시 그린다.** 장소, 카메라, 물건은 그대로 둔다.

그중 네 장은 손이나 새싹이 화면 안에서 움직인다. 움직일 것을 뺀 **빈 장면**이 한 장씩 더 필요하다. 모두 **열두 장**이다.

**한 그림에 세 번까지만 뽑는다.** 처음 나온 그림이 통과하면 거기서 끝낸다.

## 그릴 것

| 순서 | 파일 | 장면 | 자막 | 바꿀 그림 | 까닭 |
|---|---|---|---|---|---|
| 1 | `guardian/v2/g1-office.png` | 해 질 녘 빈 사무실 | "나는 또 한 줄의 참회록을 써야 한다." | `guardian/01.png` | 픽셀 |
| 2 | `guardian/v2/g2-records-desk.png` | 옛 원고를 보며 연도를 적는 두 손 | "마지막 작품의 연도를 다시 짚어 보았다." | `guardian/02.png` | 픽셀, 옛 소매 |
| 3 | `guardian/v2/g3-card-gate.png` | 출입증을 대는 손 | (출입 거절) | `guardian/03.png` | 옛 소매 |
| 4 | `guardian/v2/g4-night-desk.png` | 밤, 집 책상에서 펜을 든 손 | "기억을 더듬어 첫 글자를 적었다." | `guardian/04.png` | 픽셀, 옛 코트 |
| 5 | `guardian/v2/g4-night-desk-empty.png` | 4번에서 손과 펜을 뺀 것 | | | 움직임용 |
| 6 | `luddite/v2/l1-sprout.png` | 부서진 드라이브 사이에서 자란 새싹 | "그, 모오든 쇠붙이는 가라." | `luddite/01.png` | 픽셀 |
| 7 | `luddite/v2/l1-sprout-empty.png` | 6번에서 가운데 큰 새싹만 뺀 것 | | | 움직임용 |
| 8 | `luddite/v2/l2-pulling-drive.png` | 드라이브를 뽑는 손 | "성공적으로 원본을 빼돌렸다." | `luddite/02.png` | 픽셀, 옛 소매 |
| 9 | `luddite/v2/l2-pulling-drive-empty.png` | 8번에서 팔과 드라이브를 뺀 것 | | | 움직임용 |
| 10 | `luddite/v2/l4-two-hands.png` | 종이를 건네는 두 사람 | "사람과 사람 사이에 기록과 기억이 이어졌다." | `luddite/04.png` | 옛 점퍼 |
| 11 | `luddite/v2/l5-locked-door.png` | 잠긴 보관소 문으로 뻗은 손 | "인간들에게조차 그 기록을 숨겨야 했다." | `luddite/05.png` | 픽셀, 옛 소매 |
| 12 | `luddite/v2/l5-locked-door-empty.png` | 11번에서 팔을 뺀 것 | | | 움직임용 |

경로는 모두 `assets/endings/cuts/` 아래다. `v2` 폴더는 새로 만든다.

`guardian/05.png`(서버실의 뒷모습)와 `luddite/03.png`(상자 두 개)는 픽셀 흔적이 없어 **그대로 쓴다.** 다시 그리지 않는다.

## 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. **가로로 긴 16:9**(지금 그림은 1672×941)로 만든다. 늘이거나 덧칠하지 않는다.
2. 세 번 안에 통과하지 못하면 가장 나은 것을 저장하고 무엇이 어긋났는지 보고한다.
3. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알리고, 표에 적힌 이미지로 처음부터 다시 뽑는다. 나온 그림을 다시 넣어 고치지 않는다. **빈 장면 네 장만 예외**로, 통과한 그림을 넣어 만든다.
4. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드를 고치지 않고, 커밋하지 않는다.

## 넣을 이미지

이 순서로 넣는다. 경로는 `assets/endings/cuts/` 아래다.

| 그림 | 첫째: 장면 | 둘째: 화풍 | 셋째: 손과 옷 |
|---|---|---|---|
| `g1` | `guardian/01.png` | `draw/v5/d2-two-monitors.png` | |
| `g2` | `guardian/02.png` | `draw/v5/d2-two-monitors.png` | `draw/v5/c1-pens-logo.png` |
| `g3` | `guardian/03.png` | `draw/v5/d3-closing-door.png` | `draw/v5/d2-two-monitors.png` |
| `g4` | `guardian/04.png` | `draw/v5/d2-two-monitors.png` | `draw/v5/c2-leaving-logo.png` |
| `l1` | `luddite/01.png` | `draw/v5/d1-rooftop.png` | |
| `l2` | `luddite/02.png` | `draw/v5/d2-two-monitors.png` | `draw/v5/c1-pens-logo.png` |
| `l4` | `luddite/04.png` | `draw/v5/a1-door-still-logo.png` | `assets/characters/v2/guide/film-luddite.png` (저장소 맨 위부터의 경로) |
| `l5` | `luddite/05.png` | `draw/v5/d3-closing-door.png` | `draw/v5/c1-pens-logo.png` |

| 이미지 | 따를 것 | 따르지 않을 것 |
|---|---|---|
| 첫째 | 장소, 카메라, 물건과 그 자리, 빛과 색 | **픽셀아트.** 계단처럼 깨진 선, 네모난 점, 점으로 찍은 질감. 옛 옷 |
| 둘째 | 그리는 솜씨. 부드러운 붓질, 매끈한 선, 천천히 번지는 명암 | 그림 속의 사람과 장소 |
| 셋째 | 손 모양, 살빛, 옷과 소매 | 자세, 들고 있는 물건, 장소 |

## 공통 글

여덟 장 앞에 모두 붙인다. 빈 장면에는 붙이지 않는다.

```text
Draw ONE wide still for the ending film of a Korean story game.

The FIRST image is the old version of this very shot. Keep from it the place, the camera, every object and where it stands, the light and the colours. Do NOT copy its stair-stepped edges, its square dots, its dithering or its speckled surfaces: the film is no longer pixel art. The clothes in it are out of date as well.
The SECOND image is a finished picture from the same series. It decides HOW THIS PICTURE IS PAINTED. Do not take its people or its place.

STYLE, as in the SECOND image: soft, hand-painted illustration at full resolution. Edges are smooth and clean, outlines are dark and soft and vary in width, surfaces are large and quiet, light and shadow change gradually. The two pictures have to look as if the same hand had painted them on the same day.
NOT pixel art, no visible pixels, no mosaic edges, no noise or grain, not crisp cel shading, not a photograph, not 3D.

No face and no reflection of a face anywhere. No text, no letters, no numbers, no logo, no watermark.
```

## 장면 글

### `g1-office.png`

```text
THE SHOT: the empty office of an archivist at sunset. A desk with a large switched-off monitor on the LEFT, its dark glass showing only a faint reflection of the empty chair. Behind the desk an empty office chair, shelves full of document binders, a trailing green plant. On the RIGHT a wide window with a half-raised blind: the skyline of Seoul with a tower on a hill, the river, a low sun in a pink and violet sky.
A narrow desk lamp is lit above the monitor. On the desk, in a strip of evening light, lies one large sheet with an empty printed grid; TWO pens lie on it side by side, a navy blue one and a silver one, both seen completely. A stack of paper with a black clip on the RIGHT, a pen holder and a pad of yellow notes on the LEFT.
Somebody has just finished the last day of work and gone home. Nobody is there.
```

### `g2-records-desk.png`

```text
THE SHOT: a desk seen from above through the eyes of the person working at it, late in the evening. The LEFT hand holds up a single sheet: an old, yellowed, stained manuscript page. The RIGHT hand holds a black stylus over a tablet and is about to fill in one field.
The THIRD image shows, in its LEFT half, the hands and the sleeves of this person, the guardian; take over the shape of the hands, the colour of the skin and the clothes: small, slender hands, navy blue coat sleeves with a broad champagne cuff and a narrow white shirt cuff. Both sleeves are alike. Each hand has five fingers.
THE OLD PAGE IS BLANK: aged paper, stains, worn corners, but no writing and no marks that look like writing. The film writes on it.
THE SCREENS: a tablet on the LEFT, a large one at the top RIGHT with an empty calendar grid, and the tablet under the stylus at the lower RIGHT. They show only plain bars, boxes and thumbnails in dark and light blue, no writing. On the tablet under the stylus ONE input field is bright and completely empty, and the tip of the stylus points at it without covering it.
Around them: a desk lamp at the top, a plant, a cup with pens, a small drive, an empty spiral notebook, a pad of yellow notes, a stack of paper with a black clip.
```

### `g3-card-gate.png`

```text
THE SHOT: the entrance gate of the archive, seen through the eyes of the person who wants to go in. From the lower edge, one RIGHT arm reaches up and holds a white key card against a card reader on the LEFT wall. The screen of the reader is black and empty. Behind the glass wall on the RIGHT lies the bright archive: movable shelves, a counter with a small screen, a trolley with boxes and paper, a polished floor. A low glass barrier stands in the way.
The THIRD image shows, at its LEFT edge, the hand and the sleeve of this person, the guardian; take over the shape of the hand, the colour of the skin and the clothes: a small, slender hand, a narrow white shirt cuff, a broad champagne cuff with two small buttons, and above it the plain navy blue sleeve of the coat. There are NO stripes around the sleeve.
The card is plain white with a gold chip and one navy corner, nothing else on it. The whole card, the hand and the sleeve down to the lower edge are seen, and nothing stands in front of them.
```

### `g4-night-desk.png`

```text
THE SHOT: a wooden desk at home, late at night, under one warm lamp. A RIGHT hand with a navy blue ballpoint pen has just touched a blank sheet of paper and is about to write the first letter. It is the hand of the guardian after work: small and slender, five fingers, in the ribbed cuff of a dark navy sweater.
THE PAPER IS BLANK: a few white sheets lying on each other, no lines, no dots, no writing, seen completely apart from the part under the hand.
On the LEFT, the coat from work hangs over the back of a desk chair. The THIRD image shows this coat on its owner, the figure on the LEFT: long, navy blue, with a champagne stripe, champagne hems and broad champagne cuffs. Here it is empty, hung over the chair back, soft and heavy, reaching far down.
On the desk: a closed laptop, a phone, earphones in a white case, a box with sockets and cables, a cup with pens, a clear drawer box, a pad of yellow notes, an open box with a charger. On the wall a pegboard with headphones and a trailing plant. Through the window on the LEFT the night city with a lit tower on a hill.
```

### `l1-sprout.png`

```text
THE SHOT: a cracked concrete window sill at sunset. On it lies the metal shell of an old hard drive, broken open: the empty lower case on the LEFT, its lid leaning on the RIGHT. Dark soil and moss have gathered between the two.
THE HEART OF THE PICTURE: out of that soil, near the middle, grows ONE tall green shoot with a straight stem, two or three leaves and drops of water on them. It catches the last light and is seen completely, from the soil to the tips of its leaves. Two much smaller seedlings stand low in the soil beside it.
Behind the glass: the skyline of Seoul at sunset, a very tall tower on the LEFT, a tower on a hill on the RIGHT, the river, a low sun, pink and violet clouds. At the LEFT edge leaves of a plant, a small box with sockets, two pens on a stack of blank paper, the corner of a machine with a small green light.
Nobody is there.
```

### `l2-pulling-drive.png`

```text
THE SHOT: a dark server room at dusk, close to the desk. From the LEFT edge one arm reaches in; the hand grips a flat, dark grey drive with one pale diagonal stripe and pulls it out of a small docking station. The dock has one bright green light on its front. The lower end of the drive is still in the slot.
The THIRD image shows, in its RIGHT half, the hands and the clothes of this person, the luddite; take over the shape of the hands, the colour of the skin and the clothes: a slender hand with five fingers, a wide charcoal grey coat sleeve with a plain, broad cuff of the same cloth. No red on the sleeve, no emblem.
THE SCREEN on the RIGHT shows a broken mosaic: large and small rectangles in bright red and very dark red, some of them shifted sideways. They have clean, straight edges. No fine dots, no picture, no writing.
Behind: a rack with small green and red lights, a window with the evening city and a tower on a hill. On the desk: a stack of blank paper at the lower LEFT, two pens at the lower RIGHT, an open tray with a coiled cable. The desk reflects the green light and the red screen.
```

### `l4-two-hands.png`

```text
THE SHOT: a hiding place full of old equipment, at night, lit by one narrow lamp. Two members of the same secret group stand on both sides of a metal table and hand over ONE sheet of paper: the person on the LEFT gives it, the person on the RIGHT takes it. Both hold it for this moment. The picture ends at their necks, no head is seen.
The THIRD image shows the clothes of BOTH people, the luddites, from the side and from behind; both wear exactly this: one long, loose, charcoal grey hooded coat that runs on below the table without a hem or a waistband, a light grey panel on the shoulder, a high collar with a red lining, one single red strap with a metal buckle across the chest, a wide sleeve with a plain, broad cuff, a round red emblem on the upper arm. It is a COAT, not a jacket. The clothes are soft and hang loosely; neither person is broad or muscular.
Four slender hands may be seen at most, each with five fingers.
THE SHEET IS BLANK: white, slightly bent between the two hands, no writing, no drawing. The film writes on it.
Between the two, in the background, a grey steel cabinet with two doors, locked with one padlock. It stands free, no arm and no lamp in front of it. On the table: boxes with small white lights, a cup with two pens, a stack of blank paper, a cutting mat. A window at the back with the blue night city.
```

### `l5-locked-door.png`

```text
THE SHOT: outside, at night, in front of the heavy steel door of a hidden store. From the lower LEFT one arm reaches toward the door; the open hand has stopped in the air just before touching it.
The THIRD image shows, in its RIGHT half, the hands and the clothes of this person, the luddite; take over the shape of the hands, the colour of the skin and the clothes: a slender hand with five fingers, a wide charcoal grey coat sleeve with a plain, broad cuff of the same cloth. No red on the sleeve, no emblem.
THE DOOR: grey steel with cut corners, a wide window behind wire mesh through which dark crates and one small red light are seen, a band of pale slanted stripes at the bottom. To the RIGHT of the window, a narrow lock panel glows red: one simple padlock sign, below it a dark sensor field. The lock panel is seen completely. Heavy hinges on the RIGHT.
On the LEFT: a security camera with a red light, a small wall lamp shining down on the concrete, a fence, a low building with lit windows, the night city with a lit tower on a hill.
```

## 빈 장면 네 장

짝이 되는 그림이 통과한 다음에 만든다. **통과한 그림 한 장만** 넣고 아래 글을 쓴다. 두 장을 번갈아 볼 때 뺀 것 말고는 아무것도 움직이지 않아야 한다.

```text
Repeat this picture exactly, with ONE change: take away {WHAT}. Paint what lies behind it, as if it had never been there, including the shadow it threw.
Everything else stays exactly where it is and as it is: the same camera, the same size, the same objects, the same light, the same colours, the same painting. Add nothing.
```

| 파일 | `{WHAT}` |
|---|---|
| `g4-night-desk-empty.png` | `the hand, the sleeve and the pen in it. The sheet of paper is completely blank and fully visible` |
| `l1-sprout-empty.png` | `the one tall shoot in the middle with all its leaves. The two small seedlings and the soil stay` |
| `l2-pulling-drive-empty.png` | `the whole arm, the hand and the drive. The slot of the docking station is empty and dark` |
| `l5-locked-door-empty.png` | `the whole arm and the hand` |

## 눈으로 볼 것

- [ ] 확대해도 계단처럼 깨진 선이나 네모난 점이 없다.
- [ ] 둘째 이미지와 나란히 놓으면 같은 사람이 그린 것처럼 보인다.
- [ ] 예전 그림과 번갈아 보면 물건의 자리가 거의 그대로다.
- [ ] 손이 작고 가늘며 손가락이 다섯 개다.
- [ ] `g2`, `g3`: 소매 끝이 넓은 샴페인색이다. 소매를 두른 줄무늬가 없다.
- [ ] `g2`의 원고, `g4`의 종이, `l4`의 종이가 비어 있다. 글씨처럼 보이는 자국도 없다.
- [ ] `g4`: 의자에 걸린 것이 점퍼가 아니라 긴 코트다.
- [ ] `l4`: 두 사람 모두 점퍼가 아니라 긴 코트를 입었다. 빨간 끈은 한 사람에 하나다. 머리가 보이지 않는다.
- [ ] 빈 장면을 짝과 번갈아 보면 뺀 것 말고는 움직이지 않는다.

문양이 조금 틀린 것은 다시 뽑지 않는다. 정식 로고를 나중에 얹는다.

## 보고

그림마다 몇 번 만에 나왔는지, 마음에 걸리는 점이 무엇인지 알려 준다.
