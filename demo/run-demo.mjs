// Offline walkthrough: no API key and no network.
import { readFileSync } from 'node:fs';
import * as a from '../examples/duration-label/reading-a.mjs';
import * as b from '../examples/duration-label/reading-b.mjs';
import * as pinned from '../examples/duration-label/pinned.mjs';

const example = name => readFileSync(new URL(`../examples/duration-label/${name}`, import.meta.url), 'utf8');
const cases = JSON.parse(example('cases.json'));
const call = (format, input) => {
  try { return format(input); } catch (error) { return `throws ${error.name}`; }
};
const show = value => (value === '' ? '(empty)' : value);
const heading = text => console.log(`\n${text}\n${'-'.repeat(text.length)}`);

const rows = cases.map(({ input, expected }) => ({
  input, expected, a: call(a.formatDuration, input), b: call(b.formatDuration, input), c: call(pinned.formatDuration, input),
}));

heading('1. A spec that sounds complete');
console.log(example('loose.md').split('\n').slice(2).join('\n').trim());

heading('2. Two implementations that both follow it');
console.log(['seconds', 'reading A', 'reading B', 'same?'].map(cell => cell.padEnd(12)).join(''));
for (const row of rows) console.log([row.input, show(row.a), show(row.b), row.a === row.b ? 'yes' : 'no'].map(cell => String(cell).padEnd(12)).join(''));
console.log(`\nThey agree on ${rows.filter(row => row.a === row.b).length} of ${rows.length} inputs, and neither broke a rule in the spec.`);

heading('3. The same behavior pinned with worked examples');
for (const [name, key] of [['Reading A', 'a'], ['Reading B', 'b'], ['Written from the pinned spec', 'c']]) {
  console.log(`${name}: ${rows.filter(row => row[key] === row.expected).length} of ${rows.length} cases`);
}
console.log('\nThe pinned spec turns each silent difference into a case that fails.');
