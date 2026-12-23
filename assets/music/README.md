# 음악 목록

| 곡 | 파일 | 길이 | 쓰는 곳 |
|---|---|---|---|
| Future Loop | `themes/human-main-future-loop.mp3` | 2:33 | HUMAN 메인. 공통 오프닝 광고, 보존관 오프닝, 러다이트 오프닝 도입. 교실 TV(보존관 승리 발표) |
| Progressive Steps | `themes/human-sub-progressive-steps.mp3` | 2:08 | HUMAN 서브. 교실 TV(입장 대기) |
| Perimeter Lockdown | `themes/human-battle-perimeter-lockdown.m4a` | 2:49 | 보존관 전투. 교실 TV(게임 시작, 보존관이 앞설 때). 조용한 도입부를 건너뛰고 0:14부터 나온다 |
| Intruder Alert | `themes/human-battle-intruder-alert.m4a` | 2:54 | 보존관 전투. Perimeter Lockdown과 번갈아 나온다. 조용한 도입부를 건너뛰고 0:14부터 나온다 |
| Square Wave Assault | `themes/luddite-main-square-wave-assault.mp3` | 3:23 | 러다이트 메인. 러다이트 오프닝. 교실 TV(러다이트가 앞설 때, 러다이트 승리 발표) |
| Final Stand | `themes/luddite-sub-final-stand.mp3` | 3:10 | 러다이트 서브. 교실 TV(러다이트가 앞설 때) |
| No Loop | `themes/real-human-no-loop.m4a` | 1:00 | 진짜 인간 테마. 공통 오프닝 67초부터. 교실 TV(접전 결과 발표) |
| Final System Message | `endings/guardian-final-system-message.m4a` | 1:00 | 보존관 엔딩 |
| Recovered Data | `endings/luddite-recovered-data.m4a` | 1:20 | 러다이트 엔딩 |
| The Last Archive | `endings/draw-the-last-archive.m4a` | 1:20 | 접전 엔딩 |

교실 TV는 곡마다 잰 박자 위치(`src/tv/music.js`의 `marks`)에 맞춰 곡을 잇고 효과음을 얹습니다. 음악 파일을 바꾸면 이 숫자도 다시 재야 합니다.
