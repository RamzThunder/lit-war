#!/usr/bin/env python3
"""엔딩 3편과 공통 오프닝을 다시 만든다.

  python3 scripts/films/render.py guardian            # 보존관 엔딩 (luddite, draw, common, all)
  python3 scripts/films/render.py draw --still 47 55  # 그 시각(초)의 화면만 PNG로
  python3 scripts/films/render.py draw --publish      # 만든 뒤 저장소의 영상까지 바꾸기

결과는 output/work/ 에 생긴다. 이 폴더는 git에 올라가지 않는다.
"""
import argparse, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'output/work'
FILMS = ('guardian', 'luddite', 'draw', 'common')
# film: (full-quality file, file the classroom TV plays)
PUBLISH = {
    'guardian': ('output/endings/original/guardian-v7.mp4', 'output/endings/guardian.mp4'),
    'luddite': ('output/endings/original/luddite-v5.mp4', 'output/endings/luddite.mp4'),
    'draw': ('output/endings/original/draw-v4.mp4', 'output/endings/draw.mp4'),
    'common': ('output/openings/common-v4/common-v4-sound.mp4', None),
}
TV_LIMIT = 25 * 1024 * 1024  # Cloudflare refuses larger static files


def scenes(film):
    """[(first frame, frame count, function from seconds to picture)]"""
    sys.path.insert(0, str(HERE))
    if film == 'common':
        import title
        edges = [round(c * title.FPS) for c in title.CUT]
        return [(a, b - a, lambda t: title.picture(t)) for a, b in zip(edges, edges[1:])]
    out, at = [], 0
    for maker in __import__(film).ALL:
        out.append((at, None, maker))
        at += 1
    return out


def render_scene(film, number):
    import numpy as np
    first, count, make = scenes(film)[number]
    if film == 'common':
        picture, encode = make, ['-crf', '21', '-preset', 'medium', '-tune', 'animation']
    else:
        scene = make()
        first, count, picture, encode = 0, round(scene.dur * 30), scene.f, ['-crf', '18', '-preset', 'veryfast']
    target = WORK / film / f'{number:02}.mp4'
    staged = target.with_name(f'{number:02}.part.mp4')
    pipe = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080',
                             '-r', '30', '-i', '-', '-vf', 'format=yuv420p', '-c:v', 'libx264', *encode, '-r', '30',
                             '-video_track_timescale', '15360', str(staged)], stdin=subprocess.PIPE)
    for n in range(first, first + count):
        pipe.stdin.write(np.ascontiguousarray(picture(n / 30)).tobytes())
    pipe.stdin.close()
    if pipe.wait():
        raise SystemExit(f'{film} {number}번 장면 인코딩 실패')
    staged.replace(target)


def stills(film, seconds):
    import cv2
    parts = scenes(film)
    (WORK / film).mkdir(parents=True, exist_ok=True)
    for t in seconds:
        if film == 'common':
            image = parts[0][2](t)
        else:
            left = t
            for _, _, maker in parts:
                scene = maker()
                if left < scene.dur:
                    break
                left -= scene.dur
            else:
                raise SystemExit(f'{t}초는 영상보다 뒤입니다.')
            image = scene.f(left)
        target = WORK / film / f'still_{t:g}.png'
        cv2.imwrite(str(target), image)
        print(target)


def run(*args, cwd=None):
    subprocess.run([str(a) for a in args], check=True, cwd=cwd)


def movie(film, jobs):
    folder = WORK / film
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    total = len(scenes(film))
    print(f'{film}: 장면 {total}개를 그리는 중', flush=True)

    def one(number):
        run(sys.executable, HERE / 'render.py', film, '--scene', number)
        print(f'  {number + 1}/{total}', flush=True)
    with ThreadPoolExecutor(jobs) as pool:
        list(pool.map(one, range(total)))
    if film == 'common':
        sys.path.insert(0, str(ROOT / 'scripts/openings'))
        from ad_dubbing import write_dubbing
        write_dubbing(ROOT / 'output/HUMAN 더빙', folder / 'voice.wav')
    run(sys.executable, HERE / f'sound_{film}.py', cwd=folder)
    (folder / 'list.txt').write_text(''.join(f"file '{n:02}.mp4'\n" for n in range(total)))
    target = WORK / f'{film}.mp4'
    run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', folder / 'list.txt', '-i', folder / f'{film}.m4a',
        '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', target)
    print(target)
    return target


def publish(film, source):
    original, tv = PUBLISH[film]
    shutil.copy(source, ROOT / original)
    print('바꿈:', original)
    if tv:
        small = WORK / f'{film}-tv.mp4'
        run('ffmpeg', '-v', 'error', '-y', '-i', source, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '25',
            '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', small)
        if small.stat().st_size > TV_LIMIT:
            raise SystemExit(f'{small}가 25MB를 넘어 교실 TV용으로 쓸 수 없습니다.')
        shutil.copy(small, ROOT / tv)
        print('바꿈:', tv)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('film', choices=(*FILMS, 'all'))
    parser.add_argument('--still', nargs='+', type=float, metavar='초')
    parser.add_argument('--publish', action='store_true')
    parser.add_argument('--jobs', type=int, default=max(1, min(4, (os.cpu_count() or 2) // 2)))
    parser.add_argument('--scene', type=int, help=argparse.SUPPRESS)
    args = parser.parse_args()
    if args.scene is not None:
        return render_scene(args.film, args.scene)
    for film in FILMS if args.film == 'all' else (args.film,):
        if args.still:
            stills(film, args.still)
            continue
        made = movie(film, args.jobs)
        if args.publish:
            publish(film, made)


if __name__ == '__main__':
    main()
