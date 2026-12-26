import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { FACES } from '../src/shared/faces.js';
import { facesFor } from '../src/shared/cutRules.js';
// The size of a figure comes from this table: a picture that is missing in it would have none.
test('every figure of a cut-in and of the end has its face measured', () => {
  const side = team => (team === 'red' ? 'luddite' : 'guardian'), files = readdirSync(new URL('../src/shared/', import.meta.url), { recursive: true }).map(String);
  const used = [...facesFor('blue'), ...facesFor('red')].map(({ team, face }) => `cut/${side(team)}-${face}`);
  for (const who of ['guardian', 'luddite']) for (const how of ['wait', 'win', 'draw', 'lose']) used.push(`end/${who}-${how}`);
  for (const name of used) assert.ok(FACES[name]?.every(part => part > 0 && part < 1), name);
  for (const name of Object.keys(FACES)) assert.ok(files.some(file => file.replaceAll('\\', '/') === `${name.replace('cut/', 'cutins/').replace('end/', 'endings/')}.webp`), `${name} is a picture`);
});
