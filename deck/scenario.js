import { COURSES, MAX_PAX, TRANCHE } from '../calculator.js';

const ids = new Set(COURSES.map(c => c.id));
const base = 'https://grantcalc.vercel.app/deck/';
export const maxCourses = 4;

function validPhase({id, rate, on, local, foreign, older}) {
  return ids.has(id) && [0, 50, 70].includes(rate) && typeof on === 'boolean'
    && [local, foreign, older].every(n => Number.isInteger(n) && n >= 0 && n <= MAX_PAX)
    && older <= local;
}

// One shared opening balance in cents. Only these numeric assumptions and course IDs
// travel with the link. Never copy the location, form, hidden counts or company details.
export function deckLink(phases, wallet) {
  if (!Number.isInteger(wallet) || wallet < 0 || wallet > TRANCHE ||
      !phases.length || phases.length > maxCourses || !phases.every(validPhase)) {
    throw new RangeError('Check the funding balance and participant counts.');
  }
  const params = new URLSearchParams();
  phases.forEach((p, index) => {
    const prefix = index ? 'p' + (index + 1) + '.' : '';
    params.set(prefix + 'course', p.id);
    params.set(prefix + 'subsidy', p.rate);
    params.set(prefix + 'sfec', p.on ? 100 : 0);
    if (!index) params.set('balance', wallet / 100);
    params.set(prefix + 'local', p.local);
    params.set(prefix + 'foreign', p.foreign);
    params.set(prefix + 'citizens40', p.rate === 50 ? p.older : 0);
  });
  return base + '#' + params;
}

// Reject an incomplete, ambiguous or out-of-range plan as a unit.
// Extra fields have no path to the UI or the next copied link.
export function readScenario(hash) {
  if (!hash || hash.length > 1024) return null;
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const one = key => params.getAll(key).length === 1 ? params.get(key) : null;
  const amount = one('balance');
  if (!/^\d{1,5}(?:\.\d{1,2})?$/.test(amount)) return null;
  const wallet = Math.round(Number(amount) * 100);
  if (wallet > TRANCHE) return null;

  let count = 1;
  for (const key of params.keys()) {
    const match = /^p(\d+)\./.exec(key);
    if (!match) continue;
    if (!/^[234]$/.test(match[1])) return null;
    count = Math.max(count, Number(match[1]));
  }
  const phases = [];
  for (let i = 0; i < count; i++) {
    const prefix = i ? 'p' + (i + 1) + '.' : '';
    const number = name => {
      const value = one(prefix + name);
      return /^\d{1,4}$/.test(value) ? Number(value) : NaN;
    };
    const sfec = number('sfec');
    const phase = {
      id: one(prefix + 'course'), rate: number('subsidy'), on: sfec === 100,
      local: number('local'), foreign: number('foreign'), older: number('citizens40')
    };
    if (![0, 100].includes(sfec) || !validPhase(phase)) return null;
    if (phase.rate !== 50) phase.older = 0;
    phases.push(phase);
  }
  return { phases, wallet };
}
