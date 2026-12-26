// Dev only: /?sounds lists every sound of a student's device, to be heard at a click (not in production builds).
const LIST = {
  '타격': [['감전시키기', 'hit', {}, 5], ['마지막 감전', 'hit', { last: true, hold: .153 }, 5], ['감전당하기', 'hurt', {}], ['마지막 감전당하기', 'hurt', { last: true, hold: .153 }], ['빈손으로 끝남', 'missed'], ['남은 3초', 'clock', { left: 3 }]],
  '얼굴 컷': [['침입 개시', 'cut', { kind: 'attack' }], ['침입자 감지', 'cut', { kind: 'alarm', foe: true }], ['침입 성공', 'cut', { kind: 'win' }], ['침입당함', 'cut', { kind: 'hurt' }], ['회피 성공', 'cut', { kind: 'dodge' }], ['함정 작동', 'cut', { kind: 'trap' }], ['장비 파괴', 'cut', { kind: 'broken' }], ['통로 봉쇄', 'cut', { kind: 'barricade' }], ['내 장비 고장', 'cut', { kind: 'broken', foe: true }], ['내 통로 봉쇄', 'cut', { kind: 'barricade', foe: true }]],
  '미션': [['단말기 열기', 'open', { wait: .5 }], ['정답 1', 'step', { index: 0 }], ['정답 2', 'step', { index: 1 }], ['정답 3', 'step', { index: 2 }], ['오답', 'wrong', {}], ['완료', 'done', {}], ['실수 없이 완료', 'done', { flawless: true }]],
  '수리': [['퓨즈 하나', 'fix', { kind: 'broken', index: 0 }], ['단말기 복구', 'fixed', { kind: 'broken' }], ['빗장 하나', 'fix', { kind: 'barricade', index: 0 }], ['통로 개방', 'fixed', { kind: 'barricade' }], ['순서 틀림', 'wrong', { shut: true }]],
  '알림': [['점수 획득', 'gain', { count: 3 }], ['새 권한', 'right'], ['단말기 오염', 'taint'], ['정화·미끼 성공', 'cleansed'], ['HUMAN 방송', 'voice', { team: 'blue' }], ['지휘관 통신', 'voice', { team: 'red' }], ['입장 완료', 'enter'], ['진영 공개', 'told']],
  '버튼': [['누르기', 'press'], ['2번 한 번 더', 'arm'], ['아직 못 씀', 'refuse'], ['긴급 문제 답 고르기', 'lock']],
};
export function previewSounds(play) {
  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;z-index:20;inset:0;overflow:auto;display:flex;flex-wrap:wrap;gap:26px 34px;align-content:flex-start;padding:34px 40px;background:#0c1016f2;color:#fff;font-size:15px';
  for (const [title, sounds] of Object.entries(LIST)) {
    const box = document.createElement('div'); box.style.cssText = 'display:grid;gap:7px;width:190px;align-content:start';
    const head = Object.assign(document.createElement('b'), { textContent: title }); head.style.cssText = 'font-size:18px;color:#ffd46b;padding-bottom:4px'; box.append(head);
    for (const [label, name, detail, points] of sounds) {
      const button = Object.assign(document.createElement('div'), { textContent: label, tabIndex: 0, role: 'button' });
      button.style.cssText = 'padding:10px 14px;border-radius:6px;background:#22303c;cursor:pointer';
      button.addEventListener('click', () => { play(name, detail); if (points) play('points', { count: points }, { after: (detail.hold ?? .09) + .51 }); });
      box.append(button);
    }
    panel.append(box);
  }
  document.body.append(panel);
}
