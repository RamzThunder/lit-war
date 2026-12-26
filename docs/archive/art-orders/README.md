# 그림 주문 기록

그림을 맡길 때 쓴 주문서를 모았다. **모두 끝난 주문이라 이 문서들로는 더 그리지 않는다.** 같은 인물이나 물건을 새로 맡길 때 앞선 글을 찾아 쓰려고 남긴다.

## 지금 게임에 쓰는 그림과 그 주문서

| 무엇 | 주문서 | 쓰는 그림 | 앞선 주문 (바뀌어서 쓰지 않음) |
|---|---|---|---|
| 미니게임 물건과 기계 | [ART-ORDER](ART-ORDER.md) | `assets/minigames/01`~`14` | |
| 캐릭터 서기·달리기 | [CHARACTERS](ART-ORDER-CHARACTERS.md) | `assets/characters/v2/01`~`08` 가운데 `assemble.py`에 적힌 것 | |
| 보존관 옆으로 뛰기 | [RUN-SIDE](ART-ORDER-RUN-SIDE.md) | `05-…-run-side-3` | |
| 뒤로 뛰기 | [RUN-BACK-2](ART-ORDER-RUN-BACK-2.md) | `assemble.py`에 적힌 것 | [RUN-BACK](ART-ORDER-RUN-BACK.md) |
| 방해·공격 동작 | [ACT](ART-ORDER-ACT.md) | `assemble.py`에 적힌 것 | |
| 대기 동작 | [IDLE](ART-ORDER-IDLE.md), [IDLE-2](ART-ORDER-IDLE-2.md) | `15`, `16`과 잇는 그림 `17`~`22` | |
| 얼굴 컷: 침입, 당함, 함정, 회피 | [CUTIN-2](ART-ORDER-CUTIN-2.md), [3](ART-ORDER-CUTIN-3.md), [4](ART-ORDER-CUTIN-4.md), [5](ART-ORDER-CUTIN-5.md) | `cutin.py`의 `PICTURES` | [CUTIN](ART-ORDER-CUTIN.md) |
| 얼굴 컷: 통로 봉쇄, 장비 파괴 | [CUTIN-8](ART-ORDER-CUTIN-8.md), 스패너는 [SPANNER-TITLE](ART-ORDER-SPANNER-TITLE.md) | `30-…-8a`, `29-…-9a` | [CUTIN-6](ART-ORDER-CUTIN-6.md), [7](ART-ORDER-CUTIN-7.md) |
| 기록 오염 창의 인물 | [CONTAM](ART-ORDER-CONTAM.md), [CONTAM-2](ART-ORDER-CONTAM-2.md) | `42-…-n`, `43-…-a`, `44-…-g`, `45-…-a`, `46-…-d`, `47-…-a-logo`, `28-…-win-2` | CONTAM의 1·3·5번 |
| 게임이 끝난 뒤의 인물 | [RESULT-2](ART-ORDER-RESULT-2.md), [RESULT-3](ART-ORDER-RESULT-3.md), 러다이트 승리·대기는 [RESULT](ART-ORDER-RESULT.md) | `ending.py`에 적힌 것 | RESULT의 1·3·4·5·7번 |
| 바리케이드와 함정 | [SABOTAGE](ART-ORDER-SABOTAGE.md) | `assets/map/barricade.png`, `trap.png` | |
| 수리 화면 | [REPAIR](ART-ORDER-REPAIR.md) | `assets/map/repair/` | |
| 길 안내 마크 | [MARK](ART-ORDER-MARK.md) | `assets/map/mark-sheet-a.png` | |
| 하단 권한 칸 | [SLOTS](ART-ORDER-SLOTS.md) | `assets/map/action-sheet-a.png` | |
| 점수 비공개 자물쇠 | [LOCK](ART-ORDER-LOCK.md) | `assets/map/lock-a.png` | 모양만 따서 단색 아이콘으로 썼다 |
| 미션의 기계 | [MACHINES](ART-ORDER-MACHINES.md) | `assets/minigames/15`~`24` | |
| 데이터 업로드의 기억 장치와 투입구 | [CARTRIDGE](ART-ORDER-CARTRIDGE.md) | `assets/minigames/25`, `26` | ART-ORDER의 13번 |
| 접전 엔딩 영상 | [DRAW-ENDING](ART-ORDER-DRAW-ENDING.md), [DRAW-ENDING-2](ART-ORDER-DRAW-ENDING-2.md) | `assets/endings/cuts/draw/v5/`, 문양을 바로잡은 것은 이름 끝이 `-logo` | `draw/01`~`06`의 픽셀아트와 옛 옷 |
| 보존관·러다이트 엔딩 영상 | [TEAM-ENDINGS](ART-ORDER-TEAM-ENDINGS.md) | `assets/endings/cuts/guardian/v2/`, `assets/endings/cuts/luddite/v2/` | `guardian/01`~`04`, `luddite/01`·`02`·`04`·`05`의 픽셀아트와 옛 옷 |
| 타이틀 | [TITLE-CYBER](ART-ORDER-TITLE-CYBER.md), [TITLE-CUTS](ART-ORDER-TITLE-CUTS.md), [TITLE-CLEAN](ART-ORDER-TITLE-CLEAN.md) | `assets/title/title-2c`, `cut1`~`4`, `clean` | SPANNER-TITLE의 2번부터 |

`….py`는 모두 `scripts/characters/`에 있다.

## 새 주문서를 쓸 때

선생님이 정한 것이다.

- 화풍의 기준은 **원화**다. 선이 굵고 부드러운 그림이고, 딱 떨어지는 셀 명암을 시키지 않는다.
- 한 장에 **세 번까지만** 그린다. 이 말은 맨 위에 눈에 띄게 적는다.
- 손의 자리나 여백 같은 **화면 규격을 넣지 않는다.** 비율이 무너진다. 자르고 맞추는 일은 받은 뒤에 한다.
- 문양만 틀린 그림은 다시 그리지 않고 로고를 얹는다.
- 보존관은 **약간 예민한 소년**이다. 허리를 조이거나 비틀지 않고, 덩치를 키우지 않는다. 러다이트는 얼굴만 여성 쪽이고 몸짓은 거칠다.
- 보존관이 근무 중에 드는 것은 책이 아니라 HUMAN이 지급한 **태블릿**이다.

새 주문서는 `docs/`에 만들고, 그림이 게임에 들어가면 이 폴더로 옮겨 위의 표에 적는다.
