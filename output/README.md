# 현재 영상 결과물

- [공통 v4](openings/common-v4/common-v4-sound.mp4): 143.7초, 소리 있음. 이전 판은 [공통 v3](openings/common-propaganda-v3/common-propaganda-v3-no-voice.mp4)(127초, 무음).
- [보존관 v2](openings/guardian-v2/guardian-v2-sound.mp4): 85.1초, 소리 있음. 이전 판은 [보존관 v1](openings/guardian-v1/guardian-v1-sound.mp4)(83초).
- [러다이트 v14](openings/luddite-v14/luddite-v14-sound.mp4): 98.3초, 소리 있음. 이전 판은 [러다이트 픽셀 v12](openings/luddite-pixel-v12/luddite-pixel-v12-sound.mp4)(79초).
- 학생 화면이 재생하는 진영편은 720p로 줄인 `public/openings/`의 파일이다.
- 엔딩: [보존관](endings/guardian.mp4), [러다이트](endings/luddite.mp4), [접전](endings/draw.mp4). 교실 TV가 재생하는 파일이라 Cloudflare 제한(한 개 25MB)보다 작게 줄였다. 원본 화질은 `endings/original/`, 이전 판은 `endings/previous/`.

**대사·상세 연출은 [최신 3편 통합 콘티](../docs/영상-3편-콘티와-대사.md) 한 곳에서만 수정한다.**
재제작: 오프닝 3편과 엔딩 3편 모두 `python3 scripts/films/render.py [대상] --publish`로 만든다. 이전 판(공통 v3, 보존관 v1, 러다이트 v12)은 `scripts/openings/storyboard.py render`로 만든다.
기존 MP4는 문서 저장만으로 바뀌지 않는다. 연출·시간 변경에는 제작 코드 수정이 필요하다.

제작 원본은 `assets/openings/`, 코드는 `scripts/films/`(이전 판은 `scripts/openings/`)에 있다.
`luddite-v10`, `luddite-pixel-v11`, processing 영상은 이전 버전·부분 렌더이며 최신 편집 대상이 아니다.
티저와 전체 압축본, 구거 사이트에 올리는 오프닝·엔딩 사본은 `openings/common-v4/teaser/`에 있으며, 공통편 재렌더링 후 `sh scripts/openings/make-teaser.sh`로 갱신한다.
이전 콘티는 `docs/archive/openings/`에 보관하며 수정하지 않는다.
