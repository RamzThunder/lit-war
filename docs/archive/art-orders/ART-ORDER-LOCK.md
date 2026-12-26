# 점수 비공개 자물쇠 (Codex용)

**세 번까지만 뽑는다.** 처음 나온 그림이 통과하면 거기서 끝낸다.

경기 마지막 30초에는 두 진영의 점수를 숨긴다. 그때 점수가 있던 자리에 나오는 자물쇠다. 지금은 코드로 그은 납작한 노란 자물쇠라 이모지처럼 보인다. **자물쇠 하나만 그린다.**

| 저장할 파일 (`assets/map/`) | 내용 |
|---|---|
| `lock-a.png` | 굳게 잠긴 강철 자물쇠 하나, 초록 배경 |

같은 그림을 두 곳에 쓴다.

| 어디 | 보이는 크기 | 바탕 |
|---|---|---|
| 교실 TV의 시대 칸 여덟 개 | 높이 약 150픽셀 | 어두운 남색 |
| 학생 화면 맨 위, 점수가 있던 자리 | 높이 약 30픽셀 | 파랑, 빨강 |

## 규칙

1. `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 코드로 그리지 않는다. **1024×1024**로 만든다.
2. 세 번 안에 통과하지 못하면 가장 나은 것을 저장하고 무엇이 어긋났는지 보고한다.
3. 나온 그림을 다시 넣어 편집하지 않는다. 틀린 점은 프롬프트 끝에 한 문장만 덧붙여 처음부터 다시 뽑는다.
4. PNG를 저장하는 데까지만 한다. 기존 파일을 덮어쓰지 않고, 코드를 고치지 않고, 커밋하지 않는다.

## 참고 이미지

| | 파일 | 따를 것 | 따르지 않을 것 |
|---|---|---|---|
| 첫째 | `assets/map/action-sheet-a.png` | **그리는 솜씨.** 이미 게임에 들어간 권한 칸이다. 도드라진 옅은 강철, 짙은 쇠 테두리, 부드러운 명암 | 네모난 판, 파랑·빨강 바탕, 그 안의 그림들 |

## 프롬프트

```text
ONE closed padlock for a 2D game. It appears in place of the score during the last thirty seconds of a match, when the score is kept secret: it has to look heavy, official and final, like the seal on an archive vault.
The reference image shows signs that are already in this game. The padlock comes from the same workshop: take from it HOW IT IS PAINTED, the pale polished steel in high relief, the dark gunmetal, the soft hand-painted shading, the one clean near-black contour. Do not take its square plates, its blue and red enamel or its pictures.

THE PADLOCK, seen straight from the front, upright, symmetrical, closed:
- BODY: a broad, massive block of dark gunmetal with cut corners, a little wider than it is high. A thick bevelled frame of pale steel runs around its edge, with a thin worn highlight on top.
- SHACKLE: one short, very thick arch of pale polished steel, sunk firmly into the body on both sides. The opening under the arch is small.
- MIDDLE: a round, raised steel boss with one bold, simple keyhole. A narrow ring of dull amber light lies around it, the only colour of the whole picture: calm, like a small signal lamp of a machine.
It has to be recognised at the size of a fingernail: few, big, thick parts and strong contrast between the pale steel and the dark body. No rivets, no chains, no engraving, no ornaments.

STYLE: a finished, hand-painted game picture, soft shading, quiet surfaces. NOT flat vector art, NOT an emoji, NOT a phone app icon, NOT yellow brass, NOT glossy plastic, not a 3D render, not pixel art. No light rays, no sparks, no glow around the padlock.
BACKGROUND: flat pure green #00FF00, perfectly even, also inside the opening of the shackle; no shadow on it, no green on the padlock.
No text, no letters, no numbers, no logo, no watermark.
```

## 눈으로 볼 것

- [ ] 높이 30픽셀로 줄여도 자물쇠로 바로 읽힌다.
- [ ] 권한 칸(`assets/map/action-sheet-a.png`)과 나란히 놓으면 같은 사람이 그린 것처럼 보인다.
- [ ] 노란 놋쇠 자물쇠가 아니다. 색은 가운데의 가는 호박색 고리 하나뿐이다.
- [ ] 고리 안쪽까지 단색 초록이다. 글자와 로고가 없다.

## 보고

몇 번 만에 나왔는지와 마음에 걸리는 점을 알려 준다.
