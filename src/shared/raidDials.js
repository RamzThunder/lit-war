// Which dial each side of a raid has beside its figure at this moment, and how much of it is left (1 to 0).
// `raid` is the state on the student's own device (SessionState.js).
export function raidDials(raid, now) {
  const left = (until, length) => Math.min(1, (until - now) / (length || 1));
  const victim = now < raid.protectedUntil ? { kind: 'safe', left: left(raid.protectedUntil, raid.stunMs + raid.invulnMs) } : null;
  const attacker = now < raid.recoveryUntil ? { kind: 'recharging', left: left(raid.recoveryUntil, raid.recoveryMs) } : null;
  return raid.role === 'attacker' ? { me: attacker, peer: victim } : { me: victim, peer: attacker };
}
