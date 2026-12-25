# 뒷모습 달리기 다시 그리기 (Codex용)

## 상태: 끝난 주문

**이 그림들도 캐릭터를 키운 뒤 머리가 크고 다리가 짧아 보여서 [새로 그렸다](ART-ORDER-RUN-BACK-2.md).** 지금 게임에는 그 그림이 들어 있다.

다시 그린 그림은 손발의 순서가 맞았지만 견본 인형의 뻣뻣함까지 닮았다. 그래서 그대로 쓰지 않고 이렇게 정했다.

| 진영 | 게임에 쓰는 파일 | 내용 |
|---|---|---|
| 보존관 | `04-guardian-run-back-mixed.png` | 다시 그린 `-2`의 몸과 팔다리 + 처음 04의 휘날리는 코트 자락 |
| 러다이트 | `07-luddite-run-back.png` | 처음 07. 틀린 칸은 `scripts/characters/assemble.py`가 뒤집어 바로잡는다 |

`04-…-back-2.png`는 섞은 그림의 재료이고, `04-…-back-3.png`와 `07-…-back-2.png`는 쓰지 않는다. 다음에 자세 견본을 만들 때는 옷자락과 다리의 부드러움까지 견본에 담거나, 자세만 따르고 옷의 움직임은 자유롭게 그리라고 적는다.

아래는 주문의 기록이다.

`04-guardian-run-back.png`와 `07-luddite-run-back.png` **두 장만** 다시 그린다. 옷과 화풍은 좋았고 **자세가 틀렸다.**

## 무엇이 틀렸나

- 같은 쪽 팔과 다리가 함께 앞으로 나갔다. 왼발이 앞이면 오른팔이 앞이어야 한다.
- 땅을 디딘 발이 칸마다 옆으로 움직였다. 여덟 칸을 돌리면 몸이 좌우로 흔들려 보인다.
- 팔이 네 칸 동안 멈춰 있다가 한 번에 반대로 바뀌었다.
- 보존관 코트 뒤의 크림색 띠가 왼쪽, 오른쪽으로 휘었다.

## 자세 견본

`assets/characters/v2/guide/run-back-pose.png`를 `view_image`로 먼저 연다. 달리기를 계산해 그린 인형이고, **여덟 칸 모두 등 쪽에서 본 뒷모습**이다. **자세, 손발의 위치, 칸의 위치는 이 그림을 그대로 따른다.**

- 파랑은 왼팔과 왼다리, 주황은 오른팔과 오른다리다. 뒷모습이라 화면의 왼쪽이 곧 인물의 왼쪽이다.
- 머리는 뒤통수, 흰 육각형은 등의 문양 자리다.
- 연노랑 발은 들려서 신발 바닥이 보이는 발이다. 그 밖의 발은 뒤꿈치가 보인다.
- 손은 팔을 뒤로 뺐을 때만 엉덩이 옆에 보인다. 앞으로 굽힌 손은 몸과 팔꿈치에 가려 보이지 않는다.
- 밝은 세로 띠는 코트의 한가운데다. 늘 등뼈 아래로 곧게 내려온다.
- 인형의 생김새, 색, 단순한 코트 모양은 따라 그리지 않는다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. 한 번에 한 장씩 만든다.
2. 참고 이미지는 아래 순서로 세 장을 넣는다. **이전 04와 07은 넣지 않는다.** 틀린 자세를 다시 베끼게 된다.

   | | 보존관 | 러다이트 |
   |---|---|---|
   | 첫째 (자세) | `assets/characters/v2/guide/run-back-pose.png` | 같음 |
   | 둘째 (인물) | `assets/characters/v2/01-guardian-model.png` | `assets/characters/v2/02-luddite-model.png` |
   | 셋째 (문양) | `assets/concept/logos/guardian-logo.png` | `assets/concept/logos/luddite-logo.png` |

3. 프롬프트는 **공통**과 그 진영의 **인물**을 이어 붙여 쓴다.
4. 1536×1024 PNG로, 아래 새 이름으로 저장한다. 기존 04와 07은 덮어쓰지 않는다.
   - `assets/characters/v2/04-guardian-run-back-2.png`
   - `assets/characters/v2/07-luddite-run-back-2.png`
5. 만들 때마다 [확인](#확인)을 한다. 어긋난 칸이 있으면 그 점만 짚어 다시 만든다. 한 장에 네 번까지 해 보고, 그래도 남으면 가장 나은 것을 저장하고 어느 칸이 어긋났는지 보고한다.
6. PNG를 저장하는 데까지만 한다. 자르거나 크기를 바꾸지 않고, 코드를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Redraw the FIRST attached image, a pose guide of a mannequin running away from the viewer, as the character in the SECOND attached image. Copy the pose of every one of the eight mannequins exactly: which foot is on the ground, how high the other foot is, which arm is forward, and where each figure stands in its cell. Replace the mannequin completely; keep none of its colours or shapes.

Sheet: 4 columns and 2 rows, eight full-body figures, all seen from STRAIGHT BEHIND at eye level. The back of the head faces the viewer in every cell; the face is never visible and the body never turns. In this view the left side of the picture is the character's left side.

Frame 1: the LEFT foot has just landed. The right foot is lifted behind, its sole facing the viewer. The LEFT arm is swung back: its elbow points toward the viewer and its hand shows beside the hip. The RIGHT arm is forward: only its upper arm and elbow show, the hand is hidden in front of the body.
Frame 2: weight sinks onto the bent left leg, the body is at its lowest. The right foot is still lifted behind, sole visible. Arms as in frame 1, slightly closer to the body.
Frame 3: the body rises over the left foot. The right foot passes low beside the left ankle, heel visible, no sole. BOTH elbows are level at the sides and NO hand is visible: the forearms point away from the viewer.
Frame 4: the left toes push off, the left sole faces the viewer just above the ground. The right foot reaches forward, just above the ground. The body is at its highest. The RIGHT arm is now swung back with its hand visible beside the hip; the LEFT arm is forward, its hand hidden.
Frames 5 to 8: frames 1 to 4 with left and right swapped, for legs and arms.

Three rules matter most:
1. Opposite arm and leg. When the left foot is in front, the left hand is behind, and the other way round. Never the same side together.
2. The feet stay on two fixed tracks. The left foot is always slightly left of the spine and the right foot slightly right of it, at the same distance in all eight frames. A foot moves only up and down, never sideways, and never crosses under the body.
3. The spine is a fixed vertical line. Head, back emblem, belt and the middle of the coat hem lie on it in every frame. The coat only lifts and drops with the steps; its hem spreads evenly to both sides and never swings to one side.

A light jog, body upright, elbows bent about 90 degrees, hands loosely closed. The same person at the same scale in every cell: identical head size, coat length, hair and colours. The figures of one row share one ground line. Each figure is complete and fully inside its cell, with a wide gap to its neighbours.

Style: 2D anime game character sprite sheet, clean thin dark outlines, crisp cel shading in two or three tones, exactly the drawing style, proportions and colours of the second image. Flat neutral light: no rim light, no glow, no cast shadow, no ground shadow.
Background: one flat pure green #00FF00, no floor, no lines, no frames. No green on the character. No text, numbers, arrows or watermark.
```

## 인물: 보존관

```text
The archive guardian from behind, as in the right-hand figure of the second image. Chin-length dark blue-violet bob. Long navy coat to mid-calf (about #32486E), belted at the waist, two cream bands on each cuff, a cream band along the hem.
A wide cream panel runs from the belt to the hem. In ALL eight frames it hangs perfectly straight down the middle of the coat, exactly below the back emblem, with the same amount of navy on its left and right. It never curves or leans.
The emblem from the third image in cream, large between the shoulder blades and small on both upper arms: a pointed hexagonal shield split by a vertical line, with nested bracket-shaped bars on each side.
Slate grey straight trousers (about #535862), dark leather loafers with tan soles.
```

## 인물: 러다이트

```text
The Luddite from behind, as in the right-hand figure of the second image. Tousled dark brown wavy hair reaching the nape. Hooded charcoal coat, clearly grey (about #4B474A), hood down, a light ash grey panel on each shoulder. The coat is split at the back: the split starts exactly on the spine and its two tails open evenly to both sides, ending just below the knees, with two cargo pockets on each side and short red strap ends under the hem.
A bright red strap runs from the LEFT shoulder across the back down to a dark messenger bag at the RIGHT hip. The strap and the bag stay on these sides in ALL eight frames; they are not swapped in frames 5 to 8.
The emblem from the third image in bright red, large on the upper back and small on both upper arms: a broken double ring like a gun sight with four short ticks, crossed by one long bold slash and two shorter bold strokes.
Medium grey loose cargo trousers (about #5C5B5E), dark sneakers with thick white soles.
```

## 확인

그림을 크게 열어 칸마다 본다.

| 칸 | 땅을 디딘 발 | 든 발 | 엉덩이 옆에 손이 보이는 팔 |
|---|---|---|---|
| 1, 2 | 왼발 | 오른발, 바닥이 보임 | 왼팔 |
| 3 | 왼발 | 오른발, 왼 발목 옆을 낮게 지남 | 없음 (양 팔꿈치만 보임) |
| 4 | 없음 (왼발 끝이 막 떨어짐) | 오른발이 앞으로 | 오른팔 |
| 5, 6 | 오른발 | 왼발, 바닥이 보임 | 오른팔 |
| 7 | 오른발 | 왼발, 오른 발목 옆을 낮게 지남 | 없음 (양 팔꿈치만 보임) |
| 8 | 없음 (오른발 끝이 막 떨어짐) | 왼발이 앞으로 | 왼팔 |

- [ ] 여덟 칸 모두 뒷모습이다. 얼굴, 셔츠, 코트 앞섶이 보이지 않는다.
- [ ] 여덟 칸 모두 표와 같다.
- [ ] 1, 2, 3번의 왼발이 등뼈에서 같은 거리에 있다. 5, 6, 7번의 오른발도 그렇다.
- [ ] 머리, 등 문양, 허리띠 가운데, 코트 자락 가운데가 한 줄로 곧다.
- [ ] 보존관의 크림색 띠가 여덟 칸 모두 곧다. 러다이트의 끈과 가방은 여덟 칸 모두 같은 쪽이다.
- [ ] 머리 크기와 코트 길이가 여덟 칸 모두 같다.
- [ ] 인형의 파랑, 주황, 연노랑이 남아 있지 않다.
- [ ] 배경은 단색 초록이고 그림자, 글자, 선이 없다.

## 보고

두 장을 보여 주고, 몇 번 만에 나왔는지와 아직 어긋난 칸이 있으면 번호를 알려 준다.
