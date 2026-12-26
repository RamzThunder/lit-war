# 보존관 옆으로 뛰기: 팔만 다시 그리기 (Codex용)

**끝난 주문.** `05-guardian-run-side-3.png`가 검사를 통과해 게임에 들어갔다. 아래는 그때의 주문 기록이다.

처음 그림 `05-guardian-run-side.png`에서 **다섯 칸(3, 4, 6, 7, 8번)의 팔만** 다시 그린다. 얼굴, 몸, 코트, 다리, 키는 처음 그림이 맞다. 한 픽셀도 새로 해석하지 않는다.

## 지난번에 무엇이 틀렸나

- **처음 그림(05):** 팔이 흔들리지 않는다. 가까운 쪽 손이 1~3번에는 허리에 있다가 4번에서 한 칸 만에 어깨까지 튀어 오르고, 8번까지 거의 그대로다.
- **두 번째 그림(05-2):** 팔은 맞았지만 뼈대대로 몸 전체를 새로 그려서, 키가 너무 커지고 몸과 코트가 딱딱해졌다. 뼈대가 잘못된 것이라 이 그림은 쓰지 않는다.

그래서 이번에는 처음 그림의 부드러운 몸을 그대로 두고 팔만 바꾼다.

## 견본

`assets/characters/v2/guide/run-guardian-side-arms.png`를 `view_image`로 먼저 연다. 처음 그림(1536×1024, 4×2 칸) 위에, 바꿀 다섯 칸에만 새 팔의 자리를 선으로 그렸다. 먼 쪽 다리는 구별되도록 이미 어둡게 칠해 두었다.

- **분홍은 가까운 쪽 팔(인물의 오른팔), 하늘색은 먼 쪽 팔(왼팔)**이다. 작은 점은 어깨와 팔꿈치, 큰 점은 주먹이다.
- **1, 2, 5번은 이미 맞다. 그대로 둔다.** 새로 그리는 팔의 굵기, 소매, 주먹도 이 세 칸을 본보기로 삼는다.
- 선은 자리를 알려 줄 뿐이다. 팔은 1번과 5번의 팔처럼 소매가 부드럽게 접히고 어깨에서 자연스럽게 이어져야 한다.

| 칸 | 가까운 쪽 팔 (분홍) | 먼 쪽 팔 (하늘색) |
|---|---|---|
| 1 | 그대로: 팔꿈치가 등 뒤, 주먹은 엉덩이 옆 | 그대로: 주먹이 가슴 앞 |
| 2 | 그대로 | 그대로 |
| **3** | 위팔을 아래로 내리고 주먹은 허리띠 앞 | 거의 같은 자세, 몸과 가까운 팔에 가려 주먹과 소매 끝만 보임 |
| **4** | 주먹이 가슴 아래까지 올라옴 | 팔꿈치가 등 뒤, 주먹은 몸에 거의 가림 |
| 5 | 그대로: 주먹이 어깨 앞, 가장 높음 | 그대로: 팔꿈치가 등 뒤 |
| **6** | 주먹이 가슴 아래로 조금 내려옴 | 팔꿈치가 등 뒤, 주먹은 몸에 거의 가림 |
| **7** | 위팔을 아래로 내리고 주먹은 허리띠 앞 | 거의 같은 자세, 몸과 가까운 팔에 가려 주먹과 소매 끝만 보임 |
| **8** | 팔꿈치가 등 뒤, 주먹은 엉덩이 옆 (2번과 비슷함) | 주먹이 가슴 아래, 몸 앞쪽으로 나옴 |

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 견본을 **고쳐 그린다.** 처음부터 새로 만들지 않는다.
2. 참고 이미지는 이 순서로 세 장을 넣는다. **`05-guardian-run-side-2.png`는 넣지 않는다.**
   1. 고쳐 그릴 견본: `assets/characters/v2/guide/run-guardian-side-arms.png`
   2. 인물 원화: `assets/characters/v2/01-guardian-model.png`
   3. 문양: `assets/concept/logos/guardian-logo.png`
3. 프롬프트는 [아래](#프롬프트)를 그대로 쓴다.
4. `assets/characters/v2/05-guardian-run-side-3.png`로 저장한다. 기존 파일은 덮어쓰지 않는다.
5. 만들 때마다 [검사](#검사)를 한다. 어긋난 칸이 있으면 그 칸과 틀린 점만 짚어 다시 고친다. 여섯 번까지 해 보고, 그래도 남으면 가장 나은 것을 저장하고 어긋난 칸을 보고한다.
6. 검사를 통과시키려고 그림을 늘이거나 줄이거나 오려 붙이지 않는다.
7. PNG를 저장하는 데까지만 한다. 코드와 검사 도구를 고치지 않고, 커밋하지 않는다.

## 프롬프트

```text
Edit the FIRST attached image: a sprite sheet of eight running steps, 4 columns and 2 rows, on flat green. This is a small retouch, not a new drawing. ONLY THE ARMS of five figures change: in the top row the third and the fourth figure, in the bottom row the second, the third and the fourth figure. These five have thin pink and light blue lines drawn over them.

KEEP EVERYTHING ELSE EXACTLY AS IT IS, in the same place, at the same size, with the same outlines and colours: every head, face and hairstyle, the torso and its lean, the belt, the flying coat, both legs with one leg darker than the other, the shoes. Do not make anyone taller, straighter or slimmer. The figures WITHOUT coloured lines (top row first and second, bottom row first) are already right: do not change them at all.

IN THE FIVE MARKED FIGURES: remove both painted arms completely, including the sleeves, cuffs and hands that lie beside the coloured lines, and paint two new arms that follow the lines. Pink is the arm on the NEAR side, in front of the body. Light blue is the arm on the FAR side, behind the body and partly hidden by it. The small dots are the shoulder and the elbow, the large dot is the fist. Where an old arm covered the coat, the chest, the badge or the green background, paint what is behind it. Then remove every trace of the pink and light blue lines and dots.
- Top row, third figure: near upper arm hanging down beside the body, forearm forward, fist in front of the belt. The far arm does the same behind it: only its cuff and fist show in front of the body.
- Top row, fourth figure: near fist in front of the lower chest, elbow at the waist. Far elbow behind the back, far fist hidden behind the body.
- Bottom row, second figure: near fist in front of the lower chest, elbow at the waist, lower than in the figure to its left. Far elbow behind the back, far fist hidden behind the body.
- Bottom row, third figure: near upper arm hanging down beside the body, forearm forward, fist in front of the belt. The far arm does the same behind it: only its cuff and fist show.
- Bottom row, fourth figure: near elbow bent behind the back, near fist beside the hip, like the second figure of the top row. The far fist comes out in front of the lower chest, behind the body's edge.

The new arms look like the arms of the unmarked figures: the same length and slimness, the same navy sleeves with soft folds at the elbow, two cream bands on each cuff, a small loosely closed fist, the small cream emblem of the third image on the upper part of the near sleeve. The lines only show where the arms go: the arms themselves are supple and rounded, the shoulder turns naturally with the arm, nothing is stiff.
Where the chest is uncovered, the round cream badge and the white ID card hang on it, as in the first figure.

Style: exactly the style of the first image: 2D anime game character, clean thin dark outlines, crisp cel shading, the same colours. No rim light, no glow, no shadow on the ground, no motion lines.
Background: the same flat pure green #00FF00. No text, numbers, lines or frames.
```

## 검사

프로젝트 폴더에서 돌린다. Pillow가 필요하다.

```sh
python3 scripts/characters/check.py assets/characters/v2/05-guardian-run-side-3.png
```

마지막 줄이 `PASS`여야 한다. 1, 2, 5번은 전체가, 나머지 칸은 머리와 코트와 다리가 처음 그림과 같은지, 선이 남지 않았는지 잰다. 팔은 재지 못하므로 `output/work/character-look/`에 생기는 두 그림으로 확인한다.

- `check-05-guardian-run-side-3-pose.png`: 새 그림 위에 팔의 선을 겹친 것
- `check-05-guardian-run-side-3.gif`: 여덟 칸을 이어서 돌린 것

- [ ] 다섯 칸의 팔꿈치와 주먹이 선 근처에 있다.
- [ ] 모든 칸에 팔이 둘뿐이다. 지운 팔의 소매나 손이 남아 있지 않다.
- [ ] 새 팔의 길이와 굵기가 1번, 5번과 같고, 막대처럼 뻣뻣하지 않다.
- [ ] 키, 몸의 기울기, 코트 자락, 다리가 견본과 같다. 먼 쪽 다리는 여전히 어둡다.
- [ ] 소매의 크림색 두 줄, 팔의 문양, 가슴의 하얀 신분증이 맞는 자리에 있다.
- [ ] 분홍과 하늘색 선, 그림자, 글자가 없다. 배경은 단색 초록이다.

## 보고

그린 그림, 검사 도구의 마지막 결과 전체, 선을 겹친 그림을 보여 준다. 몇 번 만에 나왔는지, 아직 어긋난 칸이 있으면 번호를 알려 준다.
