import { ERAS } from './minigames/wiring.js';
import { TEAM_INFO } from './teams.js';
import { CHASE } from './ui/tips.js';
import { heldCount, teamTotal } from '../shared/eras.js';
import { FLAWLESS_POINTS, MAX_TRAP_ERAS } from '../shared/rules.js';
// The voices of the exercise (src/tutorial/lines.js) during a lesson: HUMAN over the loudspeakers for the Guardians,
// the commander over the line from outside for the Luddites. What they say, and when. No screen here: ui/bindRadio.js.
// It only reads what this student already gets, so nobody hears about traps or a hidden score.
//
// `who`: the student as HUMAN calls them; the commander never says a name on the air. Eras decide who wins, so a lead
// is counted in eras (`mine`, `theirs`), and a gap in points only counts for the side that leads in eras too.
const { shocks: ALL } = CHASE;
const LINES = {
  blue: {
    lead: [({ mine, theirs }) => `역전을 확인했습니다. 점령 시대 ${mine} 대 ${theirs}. 박수는 3초간 허용됩니다.`,
      ({ mine, theirs }) => `보존관이 선두에 올랐습니다. 점령 시대 ${mine} 대 ${theirs}. 업무량은 그대로입니다.`],
    lost: [({ mine, theirs }) => `역전당했습니다. 점령 시대 ${mine} 대 ${theirs}. 책임자를 찾고 있습니다.`,
      ({ mine, theirs }) => `러다이트에게 선두를 내주었습니다. 점령 시대 ${mine} 대 ${theirs}. 인사 기록에 남기겠습니다.`],
    behind: [({ gap }) => `현재 ${gap}점 뒤지고 있습니다. 이번 분기 평가에 반영하겠습니다.`,
      ({ gap }) => `${gap}점 열세입니다. 휴식 시간을 반납해 주셔서 미리 감사드립니다.`],
    ahead: [({ gap }) => `현재 ${gap}점 앞서고 있습니다. 축하합니다! 목표치를 ${gap}점 상향합니다.`,
      ({ gap }) => `${gap}점 우세입니다. 훌륭합니다! 성과급은 지급되지 않습니다.`],
    sealed: [({ left }) => `종료 ${left}초 전입니다. 직원의 동요를 막기 위해 점수를 비공개로 전환합니다. 복원은 계속하십시오.`],
    dodge: [({ who }) => `${who}, 피해 없음. 완벽한 대피였습니다! 대피 시간은 근무 시간에서 제외됩니다.`,
      ({ who }) => `전기 충격 0회. ${who}의 대피 동작을 안전 교육 자료로 사용하겠습니다.`],
    perfect: [({ who }) => `감전 ${ALL}회, 전량 집행했습니다. ${who}, 이달의 우수 직원 후보에 등록되었습니다.`,
      () => `${ALL}회 전부 명중했습니다. 전기 충격은 인체에 무해합니다. 아마도.`],
    miss: [() => '출장 실적 0건입니다. 출장 보고서는 생략하겠습니다.',
      () => '감전 0회. 출장비가 없는 이유를 이해하셨을 것입니다.'],
    beaten: [() => `감전 ${ALL}회를 기록했습니다. 인체에 무해하므로 즉시 업무에 복귀하십시오.`],
    streak: [({ n }) => `${n}회 연속 무결점 복원입니다. 사람이 맞으신지 확인하고 있습니다.`,
      ({ who, n }) => `${who}, ${n}회 연속 무결점. 기계로 오인될 수 있으니 주의하십시오.`],
    alert: [() => '정화 완료. 해당 오류는 처음부터 없었던 것으로 처리합니다.'],
    sabotage: [({ n }) => `통로 봉쇄 권한 ${n}개가 방치되어 있습니다. 미사용 권한은 퇴직금으로 환산되지 않습니다.`,
      ({ n }) => `통로 봉쇄 권한 ${n}개가 미사용 상태입니다. 비품을 아끼지 마십시오.`],
    raid: [({ n }) => `출장 권한 ${n}개가 남아 있습니다. 출장을 미루는 직원은 기록됩니다.`,
      ({ n }) => `실시간 공격 권한 ${n}개가 남아 있습니다. 다음 근무로 이월되지 않습니다.`],
    trap: [() => '함정이 창고에 남아 있습니다. 설치비는 청구하지 않습니다.'],
  },
  red: {
    lead: [({ mine, theirs }) => `뒤집었어! 점령 시대 ${mine} 대 ${theirs}. 이대로 밀어붙여.`,
      ({ mine, theirs }) => `우리가 앞이야. 점령 시대 ${mine} 대 ${theirs}. HUMAN이 꽤 당황했겠는데?`],
    lost: [({ mine, theirs }) => `뒤집혔어. 점령 시대 ${mine} 대 ${theirs}. 한 곳씩 되찾자.`,
      ({ mine, theirs }) => `보존관이 앞질렀어. 점령 시대 ${mine} 대 ${theirs}. 표식부터 따라가.`],
    behind: [({ gap }) => `${gap}점 밀리고 있어. 아직 안 늦었어. 표식부터 따라가.`,
      ({ gap }) => `${gap}점 차로 뒤야. 실수 없이 끝내면 ${FLAWLESS_POINTS}점 더 붙는 거, 잊지 마.`],
    ahead: [({ gap }) => `${gap}점 앞섰어. 방심하지 마. HUMAN은 잠을 안 자.`,
      ({ gap }) => `${gap}점 차로 앞이야. 좋아, 지금처럼만 해.`],
    sealed: [({ left }) => `HUMAN이 점수판을 꺼 버렸어. ${left}초 남았어. 안 보여도 점수는 쌓여. 끝까지 빼내!`],
    dodge: [() => '한 대도 안 맞았네? 발소리도 안 들렸어. 잘했어.',
      () => '완벽하게 따돌렸어. 저쪽은 네 얼굴도 못 봤을걸.'],
    perfect: [() => '다섯 번 전부 들어갔어. 지휘는 네가 해도 되겠는데?',
      () => '다섯 번 다 성공. 저 사람, 오늘은 일찍 퇴근하고 싶겠어.'],
    miss: [() => '빈손이네. 괜찮아, 길은 외웠잖아.',
      () => '이번엔 놓쳤어. 다음엔 구석으로 몰아.'],
    beaten: [() => '다섯 번이나 맞았어? 숨부터 골라. 그다음에 되갚아 주자.'],
    streak: [({ n }) => `${n}번 연속 실수 없이 빼냈어. HUMAN도 그렇게는 못 해.`,
      ({ n }) => `${n}번 연속 완벽해. 너, 이 일 처음 아니지?`],
    alert: [() => '심었어. HUMAN은 저게 진짜인 줄 알 거야.'],
    sabotage: [({ n }) => `장비 파괴 권한 ${n}개가 놀고 있어. 단말기 하나만 부숴 줘.`,
      ({ n }) => `장비 파괴 권한 ${n}개, 아직 그대로야. 아끼다 녹슬겠어.`],
    raid: [({ n }) => `침입 권한 ${n}개, 언제 쓸 거야? 문은 내가 열어 둘게.`,
      ({ n }) => `보존관 쪽 감시가 느슨해. 침입 권한 ${n}개, 지금이야.`],
  },
};
// A right that lies about: the key for it, and the button to look at. [1] is a key and 「…」 a button (tutorial/voice.js).
const RIGHTS = {
  sabotage: team => ({ keys: `[1] ${TEAM_INFO[team].tool}`, touch: `「${TEAM_INFO[team].tool}」 누르기`, slot: '#use-sabotage' }),
  raid: () => ({ keys: '[2] 두 번 눌러 실시간 공격', touch: '「실시간 공격」 누르기', slot: '#use-raid' }),
  trap: () => ({ keys: '[3] 함정 설치', touch: '「함정」 누르기', slot: '#use-trap' }),
};
export const KINDS = Object.freeze({ blue: Object.keys(LINES.blue), red: Object.keys(LINES.red) });

export const HOLD_MS = 4000;                              // A new lead has to last this long before anyone speaks of it.
export const SPACE_MS = 16000;                            // From one line to the next. What the student just did goes first.
export const TURN_REST_MS = 45000, GAP_REST_MS = 150000;  // The same subject again.
export const IDLE_MS = 80000, TRAP_MS = 180000, IDLE_AGAIN_MS = 120000, IDLE_REST_MS = 40000;
export const GAP_LEAST = 80, GAP_PART = .15;              // A wide gap: this many points, and this part of all of them.
export const STREAKS = [3, 6, 10, 15, 20];                // Missions in a row without a mistake.
const HEARD_MS = 20000, STREAK_MS = 40000, LAST_MS = 6000;

// What a raid came to for one of the two, as far as anybody would remark on it.
export function raidRemark({ role, shocks, reason, aborted }) {
  if (reason || aborted) return null;
  if (role === 'defender') return shocks ? shocks >= ALL ? 'beaten' : null : 'dodge';
  return shocks ? shocks >= ALL ? 'perfect' : null : 'miss';
}

// `facts`: { team, who, scores, live, sealed, alert, left, sabotageRights, raidRights, trap, traps }, as this student has them.
export class Director {
  constructor(random = Math.random) { this.random = random; this.said = {}; this.reset(); }
  reset() {
    Object.assign(this, { heard: [], leader: null, rival: null, told: null, side: null, sealed: false, idle: {}, watched: null });
    this.spokenAt = this.turnAt = this.gapAt = this.idleAt = -Infinity;
  }
  // Something that just happened to this student.
  hear(kind, data = {}, now) {
    this.heard = [...this.heard.filter(item => item.kind !== kind), { kind, data, until: now + (kind === 'sealed' ? Infinity : kind === 'streak' ? STREAK_MS : HEARD_MS) }];
  }
  // Looks at how things stand, a few times a second.
  watch(facts, now) {
    const passed = now - (this.watched ?? now); this.watched = now;
    if (!facts.live) { for (const clock of Object.values(this.idle)) clock.due += passed; return; } // A break is not idling.
    this.#watchScores(facts, now);
    const counts = { sabotage: facts.sabotageRights ?? 0, raid: facts.raidRights ?? 0, trap: Number(facts.team === 'blue' && !facts.trap && (facts.traps?.length ?? 0) < MAX_TRAP_ERAS) };
    for (const [right, count] of Object.entries(counts)) {
      const clock = this.idle[right];
      if (!count) delete this.idle[right];
      else if (!clock || count < clock.count) this.idle[right] = { count, due: now + (right === 'trap' ? TRAP_MS : IDLE_MS) };
      else clock.count = count;
    }
  }
  #watchScores({ scores, team, sealed }, now) {
    if (sealed && !this.sealed) this.hear('sealed', {}, now);
    this.sealed = Boolean(sealed);
    if (sealed || !scores) return;
    const ahead = this.#leads({ scores });
    if (!ahead || ahead === this.leader) this.rival = null;
    else if (this.rival?.team !== ahead) this.rival = { team: ahead, since: now };
    else if (now - this.rival.since >= HOLD_MS) { this.leader = ahead; this.told ??= ahead; this.rival = null; } // Whoever leads first has turned nothing around.
    const gap = this.#gap({ scores, team });
    if (gap.size < gap.wide / 2) this.side = null;
  }
  #leads({ scores }) { const blue = heldCount(scores, ERAS, 'blue'), red = heldCount(scores, ERAS, 'red'); return blue > red ? 'blue' : red > blue ? 'red' : null; }
  #gap({ scores, team }) {
    const mine = teamTotal(scores, ERAS, team), theirs = teamTotal(scores, ERAS, team === 'blue' ? 'red' : 'blue');
    return { size: Math.abs(mine - theirs), side: mine > theirs ? 'ahead' : 'behind', wide: Math.max(GAP_LEAST, (mine + theirs) * GAP_PART) };
  }
  // The next thing to say, or null: { kind, say, keys, touch, slot }.
  next(facts, now) {
    if (!facts.live) return null;
    this.heard = this.heard.filter(item => item.until > now);
    const take = kind => { const item = this.heard.find(item => item.kind === kind); this.heard = this.heard.filter(other => other !== item); return item; };
    const last = take('sealed');
    if (last && (facts.left ?? Infinity) > LAST_MS) return this.line('sealed', facts, {}, now);
    const own = this.heard.find(item => item.kind !== 'streak');
    if (own) { take(own.kind); return this.line(own.kind, facts, own.data, now); }
    if (facts.alert || now - this.spokenAt < SPACE_MS) return null; // The minute of the alert has enough to it.
    if (!facts.sealed && this.leader !== this.told && this.#leads(facts) === this.leader && now - this.turnAt >= TURN_REST_MS) {
      this.told = this.leader; this.turnAt = now;
      return this.line(this.leader === facts.team ? 'lead' : 'lost', facts, {}, now);
    }
    const streak = take('streak');
    if (streak) return this.line('streak', facts, streak.data, now);
    if (!facts.sealed && now - this.idleAt >= IDLE_REST_MS) {
      const [right, clock] = Object.entries(this.idle).find(([, clock]) => now >= clock.due) ?? [];
      if (right) { clock.due = now + IDLE_AGAIN_MS; this.idleAt = now; return this.line(right, facts, { n: clock.count }, now); }
    }
    if (facts.sealed || !facts.scores) return null;
    const gap = this.#gap(facts), ahead = this.#leads(facts), leads = ahead && (ahead === facts.team ? 'ahead' : 'behind');
    if (gap.size < gap.wide || gap.side !== leads || gap.side === this.side || now - this.gapAt < GAP_REST_MS) return null;
    this.side = gap.side; this.gapAt = now;
    return this.line(gap.side, facts, {}, now);
  }
  // One line of a kind, never the same twice running if there is another.
  line(kind, facts, data = {}, now = 0) {
    const { team, scores } = facts, lines = LINES[team][kind];
    const at = this.said[kind] = ((this.said[kind] ?? Math.floor(this.random() * lines.length)) + 1) % lines.length;
    this.spokenAt = now;
    const mine = scores && heldCount(scores, ERAS, team), theirs = scores && heldCount(scores, ERAS, team === 'blue' ? 'red' : 'blue');
    const say = lines[at]({ who: facts.who, mine, theirs, gap: scores && this.#gap(facts).size, left: Math.max(1, Math.round((facts.left ?? 30000) / 1000)), ...data });
    return { kind, say: say.replace(/점령 시대 \d 대 \d|\d+(초|점) (전|남|밀|뒤|앞|차)/g, part => part.replaceAll(' ', '\u00a0')), ...RIGHTS[kind]?.(team) }; // A count is not torn apart at the end of a line.
  }
}
