// All stylesheets of the student page apply at once: a piece of a mission that took the name of a button of the HUD once
// moved the three action buttons off the screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../src/', import.meta.url);
const sheets = ['prototype/style.css', ...['prototype/ui/', 'shared/'].flatMap(dir => readdirSync(new URL(dir, root)).filter(f => f.endsWith('.css')).map(f => dir + f))];

test('a class is styled on its own in one stylesheet only', () => {
  const homes = new Map();
  for (const sheet of sheets) {
    const css = readFileSync(new URL(sheet, root), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, selectors] of css.matchAll(/([^{};]+)\{[^{}]*\}/g)) for (const one of selectors.split(/,(?![^(]*\))/)) {
      const name = one.trim().match(/^\.([\w-]+)$/)?.[1];
      if (name) homes.set(name, (homes.get(name) ?? new Set()).add(sheet));
    }
  }
  assert.ok(homes.size > 100 && homes.has('slot'), 'the stylesheets were read');
  homes.delete('s-game'); // The game box: hud.css goes on from style.css on purpose.
  assert.deepEqual([...homes].filter(([, where]) => where.size > 1).map(([name, where]) => `${name}: ${[...where].join(', ')}`), []);
});
