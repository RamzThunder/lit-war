import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '../shared/cutnote.css';
import '../shared/cutin.css';
import '../shared/plain.css';
import './teacher.css';
import { joinQr } from './joinQr.js';
import { ERAS, eraLabel } from '../prototype/minigames/wiring.js';
import { teamName, teamShort } from '../prototype/teams.js';
import { eraOwner, isClose, teamTotal, heldCount } from '../shared/eras.js';
import { quizFits, quizMarks } from '../shared/rules.js';
import { MAX_NAMES, nameKey, readNames } from '../shared/names.js';
import { iconNode } from '../shared/icons.js';
import { newsLook } from '../tv/newsLook.js';
import { DEFAULT_SOUND, createRoom, forgetRoom, savedLogin, tvChannel, clock, timeLeft, feedTime, joinHost, newCode, awayList } from './room.js';
// Teacher console. The classroom TV is a separate view-only page (tv.html).
const $ = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
// Old links used ?tv on this page; the TV now has its own page.
if (params.has('tv')) location.replace(`/tv.html${params.get('room') ? `?room=${params.get('room')}` : ''}`);
const room = createRoom();
const { view } = room;
const minutes = () => Number($('#minutes').value);
const PHASE_LABEL = { free: '자유 진행', lobby: '시작 대기', opening: '진영별 영상', playing: '진행 중', paused: '일시 정지', ended: '게임 종료' };
const ENDING_NAME = { guardian: '보존관 승리', luddite: '러다이트 승리', draw: '접전' };
let spectator = null, spectatorLoading = null, menuTarget = null;
for (const el of document.querySelectorAll('.team-name')) el.textContent = teamName(el.dataset.team);
// A button keeps its picture when its words change.
for (const el of document.querySelectorAll('[data-icon]')) { const words = document.createElement('span'); words.append(...el.childNodes); el.append(iconNode(el.dataset.icon, 18), words); }
const label = (selector, text) => { $(selector).lastElementChild.textContent = text; };

// ---- our own question box instead of the browser's ----------------------------------------
const askBox = $('#ask');
let askedIn = null;
function ask(title, note, yes, { danger = false } = {}) {
  $('#ask-title').textContent = title; $('#ask-note').textContent = note; $('#ask-yes').textContent = yes;
  $('#ask-yes').className = `btn ${danger ? 'danger' : 'primary'}`;
  askedIn = view.lesson?.phase; askBox.returnValue = 'no'; askBox.showModal();
  $(danger ? '#ask-no' : '#ask-yes').focus();
  return new Promise(resolve => askBox.addEventListener('close', () => resolve(askBox.returnValue === 'yes'), { once: true }));
}
// What the server never got must not look done.
function tell(message) { const sent = room.send(message); if (!sent) flash('서버 연결 끊김 · 잠시 후 다시 시도'); return sent; }

// ---- toast: what the server answers must be seen -----------------------------------------
let toastTimer = null;
function flash(message) {
  const toast = $('#toast'); toast.textContent = message; toast.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
  if (view.lesson) renderLesson();
}

// ---- state + controls (only what works in this phase) -----------------------------------
function renderTimer() {
  const { lesson } = view; if (!lesson) return;
  const left = timeLeft(view);
  $('#timer').textContent = left == null ? (lesson.phase === 'ended' ? '00:00' : '--:--') : clock(left);
  const total = lesson.durationMs;
  $('#progress').style.width = total && left != null ? `${Math.min(100, ((total - left) / total) * 100)}%` : lesson.phase === 'ended' ? '100%' : '0';
  $('#state-note').textContent = total ? `${Math.round(total / 60000)}분 수업${left != null ? ` · ${clock(total - left)} 경과` : ''}` : '시작 전';
  const chip = $('#event-chip');
  chip.hidden = view.eventEndsAt == null;
  if (!chip.hidden) chip.textContent = `오염 경보 진행 중 · ${Math.max(0, Math.ceil((view.eventEndsAt - performance.now()) / 1000))}초`;
  renderQuizTime();
}
function renderLesson() {
  const { phase } = view.lesson;
  $('#phase').textContent = PHASE_LABEL[phase]; $('#phase').className = `tag ${phase}`;
  const idle = phase === 'lobby' || phase === 'ended' || phase === 'free' || phase === 'opening';
  const opening = phase === 'opening' ? view.lesson.opening : null;
  $('#opening').hidden = !idle; $('#opening').disabled = false; label('#opening', opening ? '처음부터 다시' : '진영별 영상');
  const { prologue } = view.lesson, before = phase === 'lobby' || phase === 'opening';
  $('#prologue').hidden = !before; label('#prologue', prologue?.on ? '영상 건너뛰기' : prologue ? '공통 오프닝 다시' : '공통 오프닝');
  renderPrologue();
  $('#minutes-row').hidden = !idle; $('#start').hidden = !idle;
  $('#start').disabled = Boolean(opening && !opening.ready);
  $('#force-start').hidden = !opening || opening.ready;
  $('#pause').hidden = phase !== 'playing';
  $('#resume').hidden = phase !== 'paused';
  $('#event').hidden = phase !== 'playing'; $('#event').disabled = Boolean(view.lesson.event || view.quiz || view.quizPlan?.due);
  $('#end').hidden = idle;
  const awaiting = phase === 'ended' && view.lesson.sealed;
  $('#ending').hidden = !awaiting; $('#reveal').hidden = !awaiting;
  label('#ending', view.ending ? '엔딩 다시 재생' : '엔딩 재생');
  // One thing to do next: the film for everybody, the two sides' own, the game; after the results a clean room.
  const next = awaiting ? '#ending' : phase === 'ended' ? '#reset' : phase !== 'lobby' ? '#start' : !prologue ? '#prologue' : prologue.on ? null : '#opening';
  label('#reset', next === '#reset' ? '새 게임 준비' : '초기화');
  for (const button of ['#prologue', '#opening', '#start', '#reset']) $(button).classList.toggle('primary', button === next);
  const seal = $('#seal-chip');
  seal.hidden = !view.lesson.sealed;
  seal.textContent = view.ending ? `TV에서 ${ENDING_NAME[view.ending.film]} 엔딩 재생 중` : awaiting ? 'TV·학생 화면 결과 비공개' : '마지막 30초 · 점수는 교사에게만 공개';
  const chip = $('#opening-chip');
  chip.hidden = !opening;
  if (opening) {
    chip.textContent = opening.ready ? `전원 준비 완료 (${opening.total}명)` : `${opening.done} / ${opening.total}명 완료 · ${openingBreakdown()}`;
    chip.className = `chip${opening.ready ? ' ready' : ''}`;
  }
  renderTimer();
}
setInterval(() => { renderTimer(); renderRaidTimer(); }, 250);
// Away durations tick live while someone is off the game tab.
setInterval(() => { if (awayList(view).length) renderRoster(); }, 1000);

// The film for everybody runs on the TV page, which may be shut or may still need its first click: after a moment
// without a picture the console says so.
const TV_WAIT_MS = 5000;
let prologueAt = null, tvLate = false;
function renderPrologue() {
  const { prologue } = view.lesson, chip = $('#prologue-chip');
  chip.hidden = !prologue?.on;
  if (chip.hidden) { prologueAt = null; return; }
  if (prologueAt !== prologue.at) {
    const at = prologueAt = prologue.at; tvLate = false;
    setTimeout(() => { if (prologueAt === at) { tvLate = true; renderPrologue(); } }, TV_WAIT_MS);
  }
  const lost = !prologue.playing && tvLate;
  chip.textContent = prologue.playing ? 'TV에서 공통 오프닝 재생 중\n총 2분 24초' : lost ? 'TV에서 재생 안 됨\nTV 화면을 열고 한 번 클릭' : 'TV에서 공통 오프닝 준비 중';
  chip.classList.toggle('alert', lost);
}

// Per-student opening status reported by each student's browser.
const OPENING_TAG = { waiting: ['대기'], click: ['재생 버튼 대기', 'check'], playing: ['시청 중'], tutorial: ['튜토리얼 중'], done: ['준비 완료', 'good'], error: ['재생 오류', 'bad'] };
const openingTag = o => (!o ? null : o.status === 'loading' ? [`내려받기 ${o.pct}%`] : OPENING_TAG[o.status] ?? null);
function openingBreakdown() {
  const online = view.roster.filter(p => p.online && p.opening);
  const count = test => online.filter(p => test(p.opening.status)).length;
  const parts = [[count(s => s === 'loading' || s === 'waiting'), '불러오는 중'], [count(s => s === 'playing'), '시청 중'], [count(s => s === 'tutorial'), '튜토리얼 중'], [count(s => s === 'click' || s === 'error'), '확인 필요']];
  return parts.filter(([n]) => n).map(([n, label]) => `${label} ${n}`).join(' · ') || '준비 중';
}

// ---- emergency record check: settings, when the next one comes, how many have answered -----
const QUIZ_STAGE = { notice: '문제 공개 직전', hold: '정답 공개 직전', result: '결과 공개 중' };
const short = ms => clock(ms).replace(/^0/, '');
$('#quiz-eras').replaceChildren(...[null, ...ERAS].map(era => {
  const button = document.createElement('button'); button.type = 'button'; button.dataset.era = era ?? '';
  button.textContent = era ?? '전체'; if (era) button.title = eraLabel(era);
  button.addEventListener('click', () => {
    const now = view.quizPlan?.eras ?? [];
    setQuiz({ eras: !era ? null : now.includes(era) ? now.filter(e => e !== era) : [...now, era] });
  });
  return button;
}));
function setQuiz(patch) {
  const { auto, eras } = { ...view.quizPlan, ...patch };
  tell({ type: 'quiz-set', auto, eras });
}
function renderQuiz() {
  const plan = view.quizPlan; if (!plan || !view.lesson) return;
  $('#quiz-auto').setAttribute('aria-checked', String(plan.auto));
  for (const button of $('#quiz-eras').children) button.hidden = Boolean(view.lesson.closed?.includes(button.dataset.era));
  for (const button of $('#quiz-eras').children) button.setAttribute('aria-pressed', String(button.dataset.era ? Boolean(plan.eras?.includes(button.dataset.era)) : !plan.eras));
  $('#event').disabled = Boolean(view.lesson.event || view.quiz || plan.due);
  renderQuizTime();
}
function renderQuizTime() {
  const plan = view.quizPlan; if (!plan || !view.lesson) return;
  const { quiz, lesson } = view, playing = lesson.phase === 'playing', running = playing || lesson.phase === 'paused', left = timeLeft(view);
  const marks = quizMarks(running ? lesson.durationMs : minutes() * 60000);
  $('#quiz-when').textContent = !plan.auto ? '버튼으로만 시작' : marks.length ? `남은 시간 ${marks.map(short).join(', ')}에 자동 출제` : '수업 시간이 짧아 자동 출제 없음';
  const [label, text] = quiz ? ['진행 중', quiz.stage === 'ask' && view.quizCount ? `${view.quizCount.answered} / ${view.quizCount.total}명 응답` : QUIZ_STAGE[quiz.stage] ?? '']
    : plan.due ? ['곧 시작', '공격·경보 종료 후']
    : !running ? ['다음 문제', '게임 시작 후']
    : plan.next == null ? ['다음 문제', '예정 없음']
    : ['다음 문제까지', short(left - plan.next)];
  $('#quiz-next-label').textContent = label; $('#quiz-next').textContent = text;
  $('#quiz-now').disabled = !playing || Boolean(quiz || plan.due || lesson.event) || !quizFits(left);
  $('#quiz-now').title = plan.auto && plan.next != null ? '다음 자동 문제를 지금 출제' : '';
  const chip = $('#quiz-chip'); chip.hidden = !quiz;
  if (quiz) chip.textContent = `긴급 기록 검증 · ${text}`;
}
$('#quiz-auto').addEventListener('click', () => setQuiz({ auto: !view.quizPlan?.auto }));
$('#quiz-now').addEventListener('click', async () => { if (await ask('긴급 기록 검증', '모든 학생 화면에 문제 공개 · 하던 미션은 끝난 뒤 이어서 진행', '시작')) tell({ type: 'quiz-now' }); });
$('#minutes').addEventListener('input', renderQuizTime);

// ---- scores + era map ------------------------------------------------------------------
function renderScores() {
  const scores = view.scores; if (!scores) return;
  const total = { blue: teamTotal(scores, ERAS, 'blue'), red: teamTotal(scores, ERAS, 'red') };
  const held = { blue: heldCount(scores, ERAS, 'blue'), red: heldCount(scores, ERAS, 'red') };
  for (const team of ['blue', 'red']) { $(`#total-${team}`).textContent = total[team]; $(`#held-${team}`).textContent = held[team]; }
  const sum = total.blue + total.red;
  $('#tug').classList.toggle('empty', !sum); $('#tug span').style.width = `${sum ? (total.blue / sum) * 100 : 50}%`;
  const gap = total.blue - total.red;
  $('#lead').className = `lead ${gap ? (gap > 0 ? 'blue' : 'red') : ''}`; $('#lead').textContent = gap ? `${teamShort(gap > 0 ? 'blue' : 'red')} 우세 +${Math.abs(gap)}` : '동점';
  const closed = view.lesson?.closed ?? [], choosing = view.lesson?.phase === 'lobby' || view.lesson?.phase === 'opening';
  $('#eras-note').hidden = !choosing;
  $('#eras').replaceChildren(...ERAS.map(era => {
    const shut = closed.includes(era);
    // Before the game a tile is the switch of its era.
    if (choosing) {
      const tile = document.createElement('button'); tile.type = 'button'; tile.dataset.era = era;
      tile.className = `era-tile choose${shut ? ' shut' : ''}`; tile.setAttribute('aria-pressed', String(shut)); tile.setAttribute('aria-label', `${eraLabel(era)} 폐쇄`);
      tile.innerHTML = `<b class="yr">${era}</b><span class="split"><b>열림</b><b>폐쇄</b></span>`;
      tile.addEventListener('click', () => tell({ type: 'eras-set', closed: shut ? closed.filter(e => e !== era) : [...closed, era] }));
      return tile;
    }
    if (shut) { const tile = document.createElement('div'); tile.className = 'era-tile shut'; tile.title = `${eraLabel(era)} · 폐쇄`; tile.innerHTML = `<b class="yr">${era}</b><span class="owner">폐쇄</span>`; return tile; }
    const s = scores[era], owner = eraOwner(s);
    const contam = view.contam.some(c => c.era === era && c.status === 'planted');
    const tile = document.createElement('div');
    tile.className = `era-tile ${owner}${Math.max(s.blue, s.red) > 999 ? ' long' : ''}`;
    tile.title = `${eraLabel(era)}${contam ? ' · 오염된 기록' : ''}${isClose(s) ? ' · 접전 (10점 이내)' : ''}`;
    const flag = contam ? '<span class="flag contam">오염</span>' : isClose(s) ? '<span class="flag close">접전</span>' : '';
    tile.innerHTML = `<b class="yr">${era}</b><span class="owner"></span>${flag}<span class="split"><b>${s.blue}</b><b>${s.red}</b></span>`;
    tile.querySelector('.owner').textContent = { empty: '미점령', tie: '동점', blue: teamShort('blue'), red: teamShort('red') }[owner];
    return tile;
  }));
}

// ---- roster: fixed 가나다 order so rows never jump; disconnected rows stay in place ------
// 수업 이탈 (any reason: another tab/window, minimised, full screen off) stays on screen in a
// red banner at the bottom until the student is back.
const awayTime = p => clock(performance.now() - p.awaySince).replace(/^0/, '');
function renderAway() {
  const away = awayList(view), banner = $('#away-banner');
  banner.hidden = !away.length;
  if (away.length) $('#away-names').textContent = `${away.length}명 · ${away.map(p => `${p.name} ${awayTime(p)}`).join(' · ')}`;
}
function renderRoster() {
  renderAway(); renderNames();
  const online = view.roster.filter(p => p.online).length, off = view.roster.length - online, away = awayList(view).length;
  $('#online-count').innerHTML = `접속 <b>${online}</b> / ${view.roster.length}명${away ? ` · <b class="bad">수업 이탈 ${away}명</b>` : ''}${off ? ` · 끊김 ${off}명` : ''}`;
  for (const team of ['blue', 'red']) {
    const list = view.roster.filter(p => p.team === team).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    $(`#count-${team}`).textContent = `${list.filter(p => p.online).length} / ${list.length}명`;
    const ul = $(`#roster-${team}`);
    if (!list.length) { ul.innerHTML = '<li class="empty">입장 대기</li>'; continue; }
    ul.replaceChildren(...list.map(p => {
      const li = document.createElement('li');
      li.className = !p.online ? 'off' : p.away ? 'away' : '';
      if (p.awayCount) li.title = `게임 화면 이탈 ${p.awayCount}회`;
      li.innerHTML = `<span class="name"></span><span class="st"></span><span class="m">${p.missions}</span>`;
      li.querySelector('.name').textContent = p.name;
      const [state = '', tone = ''] = !p.online ? ['끊김'] : p.away ? [`수업 이탈 ${awayTime(p)}`] : p.raiding ? ['공격 중', 'check'] : openingTag(p.opening) ?? (p.awayCount ? [`이탈 ${p.awayCount}회`] : []);
      li.querySelector('.st').textContent = state; if (tone) li.querySelector('.st').classList.add(tone);
      if (p.online) {
        const more = document.createElement('button'); more.type = 'button'; more.className = 'more'; more.append(iconNode('more', 16));
        more.setAttribute('aria-label', `${p.name} 학생 메뉴`);
        more.addEventListener('click', event => { event.stopPropagation(); openMenu(more, p.name); });
        li.append(more);
      }
      return li;
    }));
  }
}
// Kick lives in a small menu so 30 red buttons don't sit next to the names.
function openMenu(anchor, name) {
  menuTarget = name;
  const menu = $('#menu'), rect = anchor.getBoundingClientRect();
  menu.hidden = false;
  menu.style.left = `${Math.min(rect.right - menu.offsetWidth, innerWidth - menu.offsetWidth - 8)}px`;
  menu.style.top = `${rect.bottom + 4}px`;
}
document.addEventListener('click', () => { $('#menu').hidden = true; });
$('#menu-kick').addEventListener('click', async () => { const name = menuTarget; if (name && await ask(`${name} 퇴장`, '이 학생의 접속 종료', '퇴장', { danger: true })) tell({ type: 'kick', name }); });

// ---- class list: with one, only its names get into this room -----------------------------
const namesDialog = $('#names-dialog');
function renderNames() {
  const { names } = view, known = new Set(view.roster.map(p => p.name)), absent = (names ?? []).filter(name => !known.has(name));
  label('#names-open', names ? `명렬 ${names.length}명` : '명렬 등록');
  $('#absent').hidden = !absent.length;
  $('#absent b').textContent = `미입장 ${absent.length}명`; $('#absent span').textContent = absent.join(' · ');
}
function previewNames() {
  const { names, same, long } = readNames($('#names-text').value), keys = new Set(names.map(nameKey));
  const out = view.roster.filter(p => p.online && !keys.has(nameKey(p.name))).map(p => p.name);
  const wrong = same.length ? `같은 이름: ${same.join(', ')} → 뒤에 A, B 붙이기` : long.length ? `12자 초과: ${long.join(', ')} → 줄여 쓰기` : names.length > MAX_NAMES ? `최대 ${MAX_NAMES}명` : '';
  $('#names-count').textContent = `${names.length}명`;
  $('#names-list').replaceChildren(...names.map(name => { const li = document.createElement('li'); li.textContent = name; if (same.includes(name) || long.includes(name)) li.className = 'wrong'; return li; }));
  $('#names-warn').textContent = wrong || (names.length && out.length ? `저장하면 퇴장 ${out.length}명: ${out.join(', ')}` : '');
  $('#names-save').disabled = Boolean(wrong) || !names.length;
  return names;
}
function saveNames(names) { if (!room.send({ type: 'names', names })) $('#names-warn').textContent = '서버 연결 끊김 · 잠시 후 다시 저장'; }
$('#names-open').addEventListener('click', () => {
  $('#names-room').textContent = view.room; $('#names-text').value = (view.names ?? []).join('\n'); $('#names-clear').hidden = !view.names;
  previewNames(); namesDialog.showModal(); $('#names-text').focus();
});
$('#names-text').addEventListener('input', previewNames);
$('#names-close').addEventListener('click', () => namesDialog.close());
$('#names-clear').addEventListener('click', async () => { if (await ask('명렬 해제', '저장한 명렬 삭제 · 아무 이름이나 입장 가능', '해제', { danger: true })) saveNames([]); });
$('#names-form').addEventListener('submit', event => { event.preventDefault(); saveNames(previewNames()); });

// ---- feed + contamination ----------------------------------------------------------------
function renderFeed() {
  const list = [...view.feed].reverse();
  if (!list.length) { $('#feed').innerHTML = '<li class="empty">기록 없음</li>'; return; }
  $('#feed').replaceChildren(...list.map(item => {
    const li = document.createElement('li'); li.className = item.tone;
    const time = document.createElement('time'); time.textContent = feedTime(item.at);
    const text = document.createElement('span'), look = newsLook(item.text);
    if (look.icon) text.append(iconNode(look.icon, 15), ' ');
    text.append(look.text); li.append(time, text); return li;
  }));
}
const CONTAM_STATUS = { planted: ['정화 대기', 'open'], fixed: ['정화 완료', 'fixed'], missed: ['정화 실패', 'missed'] };
function renderContam() {
  const list = view.contam;
  $('#contam-panel').hidden = !list.length;
  $('#contam-log').replaceChildren(...[...list].reverse().map(item => {
    const li = document.createElement('li');
    const [status, tone] = CONTAM_STATUS[item.status] ?? ['', ''];
    li.className = tone;
    const show = value => (item.field === 'era' ? eraLabel(value) : value);
    li.innerHTML = '<span class="what"></span><span class="status"></span><span class="who"></span>';
    const what = li.querySelector('.what');
    what.append(`「${item.title}」 ${item.field === 'era' ? '시대' : '작가'} `);
    const fake = document.createElement('s'); fake.textContent = show(item.fake);
    const truth = document.createElement('b'); truth.textContent = show(item.truth);
    what.append(fake, ' → ', truth);
    li.querySelector('.status').textContent = status;
    li.querySelector('.who').textContent = `${item.by} → ${item.target}의 방`;
    return li;
  }));
  renderScores();
}

// ---- live raid spectator (queue: never interrupted, then the next one) -------------------
async function ensureSpectator() {
  if (spectator) return spectator;
  spectatorLoading ??= import('./spectator.js').then(({ createSpectator }) => (spectator = createSpectator($('#arena'), { names: 1.15 })));
  return spectatorLoading;
}
function renderRaid() {
  const raid = view.raids.get(view.watching) ?? view.result?.raid;
  // Keep the Phaser spectator sized while no raid is shown (0×0 breaks WebGL).
  $('#arena-panel').classList.toggle('offstage', !raid);
  const all = [...view.raids.values()];
  $('#raid-count').textContent = all.length ? `${all.length}건` : '';
  $('#arena-tabs').replaceChildren(...(all.length > 1 ? all : []).map(r => {
    const button = document.createElement('button'); button.type = 'button';
    button.className = r.id === view.watching ? 'on' : '';
    button.textContent = `${r.attacker.name} → ${r.defender.name}`;
    button.addEventListener('click', () => room.watch(r.id));
    return button;
  }));
  if (!raid) return;
  const shocks = view.result ? view.result.shocks : raid.shocks;
  const stolen = view.result ? view.result.stolen : raid.stolen;
  for (const { name, team } of [raid.attacker, raid.defender]) $(`#arena-${team}`).textContent = name;
  $('#arena-stats').textContent = `감전 ${shocks} / ${raid.maxShocks} · ${stolen || 0}점 탈취`;
  const result = $('#arena-result');
  result.hidden = !view.result;
  if (view.result) {
    result.className = `result ${shocks ? 'hit' : view.result.cut ? 'cut' : 'safe'}`;
    result.textContent = shocks ? '공격 성공!' : view.result.cut ? '공격 중단' : '완벽 회피!';
  }
}
function renderRaidTimer() {
  const raid = view.raids.get(view.watching);
  if (raid) $('#arena-timer').textContent = clock(raid.endsAt - performance.now());
  else if (view.result) $('#arena-timer').textContent = '00:00';
}

// ---- TV sound: the room keeps the setting, this browser remembers the volumes for the next one
const SOUND_KEY = 'lit-war-tv-volume';
const rememberedSound = () => { try { return { ...DEFAULT_SOUND, ...JSON.parse(localStorage.getItem(SOUND_KEY)) }; } catch { return DEFAULT_SOUND; } };
let tvSound = DEFAULT_SOUND, soundTimer = null;
function renderSound() {
  for (const key of ['music', 'effects']) $(`#sound-${key}`).value = tvSound[key];
  $('#sound').classList.toggle('muted', tvSound.muted);
  $('#sound-mute').textContent = tvSound.muted ? '소리 켜기' : '소리 끄기';
}
function changeSound(patch, wait = 0) {
  tvSound = { ...tvSound, ...patch }; renderSound();
  try { localStorage.setItem(SOUND_KEY, JSON.stringify({ music: tvSound.music, effects: tvSound.effects })); } catch { /* private mode */ }
  clearTimeout(soundTimer); soundTimer = setTimeout(() => { soundTimer = null; room.send({ type: 'sound', ...tvSound }); }, wait);
}
function receiveSound() {
  if (soundTimer) return;  // the slider is still moving
  if (view.sound) { tvSound = view.sound; renderSound(); } else changeSound(rememberedSound());
}
for (const key of ['music', 'effects']) $(`#sound-${key}`).addEventListener('input', event => changeSound({ [key]: Number(event.target.value) }, 200));
$('#sound-mute').addEventListener('click', () => changeSound({ muted: !tvSound.muted }));

// ---- join code + QR ------------------------------------------------------------------
function renderEntry() {
  const svg = joinQr(view.room);
  $('#entry-qr').innerHTML = svg; $('#qr-dialog-code').innerHTML = svg;
  $('#entry-code').textContent = view.room; $('#qr-dialog-room').textContent = view.room;
  $('#entry-host').textContent = $('#qr-dialog-host').textContent = `${joinHost(view.room)}/`;
  $('#room-label').innerHTML = '입장 코드 <b></b>'; $('#room-label b').textContent = view.room;
}
$('#qr-big').addEventListener('click', () => $('#qr-dialog').showModal());
$('#qr-close').addEventListener('click', () => $('#qr-dialog').close());
$('#copy-code').addEventListener('click', async () => { const address = `${joinHost(view.room)}/${view.room}`; try { await navigator.clipboard.writeText(address); flash('학생 입장 주소 복사 완료'); } catch { flash(`학생 입장 주소: ${address}`); } });
// A new TV window inherits this tab's sessionStorage (room + password), so it logs in by itself. One that is open
// already has kept those of the room before.
function openTv() {
  const tv = window.open(`/tv.html?room=${view.room}`, 'lit-war-tv'), login = savedLogin();
  try { tv?.sessionStorage.setItem('teacher-room', login.room); tv?.sessionStorage.setItem('teacher-key', login.key); } catch { /* it asks for them */ }
  return tv;
}
const channel = tvChannel();
$('#open-tv').addEventListener('click', openTv);

// ---- socket events -------------------------------------------------------------------
room.subscribe(async (type, detail) => {
  switch (type) {
    case 'status': $('#conn').textContent = detail.text; $('#conn').className = `conn${detail.ok ? ' ok' : ''}`; $('#enter').textContent = detail.ok ? '교실 열기' : detail.text; break;
    case 'welcome':
      $('#join').hidden = true; $('#dash').hidden = false; $('#bar').hidden = false;
      renderEntry(); renderLesson(); renderQuiz(); renderScores(); renderRoster(); renderFeed(); renderContam(); renderRaid(); receiveSound();
      if (chosen) { chosen = false; channel?.postMessage(savedLogin()); }
      if (made) {  // a room opened just now: its TV screen with the QR code comes right along
        made = null; history.replaceState(null, '', location.pathname);
        if (!openTv()) flash('새 창 차단됨 · 오른쪽 위 TV 화면 열기 버튼 누르기');
      }
      break;
    case 'lesson': if (askBox.open && view.lesson.phase !== askedIn) askBox.close('no'); renderLesson(); renderQuiz(); renderScores(); break;
    case 'quiz-plan': case 'quiz-count': renderQuiz(); break;
    case 'sound': receiveSound(); break;
    case 'names': renderNames(); if (namesDialog.open) { namesDialog.close(); flash(view.names ? `명렬 저장 · ${view.names.length}명만 입장 가능` : '명렬 해제 · 자유 입장'); } break;
    case 'scores': renderScores(); break;
    case 'ending': renderLesson(); break;
    case 'roster': renderRoster(); renderScores(); if (view.lesson?.phase === 'opening') renderLesson(); break;
    case 'feed': renderFeed(); break;
    case 'contam': renderContam(); break;
    case 'raids': case 'raid-result': renderRaid(); break;
    case 'watch':
      renderRaid();
      if (detail.raid) (await ensureSpectator()).show(detail.raid); else spectator?.clear();
      break;
    case 'watch-move': spectator?.move(detail.role, detail.player); break;
    case 'watch-shock': spectator?.shock(detail); renderRaid(); break;
    case 'error':
      if (detail.taken && tries++ < 5) { suggestCode(); openRoom(); break; }
      if (detail.fatal) { $('#join').hidden = false; $('#dash').hidden = true; $('#bar').hidden = true; $('#join-error').textContent = detail.message; $('#enter').textContent = '교실 열기'; }
      else if (namesDialog.open) $('#names-warn').textContent = detail.message;
      else flash(detail.message);
      break;
  }
});

// ---- controls ------------------------------------------------------------------------
$('#start').addEventListener('click', () => tell({ type: 'start', minutes: minutes() }));
$('#prologue').addEventListener('click', async () => {
  if (view.lesson?.prologue?.on) { tell({ type: 'prologue-end' }); return; }
  if (view.lesson?.phase === 'opening' && !await ask('공통 오프닝', '학생 화면의 진영별 영상을 멈추고 교실 TV에서 재생\n진영별 영상은 끝난 뒤 처음부터 다시', '재생')) return;
  tell({ type: 'prologue' });
});
$('#opening').addEventListener('click', async () => {
  const again = view.lesson?.phase === 'opening', cut = view.lesson?.prologue?.on ? '교실 TV의 공통 오프닝은 중단\n' : '';
  if (!await ask(again ? '진영별 영상 다시' : '진영별 영상', `${cut}모든 학생 화면에서 ${again ? '처음부터 다시 재생' : '진영 공개 뒤 자기 진영 영상과 튜토리얼 시작'}`, '재생')) return;
  if (!tell({ type: 'opening' })) return;
  $('#opening').disabled = true; label('#opening', '보내는 중…');
});
$('#force-start').addEventListener('click', async () => { if (await ask('바로 시작', '영상·튜토리얼이 끝나지 않은 학생도 함께 시작', '시작')) tell({ type: 'start', minutes: minutes(), force: true }); });
$('#pause').addEventListener('click', () => tell({ type: 'pause' }));
$('#resume').addEventListener('click', () => tell({ type: 'resume' }));
$('#end').addEventListener('click', async () => { if (await ask('게임 종료', `남은 시간 ${clock(timeLeft(view) ?? 0)} 삭제 · 되돌리기 불가`, '종료', { danger: true })) tell({ type: 'end' }); });
$('#ending').addEventListener('click', () => tell({ type: 'ending' }));
$('#reveal').addEventListener('click', async () => { if (await ask('결과 바로 공개', '엔딩 생략 · TV와 학생 화면에 최종 결과 공개', '공개')) tell({ type: 'reveal' }); });
$('#event').addEventListener('click', async () => { if (await ask('오염 경보 발동', '지금부터 1분 동안 진행', '발동')) tell({ type: 'event' }); });
$('#reset').addEventListener('click', async () => { if (await ask($('#reset').textContent, `모든 점수와 미션 기록 삭제 · 되돌리기 불가\n${view.names ? '접속 중인 학생만 진영 유지, 나간 학생은 다시 배정' : '팀 배정은 유지'}`, '초기화', { danger: true })) tell({ type: 'reset' }); });
// Back to the door. The room goes on without the console; the page is loaded anew, so nothing of it stays behind.
$('#leave').addEventListener('click', async () => {
  const here = view.roster.filter(p => p.online).length, running = ['playing', 'paused'].includes(view.lesson?.phase);
  if ((here || running) && !await ask('방 나가기', `${running ? '게임은 끝나지 않고 계속 진행' : `학생 ${here}명은 접속 유지`}\n같은 코드와 비밀번호로 다시 접속 가능`, '나가기')) return;
  forgetRoom(); location.replace(location.pathname);
});
$('#join-form').addEventListener('submit', event => {
  event.preventDefault();
  $('#join-error').textContent = ''; tries = 0;
  openRoom();
});
// `made` is the code this page suggested. Opening it makes a new room; any other code is a room to go back to.
// `chosen`: opened by hand, not by coming back after a reload.
let made = null, tries = 0, chosen = true;
function suggestCode() { made = newCode(); $('#room').value = made; }
function openRoom() {
  const code = $('#room').value.trim().toUpperCase();
  if (code !== made) made = null;
  room.connect(code, $('#key').value, Boolean(made));
}
$('#new-room').addEventListener('click', () => { suggestCode(); $('#key').focus(); });
const saved = savedLogin();
$('#key').value = saved.key;
if (params.has('new') || !(params.get('room') ?? saved.room)) {  // gugeo.party's button (?new), or a first visit
  suggestCode(); $(saved.key ? '#enter' : '#key').focus();
} else {
  $('#room').value = params.get('room') ?? saved.room;
  if (saved.key && !params.has('tv')) { chosen = false; $('#join-form').requestSubmit(); }
}
