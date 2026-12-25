// Whoever is struck sees the edge of the screen light up once, in the colour of the side that struck. One swell and
// it is gone: no blinking, and nothing at all for those who asked for less motion.
export function bindHurt(state) {
  const edge = Object.assign(document.createElement('div'), { className: 'hurt' });
  edge.setAttribute('aria-hidden', 'true');
  document.querySelector('#game').append(edge);
  state.events.addEventListener('shock', ({ detail }) => {
    const raid = state.raid;
    if (raid?.role !== 'defender' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    edge.dataset.team = raid.opponent.team;
    const peak = detail.shocks >= detail.maxShocks ? 1 : .8;
    edge.getAnimations().forEach(animation => animation.cancel());
    edge.animate([{ opacity: 0 }, { opacity: peak, offset: .12, easing: 'ease-out' }, { opacity: 0 }], 750);
  });
}
