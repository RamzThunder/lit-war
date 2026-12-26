# 기록 오염 창의 그림 세 장, 다시 (Codex용)

`docs/archive/art-orders/ART-ORDER-CONTAM.md`의 1·3·5번을 새로 그린다. 지난번에는 손과 소품을 정해진 자리와 여백 안에 넣으라고 한 탓에 팔 길이와 몸의 비율, 화풍이 무너졌다. **이번에는 자리와 여백 규격이 없다.** 자르고, 줄이고, 화면에 맞추는 일은 우리가 한다.

| 순서 | 저장할 파일 (`assets/characters/v2/`) | 인물 | 나오는 때 | 한눈에 보일 것 |
|---|---|---|---|---|
| 1 | `42-guardian-cut-taint-g.png` | 보존관 | 가짜 기록을 찾는 창 | 기록 쪽으로 돌아서서 **"이거."** 하고 가리킴 |
| 2 | `44-guardian-cut-taintwon-e.png` | 보존관 | 정화 성공 | **체크 표시가 뜬 태블릿**을 두 손으로 들어 보임 |
| 3 | `46-luddite-cut-taintwon-d.png` | 러다이트 | 미끼 성공 | 가짜 기록으로 접은 **종이비행기**를 막 날리려는 참 |

## 무엇이 먼저인가

위에 있는 것이 언제나 이긴다. 아래 것을 지키느라 위의 것을 망가뜨리지 않는다.

1. **원화와 같은 사람, 같은 몸의 비율.** 머리와 몸의 비, 팔 길이, 손의 크기, 어깨너비가 원화 그대로다.
2. **원화와 같은 화풍.** 굵고 부드러운 선, 서서히 변하는 명암, 넓고 조용한 면.
3. **자연스러운 자세.** 사람이 실제로 편하게 할 수 있는 동작이다.
4. 장면의 내용과 표정.
5. 구도. 아무 데나 와도 된다.

자세가 어색하게 나오면 팔을 늘이거나 꺾어 맞추지 말고 **자세를 더 쉬운 것으로 바꾼다.** 종이가 좁으면 인물을 구겨 넣지 말고 **종이의 방향을 바꾼다.** 팔꿈치나 옷자락이 그림 밖으로 나가 잘려도 괜찮다.

## 규칙

- **시도할 때마다 참고 이미지 세 장만 넣고 처음부터 새로 뽑는다.** 나온 그림을 다시 넣어 손이나 팔만 고치지 않는다. 지난번에 손만 따로 칠한 것처럼 보인 까닭이 이것이다. `42-`부터 `47-`까지의 지난 그림도 넣지 않는다.
- **한 장에 세 번까지만 뽑는다.** 처음 나온 그림이 괜찮으면 거기서 끝낸다. 다시 뽑으면 다음 글자(`-h`, `-i` …)로 저장하고 앞의 것을 덮어쓰지 않는다. 세 번 안에 안 되면 가장 나은 것을 알리고 다음 장으로 넘어간다.
- **검사 도구(`cutin.py`, `ending.py`)를 돌리지 않는다.** 여백을 재는 도구라서 이번 그림에는 맞지 않는다.
- 문양만 어긋났다면 다시 뽑지 말고 보고만 한다. 우리가 로고를 얹는다.
- `imagegen` 스킬의 기본 도구(`image_gen`)로 그린다. 기본은 **세로 2:3**(1024×1536)이고, 필요하면 정사각이나 가로로 바꾼다. 늘이거나 줄이거나 덧칠하지 않는다.
- PNG를 저장하는 데까지만 한다. 코드를 고치지 않고, 커밋하지 않는다.

## 참고 이미지

이 순서로 세 장을 넣는다. 모두 `assets/characters/v2/` 아래에 있다.

| | 보존관 (1, 2번) | 러다이트 (3번) |
|---|---|---|
| 첫째: **원화**. 사람, 몸의 비율, 옷, 화풍 | `guide/end-guardian.png` | `guide/end-luddite.png` |
| 둘째: 잘 나온 완성작. **비율과 화풍을 이만큼 지키면 된다** | `34-guardian-end-win-i.png` | `35-luddite-end-win-a.png` |
| 셋째: 문양의 원본 (왼쪽) | `guide/props-guardian.png` | `guide/props-luddite.png` |

## 프롬프트

**공통**, 그 인물의 **인물**, 그 장의 **장면**을 이어 붙여 쓴다. 더 보태지 않는다.

### 공통

```text
Draw ONE character for a game, standing, from the hair down to about the middle of the thighs.

The FIRST image is the approved original drawing. It decides who this is, the proportions of the body, the clothes and how it is painted. The SECOND image is a finished picture of the same character that got all of this right: match its proportions, its hands, its soft line and its finish. Do NOT copy its pose, its expression or what it holds. The THIRD image shows the emblem.

MOST IMPORTANT: the proportions of the body are those of the FIRST image. The head has the same size in relation to the shoulders, the arms have the same length and are just as slim, the hands are as large as they are there. Upper arm and forearm are equally long. No stretched, shortened or swollen arm, no oversized or tiny hand. The body is one connected figure with real shoulders, elbows and wrists.
The pose is natural and comfortable, something a real person does without thinking. If the gesture and correct anatomy get in each other's way, make the gesture simpler.

STYLE: as in the FIRST and the SECOND image. A rather thick, soft, dark outline of varying width; painted, gradual shading; muted colours; large, quiet areas with few folds; the shine on the hair a soft, broken band. The hands and the face have the same skin colour, the same outline and the same shading. Not crisp cel shading, not vector art, not glossy, not 3D.

FRAMING: free. Nothing has to stay in a certain part of the picture, and nothing has to be squeezed in. Leave room around the figure; if there is not enough, draw the whole figure smaller.
"LEFT" and "RIGHT" mean the sides of the PICTURE.

No blush, no hatching on the cheeks, no eyelashes, no fang, no make-up, no tears, no sweat drops. Two hands, five fingers each.
BACKGROUND: flat pure green #00FF00, no green on the character, no shadow, no effects, no text, no frame.
```

### 인물: 보존관 (1, 2번)

```text
WHO: a slim boy in the late teens with a chin-length, smooth, dark blue-violet bob. The sensitive, highly strung kind: exact, guarded, quickly annoyed. A boy's face and a boy's straight, narrow body, as in the FIRST image: the waist is not drawn in, the chest is flat, the shoulders are narrow and straight. Tired grey-violet eyes, thin straight eyebrows, a small thin mouth. Not cute, not pretty, not burly, not a hero.
CLOTHES, exactly as in the FIRST image: the long navy coat with cream trim and belt, the dark grey waistcoat, the white collar and small dark tie, a narrow and a broad cream band on each cuff, the round badge with ONE plain white ID card on the RIGHT side of the chest. The emblem on the LEFT of the THIRD image sits on both upper sleeves in cream.
```

### 인물: 러다이트 (3번)

```text
WHO: a slim student in the late teens who reads as a girl with short hair, cool and a little tomboyish, as in the FIRST image: soft cheeks, a small chin, large reddish brown eyes, a slim neck, slender hands, narrow shoulders. Short, tousled, wavy dark brown hair with two thin looped strands on the crown. Not a child, not an adult man.
CLOTHES, exactly as in the FIRST image: the long, hooded charcoal grey coat with its pale zip and dark high collar, the light grey panels on the shoulders, the hood DOWN with its bright red lining. The bright red strap runs from the shoulder on the RIGHT down across the chest to the hip on the LEFT; it is never mirrored. The emblem on the left of the THIRD image sits on both upper sleeves in bright red. No spanner.
```

### 장면 1: `42-guardian-cut-taint-g.png`

```text
THE MOMENT: a record hangs in the air to the RIGHT of him, outside the picture. One entry in it is false, and he has just found it. "This one."
THE POSE: he has turned three quarters to the RIGHT, toward the record, so that the shoulder on the LEFT side of the picture is the one nearer to us. With that nearer arm he points at the record in front of him, the elbow comfortably bent, the way anyone points at something two steps away. We see the back of the hand: the index finger is out, the thumb lies on top, the other three fingers are closed. The other arm hangs down and holds a dark, flat tablet computer loosely at his side.
THE FACE: he looks where he points. The eyes are narrowed, a short crease stands between the eyebrows, the mouth is a thin closed line. Suspicious and a little offended by the sloppy forgery. Not shouting, not furious.
```

### 장면 2: `44-guardian-cut-taintwon-e.png`

```text
THE MOMENT: the false entry is gone, the record is right again. Case closed.
THE POSE: he stands upright and at ease, turned a little to the RIGHT, and holds a tablet computer in front of his chest with both hands, one at each side edge, its SCREEN turned to us, the way one shows a certificate. The elbows are bent and hang loosely beside the body. From the front only the two thumbs can be seen on the frame; the fingers are behind it.
THE TABLET: a flat, dark slate grey slab with rounded corners and a plain cream piece at each corner, about as high as his face. The screen is dark navy with ONE large, plain, cream-white check mark, nothing else, no glow.
THE FACE: the chin is slightly up, the eyes look to the RIGHT past the tablet, one corner of the closed mouth goes up in a small, dry, satisfied smile. "As it should be." Not a grin, not a sweet smile.
```

### 장면 3: `46-luddite-cut-taintwon-d.png`

```text
THE MOMENT: the forged record is folded into a paper plane, and off it goes. Nobody will notice.
THE POSE: the student has turned three quarters to the RIGHT, the shoulder on the LEFT side of the picture nearer to us. The nearer arm is raised in front of the body, the elbow bent, and holds the paper plane at about the height of the shoulder, about to let it go with a flick of the wrist: thumb on the near side of the fold, the bent index finger on the far side. The nose of the plane points to the RIGHT, away from the face. The other arm hangs down loosely. The body leans back a little, light on the feet.
THE PLANE: ONE simple paper plane, folded from an old, yellowed sheet, about as long as the face is high. A few faint grey lines and a piece of ONE thick, bright red stroke can be seen on the wing, no readable writing.
THE FACE: the eyes follow the nose of the plane to the RIGHT, bright with mischief; a short, open laugh with one plain, even row of upper teeth. Cheeky and free, happy rather than mean. No wink, no tongue.
```

## 눈으로 볼 것

원화(`guide/end-….png`)와 나란히, **머리 크기를 같게 맞춰 놓고** 본다.

- [ ] 같은 사람이고 어깨너비와 팔 굵기가 원화와 같다.
- [ ] 굽힌 팔을 펴서 내린다고 생각하면 손목이 원화처럼 골반께에 온다. 위팔과 아래팔의 길이가 같다.
- [ ] 손의 크기가 원화와 같다. 엄지가 맞는 쪽에 있고 손가락은 다섯 개다. 손의 색과 선이 얼굴과 같다.
- [ ] 화풍이 원화처럼 부드럽다.
- [ ] 러다이트의 빨간 끈이 그림의 오른쪽 어깨에서 왼쪽 골반으로 내려간다.

## 보고

장마다 고른 파일, 몇 번 만에 나왔는지, 마음에 걸리는 점을 한 줄씩 알린다.
