"""Where things are, and the words on screen (read from docs/ so that the storyboards stay the one place to edit)."""
from pathlib import Path
import os, re

HERE = Path(__file__).resolve().parent
ROOT = str(HERE.parents[1])
ASSETS = ROOT + '/assets/'
LAYERS = ASSETS + 'endings/layers/'
GALMURI = ROOT + '/node_modules/galmuri/dist/'
FONTS = HERE / 'fonts'
SECTION = {'guardian': '보존관 승리', 'luddite': '러다이트 승리', 'draw': '접전'}


def font(name):
    if name.startswith('Galmuri'):
        path = Path(GALMURI) / f'{name}.ttf'
        hint = '저장소 루트에서 npm install을 먼저 실행하세요.'
    elif name == 'GriunMyoeunHeullim':
        # Free to use, but its maker does not state that it may be passed on, so it is not in the repository.
        found = [Path(os.environ['MYOEUN_FONT'])] if os.environ.get('MYOEUN_FONT') else sorted(FONTS.glob('GriunMyoeunHeullim.*'))
        path = found[0] if found else FONTS / 'GriunMyoeunHeullim.ttf'
        hint = '눈누에서 그리운 묘은흘림체를 받아 scripts/films/fonts/GriunMyoeunHeullim.ttf로 넣으세요.'
    else:
        path, hint = FONTS / f'{name}.ttf', '글꼴 파일이 빠졌습니다. git pull을 확인하세요.'
    if not path.exists():
        raise SystemExit(f'글꼴이 없습니다: {path}\n{hint}')
    return str(path)


def board(film):
    """{cut: [line, ...]} for one ending, or the two shared last lines for 'last'."""
    text = (Path(ROOT) / 'docs/엔딩-콘티.md').read_text(encoding='utf-8')
    title = '공통 마지막 문구' if film == 'last' else SECTION[film]
    body = text.split(f'\n## {title}\n', 1)[1].split('\n## ', 1)[0]
    cuts = {}
    for row in body.splitlines():
        cells = [c.strip() for c in row.strip().strip('|').split('|')]
        if film == 'last' and cells[0] == '공통':
            return [line.strip() for line in cells[-1].split('<br>')]
        if len(cells) == 5 and re.match(r'\d+:\d', cells[1]):
            cuts[cells[0]] = [line.strip() for line in cells[4].split('<br>') if line.strip()]
    if not cuts:
        raise SystemExit(f'docs/엔딩-콘티.md에서 "{title}" 표를 읽지 못했습니다.')
    return cuts


def opening_lines():
    text = (Path(ROOT) / 'docs/영상-3편-콘티와-대사.md').read_text(encoding='utf-8')
    return dict(re.findall(r'^- \*\*([CGL]\d+)\*\*: (.+?)\s*$', text, re.M))
