// Dev only: /?cuts shows every cut-in at the press of a button, without a class (not in production builds).
const EVENTS = {
  blue: [
    ['침입하기', 'raid', { role: 'attacker', opponent: { name: '다라' } }], ['침입당하기', 'raid', { role: 'defender', opponent: { name: '다라' } }],
    ['침입 성공', 'raid-end', { role: 'attacker', shocks: 3, stolen: 15 }], ['침입당함', 'raid-end', { role: 'defender', shocks: 2, stolen: 10 }],
    ['바리케이드 치기', 'sabotage-done', { kind: 'barricade', name: '다라', era: '1930' }], ['단말기 고장당하기', 'sabotaged', { kind: 'broken', by: '다라', era: '1960' }],
    ['함정 작동', 'raid', { role: 'attacker', counter: true, opponent: { name: '다라' } }], ['함정이 막기만 함', 'trap-sprung', { by: '다라' }], ['감전만 당하기', 'raid-end', { role: 'defender', shocks: 2, stolen: 0 }], ['회피 성공', 'raid-end', { role: 'defender', shocks: 0, stolen: 0 }],
  ],
  red: [
    ['침입하기', 'raid', { role: 'attacker', opponent: { name: '가나' } }], ['침입당하기', 'raid', { role: 'defender', opponent: { name: '가나' } }],
    ['침입 성공', 'raid-end', { role: 'attacker', shocks: 3, stolen: 15 }], ['침입당함', 'raid-end', { role: 'defender', shocks: 2, stolen: 10 }],
    ['단말기 고장 내기', 'sabotage-done', { kind: 'broken', name: '가나', era: '1930' }], ['통로 막히기', 'sabotaged', { kind: 'barricade', by: '가나', era: '1960' }],
    ['함정에 당하기', 'raid', { role: 'defender', counter: true, opponent: { name: '가나' } }], ['함정에 점수 잃기', 'trap-penalty', { stolen: 5 }], ['회피 성공', 'raid-end', { role: 'defender', shocks: 0, stolen: 0 }], ['긴 이름', 'raid', { role: 'attacker', opponent: { name: '아주아주긴별명의학생입니다' } }],
  ],
};
export async function previewCuts(state) {
  const { cutFor, facesFor } = await import('./shared/cutRules.js');
  const { createCutIn } = await import('./shared/cutin.js');
  const cutIn = createCutIn(document.querySelector('#game'), {});
  cutIn.load([...facesFor('blue'), ...facesFor('red')]);
  const panel = document.createElement('div');
  panel.style.cssText = 'position:absolute;z-index:7;left:12px;top:12px;display:grid;grid-template-columns:repeat(2,auto);gap:6px;padding:10px;border-radius:10px;background:#0c1016e8;color:#fff;font-size:13px';
  const lists = { blue: '보존관 학생 화면', red: '러다이트 학생 화면' };
  const columns = Object.entries(lists).map(([team, title]) => {
    const column = document.createElement('div'); column.style.cssText = 'display:grid;gap:4px;align-content:start';
    column.append(Object.assign(document.createElement('b'), { textContent: title }));
    for (const [label, type, detail] of EVENTS[team]) {
      const button = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
      button.style.cssText = 'padding:6px 10px;border:0;border-radius:6px;background:#22303c;color:#fff;cursor:pointer;text-align:left';
      button.addEventListener('click', () => { cutIn.show(cutFor(type, detail, { team })); document.querySelector('#game').focus({ preventScroll: true }); });
      column.append(button);
    }
    return column;
  });
  panel.append(...columns); document.querySelector('#game').append(panel);
}
