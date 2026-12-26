# 접전 엔딩 앞부분 세 장 다시 그리기 (Codex용)

접전 엔딩의 사람 장면 아홉 장([앞선 주문서](ART-ORDER-DRAW-ENDING.md))은 모두 통과했다. 그런데 그 앞에 나오는 세 장이 **픽셀아트**라서, 영상 24초쯤에 화풍이 갑자기 바뀐다. **세 장을 새 그림과 같은 화풍으로 다시 그린다.** 장소, 카메라, 물건은 그대로 둔다.

**한 그림에 세 번까지만 뽑는다.** 처음 나온 그림이 통과하면 거기서 끝낸다.

저장할 곳: `assets/endings/cuts/draw/v5/`

| 파일 | 장면 | 나오는 때와 자막 | 바꿀 그림 |
|---|---|---|---|
| `d1-rooftop.png` | 새벽 옥상. 콘크리트 틈에서 자란 풀 한 포기 | 0:03 "내 여기 가난한 노래의 씨를 뿌려라." | `01.png` |
| `d2-two-monitors.png` | 나란한 모니터 두 대와 두 사람의 손 | 0:09 "기록은 복원과 오염이 반복되었다." | `02.png` |
| `d3-closing-door.png` | 닫히기 직전의 기록실 철문 | 0:17 "원본 보존. 양측 접근 차단." | `03.png` |

`d2`는 화풍만이 아니라 **소매도 옛것**이다. 보존관은 단추 하나 달린 흰 소매였고 러다이트 소매에는 빨간 띠가 있었다. 지금 캐릭터의 소매로 바꾼다.

## 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. **가로로 긴 16:9**(지금 그림은 1672×941)로 만든다. 늘이거나 덧칠하지 않는다.
2. 세 번 안에 통과하지 못하면 가장 나은 것을 저장하고 무엇이 어긋났는지 보고한다.
3. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 알리고, 표에 적힌 이미지로 처음부터 다시 뽑는다. 나온 그림을 다시 넣어 고치지 않는다.
4. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드를 고치지 않고, 커밋하지 않는다.

## 넣을 이미지

모두 `assets/endings/cuts/draw/` 아래에 있다. 이 순서로 넣는다.

| 그림 | 첫째: 장면 | 둘째: 화풍 | 셋째: 손과 소매 |
|---|---|---|---|
| `d1` | `01.png` | `v5/b1-bench-both-write.png` | |
| `d2` | `02.png` | `v5/a1-door-still.png` | `v5/c1-pens.png` |
| `d3` | `03.png` | `v5/a1-door-still.png` | |

| 이미지 | 따를 것 | 따르지 않을 것 |
|---|---|---|
| 첫째 | 장소, 카메라, 물건과 그 자리, 빛과 색 | **픽셀아트.** 계단처럼 깨진 선, 네모난 점, 점으로 찍은 질감 |
| 둘째 | 그리는 솜씨. 부드러운 붓질, 매끈한 선, 천천히 번지는 명암 | 그림 속의 사람과 장소 |
| 셋째 | 두 사람의 손 모양, 살빛, 소매 | 펜과 종이, 앉은 자세 |

## 공통 글

`d1`, `d2`, `d3` 앞에 붙인다.

```text
Draw ONE wide still for the ending film of a Korean story game.

The FIRST image is the old version of this very shot. Keep from it the place, the camera, every object and where it stands, the light and the colours. But it is PIXEL ART, and the film is no longer made that way: do NOT copy its stair-stepped edges, its square dots, its dithering or its speckled surfaces.
The SECOND image is a finished picture from the same film. It decides HOW THIS PICTURE IS PAINTED. Do not take its people or its place.

STYLE, as in the SECOND image: soft, hand-painted illustration at full resolution. Edges are smooth and clean, outlines are dark and soft and vary in width, surfaces are large and quiet, light and shadow change gradually. The two pictures have to look as if the same hand had painted them on the same day.
NOT pixel art, no visible pixels, no mosaic edges, no noise or grain, not crisp cel shading, not a photograph, not 3D.

No face and no reflection of a face anywhere. No text, no letters, no numbers, no logo, no watermark.
```

## 장면 글

### `d1-rooftop.png`

```text
THE SHOT: the flat concrete roof of an archive building at dawn. Far away the skyline of Seoul with a tower on a hill, a river, a violet and pink sky with the last clouds. Long, slanting shadows of the railing lie on the concrete. Solar panels, an air conditioner and an antenna stand at the back on the LEFT.
THE HEART OF THE PICTURE: right of the middle, ONE slender blade of wild grass with a pale ear has grown out of the crack between two concrete slabs, a few narrow leaves at its foot. It is the only living thing here and catches the first light. It is seen completely, from the crack to the tip of the ear, and nothing stands in front of it or directly behind it but plain concrete.
In the lower LEFT corner, on an equipment case: a stack of written pages held by a black clip, two pens lying on it.
Nobody is there.
```

### `d2-two-monitors.png`

```text
THE SHOT: a long desk in the server room of the archive in the evening, seen straight from the front. Two large monitors stand side by side on it, turned slightly toward each other. Behind them four server racks with small red lights, tall windows with the dark city on the LEFT, shelves behind glass on the RIGHT.
Two opponents work here side by side without looking at each other. Only a hand and a forearm of each reach into the picture past the back of an office chair, one from each side. The rest of both people stays outside the picture.
The THIRD image shows the hands and the sleeves of these two people; take over the shape of the hands, the colour of the skin and the clothes:
- From the LEFT edge, the guardian: a small, slender hand on a computer mouse; a navy blue sleeve with a broad champagne cuff and a narrow white shirt cuff.
- From the RIGHT edge, the luddite: a small, slender hand on a keyboard; a charcoal grey sleeve with a plain dark cuff. NO red stripe on it.
Each hand has five fingers and is small beside the monitor.
THE SCREENS: both show the same calm mosaic of small rectangles in pale grey and white, evenly lit. No red on either screen, no picture, no writing: the film adds the rest. Both screens are seen completely, no hand, no object and no reflection covers them.
On the desk between them: a holder with pens, a stack of blank paper, a small black device; a few sheets and a pen in front of each person.
```

### `d3-closing-door.png`

```text
THE SHOT: the massive steel door of the archive in the server hall, seen straight from the front. Its two sliding halves have almost closed: between them stays one narrow, upright gap, as wide as a person's shoulders at most, through which rows of servers with small blue and green lights can be seen in the depth.
The two halves mirror each other: plain grey steel plates with cut corners and a band of dark slanted stripes. They stand perfectly upright; their edges are straight. A red warning light glows in a long housing above the door; the housing carries NO writing. Red light falls softly on the upper part of the door and as a thin strip onto the floor.
On both sides glass walls with server racks behind them, cold blue light, a polished floor that reflects it. A trolley with boxes on the LEFT, a small black wall terminal on the RIGHT.
Nobody is there.
```

## 눈으로 볼 것

- [ ] 확대해도 계단처럼 깨진 선이나 네모난 점이 없다.
- [ ] `v5/a1-door-still.png`와 나란히 놓으면 같은 사람이 그린 것처럼 보인다.
- [ ] 예전 그림과 번갈아 보면 물건의 자리가 거의 그대로다.
- [ ] `d1`: 풀 한 포기가 콘크리트만을 배경으로 온전히 보인다.
- [ ] `d2`: 손이 작고 손가락이 다섯 개다. 러다이트 소매에 빨간 띠가 없다. 두 화면이 가려지지 않았고 빨간색이 없다.
- [ ] `d3`: 문 두 짝이 똑바르고 서로 대칭이다. 가운데 틈이 열려 있다. 글자가 없다.

## 보고

그림마다 몇 번 만에 나왔는지, 마음에 걸리는 점이 무엇인지 알려 준다.
