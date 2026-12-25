# 뒤로 뛰는 모습 다시 그리기 (Codex용)

**끝난 주문.** 두 장 모두 검사를 통과해 게임에 들어갔다. 머리와 등을 원화 그대로 세워 두고 나머지만 그리게 한 방식이 잘 들었다. 아래는 그때의 주문 기록이다.

두 장을 그린다. 게임에서 위쪽으로 뛰어갈 때 보이는 뒷모습이다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 견본 (`assets/characters/v2/guide/`) |
|---|---|---|
| 1 | `04-guardian-run-back-4.png` | `run-guardian-back.png` |
| 2 | `07-luddite-run-back-3.png` | `run-luddite-back.png` |

## 무엇이 틀렸나

게임에서 캐릭터를 키우니 뒷모습만 **작고 짤막해** 보인다. 재 보니 이렇다.

- 머리 폭이 원화보다 보존관은 11%, 러다이트는 6% 크다. 그런데 키는 원화보다 10% 가까이 작다.
- 긴 코트가 무릎 아래까지 덮어서 다리가 거의 보이지 않는다.
- 팔은 짧고 몸통은 뭉툭하다.

그래서 이번에는 **머리와 몸통은 확정된 원화를 그대로** 쓰고, 팔과 다리와 휘날리는 코트 자락만 그린다.

## 견본

1536×1024 초록 바탕의 4×2 칸이다. 한 칸은 384×512이고, 선 자세의 키가 440픽셀인 크기다.

- **머리, 목, 어깨, 등, 문양은 원화다.** 크기도 자리도 바꾸지 않는다. 칸마다 높이가 조금씩 다른 것은 뛰면서 몸이 오르내리기 때문이다.
- **그림은 무릎 높이에서 잘려 있다.** 거기가 휘날리는 코트의 아랫단이 올 자리다. 그 아래로 무릎과 종아리가 드러나야 다리가 길어 보인다.
- **늘어뜨린 두 팔은 지우고** 선을 따라 새로 그린다.
- **하늘색은 그림의 왼쪽 팔다리, 분홍은 오른쪽 팔다리다.** 뒷모습이라 그림의 왼쪽이 곧 인물의 왼쪽이다.
  - 발 끝의 **꽉 찬 점**은 뒤꿈치가 보이는 발, **빈 고리**는 들려서 신발 바닥이 보이는 발이다.
  - 팔 끝의 **큰 점**은 주먹이다. 큰 점이 없는 팔은 앞으로 나간 팔이라 팔꿈치까지만 보이고 손은 몸에 가린다.
- **선은 자리만 알려 준다.** 팔다리는 막대가 아니다. 소매와 바지에 주름이 지고, 어깨와 엉덩이가 걸음을 따라 조금씩 기울고, 코트 자락은 바람을 받아 부드럽게 펄럭인다. 지난번 그림 하나는 인형 견본을 딱딱하게 베껴서 쓰지 못했다.

| 칸 | 순간 | 왼발 (하늘색) | 오른발 (분홍) | 왼팔 (하늘색) | 오른팔 (분홍) |
|---|---|---|---|---|---|
| 1 | 왼발로 막 디딤 | 바닥 | 뒤로 들림, 바닥이 보임 | 뒤, 주먹이 보임 | 앞, 팔꿈치만 |
| 2 | 몸이 가장 낮음 | 바닥, 무릎을 굽힘 | 가장 높이 들림, 바닥이 보임 | 뒤, 주먹이 보임 | 앞, 팔꿈치만 |
| 3 | 몸이 올라옴 | 바닥, 뒤꿈치가 떨어짐 | 앞으로 지나감, 뒤꿈치가 보임 | 옆, 팔꿈치만 | 옆, 팔꿈치만 |
| 4 | 공중, 몸이 가장 높음 | 막 뗌, 바닥이 보임 | 앞에서 내려옴, 뒤꿈치가 보임 | 앞, 팔꿈치만 | 뒤, 주먹이 보임 |
| 5~8 | 1~4의 왼쪽과 오른쪽을 바꾼 것 | | | | |

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. 한 번에 한 장씩 만든다.
2. 참고 이미지는 이 순서로 세 장을 넣는다. **예전 04, 07과 다른 달리기 그림은 넣지 않는다.** 틀린 비율을 다시 베끼게 된다.

   | | 보존관 | 러다이트 |
   |---|---|---|
   | 첫째 (고쳐 그릴 견본) | `assets/characters/v2/guide/run-guardian-back.png` | `assets/characters/v2/guide/run-luddite-back.png` |
   | 둘째 (인물 원화) | `assets/characters/v2/01-guardian-model.png` | `assets/characters/v2/02-luddite-model.png` |
   | 셋째 (문양) | `assets/concept/logos/guardian-logo.png` | `assets/concept/logos/luddite-logo.png` |

3. 프롬프트는 **공통** 뒤에 그 캐릭터의 **옷**을 이어 붙여 쓴다.
4. 만들 때마다 [검사](#검사)를 하고 움직이는 그림을 본다. 어긋난 칸이 있으면 그 칸과 틀린 점만 짚어 다시 고친다. 한 장에 여섯 번까지 해 본다.
5. 보존관이 여섯 번 안에 통과하지 못하면 러다이트로 넘어가지 않고 멈춰서 보고한다.
6. 검사를 통과시키려고 그림을 늘이거나 줄이거나 오려 붙이지 않는다.
7. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 공통

```text
Edit the FIRST attached image: a sprite sheet of 4 columns and 2 rows on flat green, eight steps of one running cycle, the character seen from STRAIGHT BEHIND, running away from the viewer. In every cell the head, the neck, the shoulders and the back are already there, taken from the approved drawing, and cut off at the height of the knees. Thin light blue and pink lines show where the arms and legs go. Finish the eight figures.

KEEP EXACTLY AS IT IS, in the same place and at the same size: the head and the hair, the neck, the collar or hood, the shoulders, the back and the emblem on it. The head is SMALL and stays small. Never enlarge it. The figure is a slim, long-legged student in the late teens: NOT chibi, not stocky, not a child. The face is never visible.

DRAW NEW:
- The arms. First remove both hanging arms completely, with sleeves, cuffs and hands. Then paint two slim running arms along the lines, light blue on the left, pink on the right: shoulder, elbow, fist. An arm with a large dot at its end swings BACK: the elbow is bent and points outward and toward the viewer, the small fist shows beside the hip. An arm that ends at the elbow swings FORWARD: only the upper arm and the elbow show, the forearm and the hand are hidden in front of the body and must not be drawn.
- The legs, below the coat, along the lines, light blue on the left, pink on the right. A filled dot is a foot seen from behind: the heel of the shoe. A ring is a foot lifted behind the runner: the sole of the shoe faces the viewer. The lower legs are slim and long; knees and calves are visible below the coat.
- The lower part of the coat. It flies in the wind of the run: the hem has risen to the height of the knees, where the picture is cut off, and spreads softly to both sides in loose, living folds that change a little from step to step. It lifts most in cells 4 and 8 and sinks in cells 2 and 6. It never hides the knees and never swings to one side only.
Then remove every trace of the light blue and pink lines, dots and rings.

THE STEPS, cells numbered left to right, row by row:
(1) the LEFT foot has just landed, the right foot is lifted behind, sole visible; left arm back, right arm forward.
(2) the weight sinks onto the bent left leg, the body is at its lowest; the right foot is lifted highest, sole visible; left arm back, right arm forward.
(3) the body rises over the left foot, its heel just leaving the ground; the right foot passes forward, lower, heel visible; both elbows at the sides, no hand visible.
(4) in the air, the body at its highest: the left foot has just pushed off, sole visible, the right foot reaches down in front, heel visible; left arm forward, right arm back.
(5) to (8): the same as (1) to (4) with left and right exchanged, for the arms and the legs.
An arm and the leg of the same side are never in front together. Each foot stays on its own line beside the spine and moves only up and down; the legs never cross and never spread. The spine stays on one vertical line.

The lines only show WHERE things go. The body itself is alive: the shoulders and the hips tilt a little with every step, the sleeves crease at the elbows, the trousers fold at the knees, nothing is stiff, nothing looks like a mannequin. A light, quick, natural run.

Style: exactly the style of the second image: 2D anime game character, clean thin dark outlines, crisp cel shading in two or three tones, the same colours. Flat neutral light: no rim light, no glow, no shadow on the ground, no motion lines.
Background: the same flat pure green #00FF00. No green on the character. No text, numbers, lines or frames. Each figure stays inside its own cell.
```

## 옷: 보존관

```text
The coat is long and navy with a wide cream panel straight down the middle of the back, widening toward the hem, a belt high at the waist, cream trim along the hem and two cream bands on each cuff. The panel always lies under the spine. The emblem of the third image, a pointed hexagonal shield with nested brackets, is in cream between the shoulder blades and small on both upper arms. Slate grey straight trousers, dark leather loafers; their soles are plain dark brown.
```

## 옷: 러다이트

```text
The coat is charcoal grey, never near-black, hooded, with a light ash grey panel on each shoulder. Its two split tails fly to the left and to the right, with two cargo pockets and short red strap ends on each. The bright red strap runs from the shoulder on the LEFT side of the picture down to the dark messenger bag at the hip on the RIGHT side; strap and bag never change sides, the bag bounces a little with the steps. The emblem of the third image, a broken double ring like a gun sight crossed by slashes, is in bright red on the upper back and small on both upper arms. Medium grey loose cargo trousers with small red zip pulls, dark sneakers with thick white edges and dark soles.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/check.py assets/characters/v2/04-guardian-run-back-4.png
```

마지막 줄이 `PASS`여야 한다. 칸마다 머리의 크기와 자리, 키, 디딘 발의 자리와 높이, 선이 남았는지를 잰다.

나머지는 `output/work/character-look/`에 생기는 두 그림을 보고 확인한다. `check-…-pose.png`는 선을 겹친 것이고, `check-….gif`는 여덟 칸을 이어서 돌린 것이다.

- [ ] 원화 옆에 놓았을 때 같은 사람으로 보인다. 머리가 작고 다리가 길다.
- [ ] 모든 칸에서 코트 아래로 무릎과 종아리가 보인다.
- [ ] 이어서 볼 때 좌우로 뒤뚱거리지 않는다. 등의 문양이 거의 곧게 오르내린다.
- [ ] 같은 쪽 팔과 다리가 함께 앞으로 나가지 않는다. 주먹이 보이는 팔은 바닥에 닿은 발과 같은 쪽이다(1, 2, 5, 6번).
- [ ] 늘어뜨린 팔의 소매나 손이 남아 있지 않다. 팔이 둘, 다리가 둘이다.
- [ ] 팔다리가 막대처럼 뻣뻣하지 않고, 코트 자락이 칸마다 조금씩 다르게 펄럭인다.
- [ ] 러다이트의 끈은 언제나 그림의 왼쪽 어깨에서 오른쪽 가방으로 내려간다. 보존관의 크림색 띠는 늘 한가운데다.
- [ ] 하늘색과 분홍 선, 그림자, 글자가 없다. 배경은 단색 초록이다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 움직이는 그림의 위치를 알려 준다. 몇 번 만에 나왔는지, 아직 마음에 걸리는 칸이 있으면 번호를 적는다.
