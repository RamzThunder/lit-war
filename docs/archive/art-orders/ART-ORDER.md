# 미니게임 그림 주문서 (Codex용)

> **완료(2026-12-24):** 14번 생성, 파일 22개를 모두 받아 게임에 연결했다. 한 장만 다시 그릴 때는 그 번호의 프롬프트와 규격을 그대로 쓰고 같은 파일 이름으로 바꾸면 된다.

미니게임 창에 쓸 그림을 **14번 생성해 파일 22개**로 만든다. 이번 작업은 그림까지만 한다. 게임에 연결하는 일은 나중에 따로 한다.

## 작업 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)를 쓴다. API 키가 필요한 CLI 방식으로 바꾸지 않는다.
2. **주문 번호 하나에 생성 한 번이다.** 여러 주문을 한 장에 합치지 않는다. 지금 기계 그림이 흐린 까닭이 9대를 한 장에 그려 잘라 썼기 때문이다. 한 장에 여러 개를 그리는 것은 01·02·03뿐이다.
3. 시작하기 전에 아래 그림을 `view_image`로 열어 화풍 참고로 삼는다.
   - `src/prototype/assets/instruments/tools.jpg`
   - `src/prototype/assets/instruments/sorter.jpg`
   - `src/prototype/assets/instruments/book-navy.webp`
4. 모든 프롬프트 앞에 **공통 스타일**을 그대로 붙인다. 배경이 투명한 주문에는 **투명 배경** 문장도 붙인다.
5. 01부터 14까지 멈추지 않고 진행한다. 결과가 조건에 어긋나면 어긋난 점 하나만 짚어 다시 만든다. 두 번 고쳐도 안 되면 가장 나은 것을 남기고 다음으로 넘어간 뒤, 마지막 보고에 적는다.
6. 기존 그림을 덮어쓰지 않는다. 코드와 CSS도 고치지 않는다. 커밋하지 않는다.

### 공통 스타일

```text
Painterly, semi-realistic game prop art for a near-future archive that preserves old Korean literature. Materials: aged brass, blackened steel, worn leather, yellowed paper, with tarnish, fine scratches and soft wear. Rich surface texture, restrained palette, serious and quiet mood. Warm lamp light from the upper left, faint cool teal rim light. Match the finish of the attached reference images.
No text, letters, numbers, logos or watermark anywhere. No people, faces or portraits. Not cartoonish, not glossy, no flat vector look, no thick outlines.
```

### 투명 배경

```text
Genuinely transparent background with a real alpha channel. No floor, no backdrop, no cast shadow, no glow outside the object. Crisp, clean cutout edges.
```

## 주문 목록

글자는 게임이 그림 위에 얹는다. 그래서 그림에는 글자가 없어야 하고, **글자 자리**는 무늬가 적고 고르게 비어 있어야 한다.

| 번호 | 그림 | 쓰이는 미션 | 배경 | 생성 비율 | 완성 파일 | 완성 크기(px) |
|---|---|---|---|---|---|---|
| 01 | 물고기 4마리 | 키워드 낚시 | 투명 | 3:2, 2×2칸 | `fish-1`~`fish-4` | 가로 640 |
| 02 | 세워 둔 책 3권 | 연도순 책 꽂기 | 투명 | 3:2, 가로 3칸 | `book-red` `book-navy` `book-green` | 400×860 |
| 03 | 찢어진 종이 4장 | 퍼즐 조각 | 투명 | 3:2, 2×2칸 | `scrap-1`~`scrap-4` | 가로 640 |
| 04 | 편지 봉투 | 우편 배달 | 투명 | 3:1 | `envelope` | 가로 1300 |
| 05 | 집게 달린 기록지 | 시대 분류 필터, 진위 판별 | 투명 | 3:2 | `archive-sheet` | 가로 1200 |
| 06 | 원고지 카드 | 줄거리 순서, 수리 | 투명 | 3:2 | `manuscript-card` | 가로 640 |
| 07 | 필름 한 칸 | 줄거리 순서, 수리 | 불투명 | 5:4 | `film-frame` | 가로 640 |
| 08 | 빈 책장 한 칸 | 연도순 책 꽂기 | 불투명 | 3:2 | `shelf-bay` | 1200×800 |
| 09 | 황동 연결 단자 | 배선 복원 | 투명 | 1:1 | `jack` | 192×192 |
| 10 | 기억 장치 | 키워드 기억 | 불투명 | 3:2 | `memory-hd` | 1536×1024 |
| 11 | 신원 판독기 | 작가 신원 확인 | 불투명 | 3:2 | `identity-hd` | 1536×1024 |
| 12 | 감정 작업대 | 진위 판별 | 불투명 | 3:2 | `inspection-hd` | 1536×1024 |
| 13 | 데이터 판독기 | 데이터 업로드 | 불투명 | 3:2 | `reader-hd` | 1536×1024 |
| 14 | 천공 카드 분류기 | 시대 분류 필터 | 불투명 | 3:2 | `sort-chutes-hd` | 1536×1024 |

---

## 소품 (01~09)

### 01 물고기 4마리

네 마리는 크기와 밝기가 비슷해야 한다. 한 마리만 튀면 정답처럼 보인다.

```text
Four different freshwater fish as separate game sprites, arranged in a 2 x 2 grid with wide empty gaps so no fin crosses into another cell.
Each fish: strict side view, whole body visible, swimming to the RIGHT with the head on the right and the tail on the left, body nearly straight, about three times as long as it is tall.
Species: top left a river trout, top right a chub, bottom left a barbel, bottom right a pike. Natural anatomy, calm closed mouth, small dark eye.
Colors: muted verdigris, pewter, dark bronze and slate blue, one per fish. All four have the same size, brightness and contrast.
The flank from gill to tail base is smooth, dark and low in contrast, because ivory lettering will be placed over it later.
No bubbles, water, plants, hooks or fishing line.
```

- 글자 자리: 몸통 가운데, 전체 길이의 65%

### 02 세워 둔 책 3권

세 권은 윤곽이 똑같고 가죽 색과 금박 무늬만 다르다.

```text
Three thick antique leather-bound books standing upright, seen exactly from the front so only the wide spine is visible. Arranged in one row with wide empty gaps.
All three have the identical silhouette and size: tall rectangle about 1 wide by 2.15 high, straight vertical sides, flat bottom, gently rounded spine shading from left to right.
Left book deep crimson leather, middle book midnight navy leather, right book dark forest green leather. Similar brightness.
A gold-tooled ornamental band at the top 12 percent and at the bottom 12 percent of each spine, a different botanical pattern on each book.
Everything between the two bands is plain worn leather with no raised ribs, no label plate and no decoration, because a title will be placed there later.
```

- 글자 자리: 위아래 금박 띠 사이 전체

### 03 찢어진 종이 4장

```text
Four separate scraps torn from one old book page, arranged in a 2 x 2 grid with wide empty gaps.
Each scrap: seen flat from directly above, about 2.1 times as wide as it is high, torn on all four sides with irregular fibrous edges showing the lighter paper core. Every scrap has a different outline, but all have the same size.
Aged cream paper with faint creases and light foxing near the edges. The center of each scrap is clean, even and pale, because large dark lettering will be placed there later.
```

- 글자 자리: 가운데, 가로 75% × 세로 65%

### 04 편지 봉투

```text
The front of one long old envelope, seen flat from directly above, about three times as wide as it is high, perfectly horizontal and not tilted.
Thick aged cream paper, slightly worn corners, a thin faded brick-red border line near the edge.
In the upper right corner one small postage stamp showing only a plain engraved botanical ornament, touched by a faint circular postmark made of plain rings.
Stamp and postmark stay inside the right 16 percent of the envelope. The rest is empty, even paper for an address to be placed later.
```

- 글자 자리: 왼쪽부터 80%

### 05 집게 달린 기록지

지금 쓰는 `src/prototype/assets/instruments/archive-sheet.webp`를 `view_image`로 열어 구도를 참고한다.

```text
One stack of a few aged archive sheets held by a single brass clip at the middle of the left edge, seen flat from directly above, landscape, about 1.5 times as wide as it is high, not tilted.
Softly worn deckled edges and slightly rounded corners, with the lower sheets peeking out a little. Warm cream paper with gentle creases.
The clip stays inside the left 12 percent. The rest of the top sheet is clean, even and pale, because dark lettering will be placed there later.
```

- 글자 자리: 왼쪽 15%를 뺀 나머지

### 06 원고지 카드

작게 보이는 카드라서 칸 선이 글자를 방해하면 안 된다.

```text
One small card cut from old Korean manuscript paper, seen flat from directly above, landscape, about 1.55 times as wide as it is high, straight edges with slight wear, not tilted.
Aged cream paper printed with a very faint, thin, faded red-brown grid of empty square writing cells. The grid is barely visible, close to the paper color, and fades out completely toward the center.
The center is clean and pale, because small dark lettering will be placed there later. No clip, no stain in the middle.
```

- 글자 자리: 가운데, 가로 85% × 세로 75%

### 07 필름 한 칸

같은 그림을 옆으로 3~4번 이어 붙여 필름 띠로 쓴다. 왼쪽 끝과 오른쪽 끝이 이어져야 한다.

```text
Exactly one frame of old black 35mm motion picture film, seen flat from directly above, filling the whole canvas edge to edge.
A row of small rounded sprocket holes runs along the top edge and another along the bottom edge, six holes in each row, evenly spaced, with half a gap at the far left and far right so that copies placed side by side continue the pattern. The holes show dull warm ivory light.
Between the two rows is one large empty rectangular picture window, near black with a very subtle smoky sheen, covering about 92 percent of the width and 74 percent of the height.
The left and right edges are plain matte black and identical, so the image repeats seamlessly to the side. Fine scratches and dust only. The window is empty.
```

- 글자 자리: 가운데 창 전체

### 08 빈 책장 한 칸

이 안에 책 3권이 나란히 들어간다.

```text
One empty bookcase compartment, seen exactly from the front with no perspective tilt, filling the whole canvas edge to edge.
Dark walnut frame with thin aged brass trim: the side boards each take about 4 percent of the width, the top board about 5 percent and the bottom shelf board about 7 percent of the height.
The inside is a single open space, completely empty, with a very dark, plain back panel and soft shadow at the top. No books, dividers, labels, lamps or ornaments inside.
```

- 비워 둘 자리: 안쪽 전체

### 09 황동 연결 단자

화면에서 35px 정도로 작게 보인다. 모양이 단순하고 또렷해야 한다.

```text
One round brass cable jack socket, seen exactly from the front, perfectly circular and centered, filling about 90 percent of the canvas.
A thick aged brass ring around a deep black hole with a thin inner contact ring. Bold, simple shape with strong light and dark contrast that stays readable at very small size. No cable, screws or panel.
```

---

## 기계 (10~14)

- 10·12·13·14는 **지금 그림을 크고 선명하게 다시 그리는 일**이다. 해당 파일을 `view_image`로 열어 편집 대상으로 쓰고, 구도와 위치를 바꾸지 않는다. 게임 화면이 그 위치에 맞춰져 있다.
- 11은 구도가 바뀐다.
- 기계는 왼쪽에 둔다. 오른쪽은 게임이 어둡게 덮고 버튼을 올리는 자리라 비워 둔다.

10·12·13·14에는 아래 문장을 공통 스타일 다음에 붙인다.

```text
Image 1 is the edit target. Repaint the same picture at full resolution with sharp, believable detail. Keep the composition, camera angle, object positions, proportions, colors and lighting unchanged. Do not add or remove objects. The right part stays an empty dark steel desk with only dim server racks far behind it.
```

### 10 기억 장치 · 편집 대상 `src/prototype/assets/instruments/memory.jpg`

```text
The machine is a magnetic drum memory: a large horizontal drum wrapped in a woven copper-wire grid inside a riveted brass and steel frame, with three glowing amber vacuum tubes on its right side and three small teal lamps on the base. Make the copper weave, rivets, glass tubes and glowing filaments crisp.
```

### 11 신원 판독기 · 화풍 참고 `src/prototype/assets/instruments/identity.jpg`

지금 그림에는 카드가 이미 들어 있어서, 학생이 카드를 넣어야 하는 화면과 맞지 않는다. 빈 판독기로 새로 그린다. 게임이 좌우를 뒤집어 쓰므로 뒤집혀도 어색하지 않아야 한다.

```text
Image 1 is a style and material reference only; do not copy its layout.
A sturdy desktop identity card reader of blackened steel and aged brass, standing on a dark steel archive desk, seen straight from the front. The machine fills the left 52 percent of the canvas and the full height.
Its main feature is one large EMPTY rectangular card bay facing the viewer: a shallow recess 1.5 times as wide as it is high, about 40 percent of the canvas width, centered at 26 percent from the left and 42 percent from the top, with straight horizontal and vertical edges, a thin brass rim and a soft teal scanning light along its upper edge. The bay is clearly waiting for a card. There is no card, photo or paper anywhere.
Below the bay a plain control strip with one amber lamp and three small teal lamps.
The right 48 percent is an empty dark steel desk with only dim server racks far behind it.
```

### 12 감정 작업대 · 편집 대상 `src/prototype/assets/instruments/inspection.jpg`

```text
The scene is a document examination bench: a steel and brass stereo microscope with a glowing glass stage on the left, a brass magnifying glass on a jointed arm, a hanging lamp above, a small glass bottle and two brushes in a brass tray. Make the lenses, engraved metal, glass and brush hairs crisp.
```

### 13 데이터 판독기 · 편집 대상 `src/prototype/assets/instruments/reader.jpg`

게임이 열린 바닥 한가운데에 칩을 올려놓는다. 바닥은 비어 있어야 한다.

```text
The machine is an open briefcase-like data reader: the heavy lid stands open with an amber indicator and two teal lamps, a glowing amber scanning bar crosses the hinge, and an empty metal bed with small brass contact pins lies in front. Keep the bed completely empty. Make the hinges, pins, scratches and warm light on the metal crisp.
```

### 14 천공 카드 분류기 · 편집 대상 `src/prototype/assets/instruments/sort-chutes.jpg`

왼쪽 초록 칸과 오른쪽 분홍 칸이 버튼 색과 짝을 이룬다. 색과 좌우를 바꾸지 않는다.

```text
The machine is a punched card sorter: one cream punched card feeds in at the top, brass guide arms lead down to two open metal trays, the LEFT tray full of muted green cards and the RIGHT tray full of muted pink cards. Holes in the cards are plain dots in rows, never letters. Make the card edges, punched holes, brass arms and springs crisp.
```

---

## 마무리

### 파일 만들기

1. 생성한 원본 PNG 14장을 `assets/minigames/`에 `01-fish.png`처럼 번호와 이름을 붙여 복사한다.
2. 01·02·03은 빈틈을 기준으로 하나씩 잘라 낸다. 순서는 왼쪽 위부터 오른쪽, 그다음 아래 줄이다.
3. 투명 그림은 바깥의 빈 여백을 잘라 내고, 사방에 2%만 남긴다.
4. 표의 완성 크기로 줄인다. **가로와 세로를 같은 비율로만 줄이고, 눌러 맞추지 않는다.** 크기가 두 값인 투명 그림은 남는 곳을 투명으로 채운다. 불투명 그림은 비율이 조금 다르면 가장자리를 잘라 맞춘다.
5. WebP로 `src/prototype/assets/instruments/`에 저장한다. 기계(10~14)와 책장(08)은 한 장에 300KB 이하, 나머지는 100KB 이하로 한다.

### 확인

- [ ] 파일 22개가 표의 이름대로 있다.
- [ ] 투명 그림의 네 모서리는 알파 값이 0이다. 알파가 없으면 배경을 단색 `#ff00ff`로 다시 생성하고, imagegen 스킬의 `scripts/remove_chroma_key.py`로 배경을 뺀다.
- [ ] 글자, 숫자, 얼굴, 로고가 없다. 우표, 카드 구멍, 뒤쪽 서버도 확대해서 본다.
- [ ] 글자 자리가 비어 있고 고르다.
- [ ] 물고기 4마리, 책 3권, 종이 4장은 저마다 크기와 밝기가 서로 비슷하다.
- [ ] `film-frame`을 옆으로 4장 이어 붙였을 때 이음매가 보이지 않는다.
- [ ] 10·12·13·14는 원래 그림과 겹쳐 보았을 때 기계 위치가 같다.

### 보고

완성 그림 22개를 `#0f1418` 바탕에 모은 확인용 그림을 `output/work/minigame-art/check.png`로 저장하고 보여 준다. 다시 만든 주문과 아직 마음에 걸리는 주문을 번호로 알려 준다.
