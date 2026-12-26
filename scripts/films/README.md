# 엔딩 3편 · 오프닝 3편 제작 코드

자막은 [엔딩 콘티](../../docs/엔딩-콘티.md)와 [오프닝 콘티](../../docs/영상-3편-콘티와-대사.md)에서 바로 읽습니다. **대사만 고칠 때는 문서를 고치고 아래 명령을 실행하면 됩니다.** 장면의 시간과 연출은 코드에 있어서, 문서의 숫자나 설명만 바꿔서는 달라지지 않습니다.

## 처음 한 번 준비

```sh
brew install ffmpeg
npm install                                      # 갈무리 글꼴
pip3 install -r scripts/films/requirements.txt
```

보존관의 손글씨(보존관 엔딩, 접전 엔딩)에는 **그리운 묘은흘림체**가 필요합니다. 재배포 조건이 분명하지 않아 저장소에는 넣지 않았습니다. 눈누에서 받아 `scripts/films/fonts/GriunMyoeunHeullim.ttf`로 넣거나, `MYOEUN_FONT`에 파일 위치를 지정하세요. 산하엽, 페이퍼로지, 고운바탕, 나눔손글씨 펜은 `fonts/`에 들어 있습니다(SIL OFL).

## 만들기

저장소 루트에서 실행합니다.

```sh
python3 scripts/films/render.py guardian             # luddite, draw, common, opening_guardian, opening_luddite, all
python3 scripts/films/render.py draw --still 47 55   # 그 시각(초)의 화면만 먼저 확인
python3 scripts/films/render.py draw --publish       # 만든 뒤 저장소의 영상까지 바꾸기
```

결과는 `output/work/`에 생기며 git에는 올라가지 않습니다. `--publish`를 붙이면 `output/`의 원본 화질과 교실 TV용(25MB 이하) 파일, 학생 화면용 진영 오프닝(`public/openings/`)을 바꿉니다. `guardian`과 `luddite`는 엔딩이고, 진영별 오프닝은 `opening_guardian`과 `opening_luddite`입니다.

## 고칠 때 알아 둘 점

- 표의 컷 이름(`05a`, `이음6` 등)과 `C001` 같은 식별자는 코드가 찾는 이름이라 바꾸지 않습니다. 자막 줄 수도 그대로 둡니다.
- 엔딩의 `그러나,`는 05·06 컷의 마지막 줄에 따로 둡니다.
- 타이틀 로고는 그림(`assets/openings/common-v4/title-logo.png`)이라 문서를 고쳐도 바뀌지 않습니다.
- 보존관편의 G052는 쉼표에서 둘로 나뉘므로 쉼표를 남겨 둡니다. G043의 `김유정`과 G044의 `1936년`은 G038·G040의 답과 같아야 형광 표시와 빈칸이 맞습니다.
- 광고 자막은 더빙에 맞춰 나뉘어 있어서, C023과 C033을 고치면 `ad.py`의 `CAPS`도 함께 고쳐야 합니다.

## 파일

| 파일 | 내용 |
|---|---|
| `render.py` | 실행하는 파일 |
| `where.py` | 폴더와 글꼴 위치, 콘티 읽기 |
| `guardian.py` `luddite.py` `draw.py` | 엔딩 장면 |
| `closing.py` | 엔딩의 공통 마지막 문구 |
| `px.py` `city.py` | 오프닝의 픽셀 도구, 도시 |
| `ad.py` `human.py` `archives.py` `title.py` | 오프닝 광고, 인간의 기록, 두 서고, 타이틀 |
| `opening_guardian.py` `opening_luddite.py` | 진영별 오프닝 |
| `soundkit.py` | 진영별 오프닝의 악기와 믹싱 |
| `sound_*.py` | 편마다의 효과음과 음악 |

인물과 배경을 나눈 그림은 `assets/endings/layers/`에 있습니다. 이름에 `v2`가 든 것은 새로 그린 그림(`assets/endings/cuts/guardian/v2/`, `luddite/v2/`)에 맞춘 오림판입니다. 나머지는 그대로 쓰는 보존관 05와 러다이트 03, 그리고 이전 판의 것입니다.
