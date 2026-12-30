import { calculate, COURSES, COURSE_PRICES_REVIEWED, normalizePax, normalizeBalance, MAX_PAX } from './calculator.js';
import { readTag, shareOrigin, taggedHash } from './deck/entity.js';
const branded = location.pathname === '/grantcalc';
let company = '';
const $ = id => document.getElementById(id);
const money = cents => `S$${(cents / 100).toLocaleString('en-SG', { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
let result;
let timer;
let announceTimer;
let foreignHidden = false;
function populateCourses() {
  const groups = new Map();
  for (const course of COURSES) {
    if (!groups.has(course.category)) {
      const group = document.createElement('optgroup');
      group.label = course.category;
      groups.set(course.category,group);
      $('course').append(group);
    }
    const option = new Option(`${course.name} · ${money(course.fee)}`,course.id);
    groups.get(course.category).append(option);
  }
}
function render() {
  const course = COURSES.find(c => c.id === $('course').value);
  $('course').title = `${course.name} · ${money(course.fee)} before GST`;
  $('course-price-source').href = course.source;
  $('course-price-source').textContent = `${course.name}: ${money(course.fee)} before GST`;
  $('course-prices-reviewed').textContent = `Course prices checked ${COURSE_PRICES_REVIEWED}.`;
  const subsidy = Number(document.querySelector('[name="subsidy"]:checked').value);
  const sfec = $('sfec-enabled').checked ? 100 : 0;
  $('sfec-state').textContent = sfec ? 'On' : 'Off';
  result = calculate({ subsidy, sfec, balance:normalizeBalance(Number($('sfec-balance').value) * 100), [course.id]: { local: $('local-pax').value, foreign: foreignHidden ? 0 : $('foreign-pax').value, localOlder:$('local-older').value, eligibleOlder:$('local-older').value } });
  const r = result;
  const row = r.rows.find(c => c.id === course.id);
  $('fees-table').classList.toggle('foreign-hidden',foreignHidden);
  document.querySelectorAll('#fees-table tr > :nth-child(3), #fees-table col:nth-child(3)').forEach(cell => { cell.hidden = foreignHidden; });
  $('foreign-toggle').textContent = `${foreignHidden ? 'Show' : 'Hide'} foreign/work pass`;
  $('foreign-toggle').setAttribute('aria-expanded',String(!foreignHidden));

  $('local-younger').value = row.localAges.younger;
  $('local-older').value = row.localAges.older;
  $('local-younger').max = row.local;
  $('local-older').max = row.local;
  const ageAvailable = subsidy === 50;
  const ageBenefit = row.localAges.eligible > 0 && ageAvailable;
  $('age-toggle').hidden = !ageAvailable;
  if (!ageAvailable) $('age-toggle').setAttribute('aria-expanded','false');
  $('age-row').hidden = !ageAvailable || $('age-toggle').getAttribute('aria-expanded') !== 'true';
  $('age-row').classList.toggle('age-available',ageAvailable);
  $('age-toggle-label').textContent = ageBenefit ? `Ages · ${row.localAges.eligible} citizens 40+` : 'Set ages';
  const values = { 'target-pax':sfec ? `${row.target} SG/PR pax` : 'SFEC offset off', 'target-description':!sfec ? 'Compare costs without SFEC credit' : r.balance ? ` to use ${money(r.balance)}${ageBenefit ? ' at this age mix' : ' balance'}${sfec === 90 && r.foreignPax ? ` with ${r.foreignPax} foreign pax` : ''}` : ' · No SFEC credit available', 'balance-cap':`Up to ${money(r.balance)} available`, 'local-gross':money(r.localGross), 'foreign-gross':money(r.foreignGross),
    'local-net':money(r.localNet), 'foreign-net':money(r.foreignGross), 'subsidy-label':ageBenefit ? `${subsidy}% + 20 pts for ${row.localAges.eligible} eligible SCs` : `${subsidy}% subsidy`,
    'net-per-pax':ageBenefit ? `Base ${money(row.netPerPax)} · Eligible 40+ ${money(row.enhancedNetPerPax)} / pax` : `${money(row.netPerPax)} / pax`, 'sfec-offset':r.localOffset ? `−${money(r.localOffset)}` : money(0),
    'foreign-sfec-offset':sfec === 90 ? (r.foreignOffset ? `−${money(r.foreignOffset)}` : money(0)) : 'Not eligible',
    'local-after':money(r.shortfall), 'foreign-after':money(r.foreignShortfall), 'local-gst':money(r.localGst),
    'foreign-gst':money(r.foreignGst), 'local-payable':money(r.localPayable), 'foreign-payable':money(r.foreignPayable),
    'credit-used':money(r.offset), 'credit-remaining':`${money(r.remaining)} remaining`, 'total-payable':money(r.totalUpfront),
    'sfec-label':sfec ? `SFEC offset (${sfec}%)` : 'SFEC offset (off)',
    'after-label':sfec === 90 ? 'After SFEC claim' : 'After SFEC offset',
    'payable-label':sfec === 90 ? 'Net payable' : 'Upfront payable',
    'payable-note':sfec === 90 ? 'After reimbursement, incl. GST' : 'Including GST',
    'total-label':sfec === 90 ? 'Total upfront' : 'Total payable',
    'scheme-note':!sfec ? 'SFEC offset is off. Payable includes fees after SSG subsidy and GST; no SFEC credit is used.' : 'Enhanced SFEC from 1 Dec 2026. Uses your available balance; subject to course & employee eligibility.' };
  for (const [id,value] of Object.entries(values)) $(id).textContent = value;
  $('foreign-sfec-offset').classList.toggle('not-eligible',sfec !== 90);
  $('foreign-claim-note').hidden = sfec !== 90;
  document.querySelectorAll('.per-pax').forEach(el => el.textContent = `${money(row.fee)} / pax`);
  $('fill-target').innerHTML = !sfec ? 'Offset off' : r.balance ? `Use ${row.target} pax <span aria-hidden="true">↗</span>` : 'No credit';
  $('fill-target').disabled = !sfec || r.balance === 0;
  $('fill-target').title = !sfec ? 'Enable SFEC offset to calculate a pax target' : `${row.targetAges.younger} at baseline subsidy, ${row.targetAges.eligible} citizens aged 40+`;
  $('fill-target').setAttribute('aria-label', !sfec ? 'Enable SFEC offset to calculate a pax target' : `Set SG/PR participants to ${row.target} to use the ${money(r.balance)} balance`);
  $('meter-fill').style.width = `${r.percentage}%`;
  document.querySelector('[role="progressbar"]').setAttribute('aria-valuenow',r.percentage);
  document.querySelector('[role="progressbar"]').setAttribute('aria-valuetext',`${money(r.offset)} of ${money(r.balance)} available credit used in this plan`);
  for (const button of document.querySelectorAll('[data-step]')) {
    const count = normalizePax($(button.dataset.input).value);
    button.disabled = Number(button.dataset.step) < 0 ? count === 0 : count >= Number($(button.dataset.input).max || MAX_PAX);
  }
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => { $('live-summary').textContent = `${money(r.offset)} SFEC used. ${money(r.remaining)} remaining. Total upfront ${money(r.totalUpfront)}.`; },350);
}
function saveUrl() {
  const url = new URL(location.href);
  url.search = new URLSearchParams({ course:$('course').value, subsidy:result.subsidy, sfec:result.sfec, balance:(result.balance / 100).toFixed(2), local:normalizePax($('local-pax').value), foreign:normalizePax($('foreign-pax').value), citizens40:$('local-older').value, ...(foreignHidden ? {foreignHidden:'1'} : {}) }).toString();
  if (branded) {
    // Accept the original calculator query on entry. Regenerate the new link
    // from controls only, keeping the entire estimate in the fragment.
    url.searchParams.set('balance', result.balance / 100);
    url.hash = taggedHash(company, url.searchParams.toString());
    url.search = '';
  } else if (new URLSearchParams(url.hash.slice(1)).has('entity')) {
    url.hash = '';
  }
  history.replaceState(null,'',url);
}
function update() { render(); saveUrl(); }
function load() {
  const params = new URLSearchParams(location.search);
  const tag = branded ? readTag(location.hash) : null;
  if (tag) {
    company = tag.name;
    for (const [key, value] of tag.params) params.set(key, value);
    const caption = $('plan-company');
    caption.textContent = company ? 'Prepared for ' + company : '';
    caption.hidden = !company;
    $('share').title = company ? 'Copy plan link including the displayed company' : 'Copy plan link';
    $('share').setAttribute('aria-label', $('share').title);
  }
  foreignHidden = params.get('foreignHidden') === '1';
  const requestedCourse = params.get('course');
  const course = COURSES.some(course => course.id === requestedCourse) ? requestedCourse
    : (!params.has('course') && Number(params.get('automation-local')) > 0 && !Number(params.get('training-local'))) ? 'automation' : 'training';
  $('course').value = course;
  $('sfec-balance').value = (normalizeBalance(params.has('balance') ? Number(params.get('balance')) * 100 : undefined) / 100).toFixed(2);
  const subsidy = ['0', '50', '70'].includes(params.get('subsidy')) ? params.get('subsidy') : '70';
  document.querySelector(`[name="subsidy"][value="${subsidy}"]`).checked = true;
  // Legacy 90% links open in the new 100% tranche; only explicit zero disables SFEC.
  $('sfec-enabled').checked = params.get('sfec') !== '0';
  $('local-pax').value = normalizePax(params.get('local') ?? params.get(`${course}-local`) ?? 21);
  $('foreign-pax').value = normalizePax(params.get('foreign') ?? params.get(`${course}-foreign`) ?? 4);
  $('local-older').value = normalizePax(params.get('citizens40') ?? params.get('eligibleOlder'));
  render();
  if (tag) {
    if (params.size) saveUrl();
    else history.replaceState(null, '', location.pathname + taggedHash(company));
    if (tag.rejected) toast('Invalid company label omitted.');
  }
}
function toast(message) {
  clearTimeout(timer); $('toast').textContent = message; $('toast').classList.add('visible');
  timer = setTimeout(() => $('toast').classList.remove('visible'),3500);
}
$('foreign-toggle').addEventListener('click',() => { foreignHidden = !foreignHidden; update(); });
$('age-toggle').addEventListener('click',() => {
  const expanded = $('age-toggle').getAttribute('aria-expanded') !== 'true';
  $('age-toggle').setAttribute('aria-expanded',expanded);
  $('age-row').hidden = !expanded;
});
function setAgeCount(id, value) {
  const total = normalizePax($('local-pax').value);
  const count = Math.min(total,normalizePax(value));
  $('local-older').value = id === 'local-younger' ? total - count : count;
  update();
}
for (const id of ['local-younger','local-older']) {
  $(id).addEventListener('input',() => setAgeCount(id,$(id).value));
}
for (const id of ['local-pax','foreign-pax']) {
  $(id).addEventListener('input',() => { if ($(id).value !== '') $(id).value = normalizePax($(id).value); update(); });
  $(id).addEventListener('blur',() => { $(id).value = normalizePax($(id).value); update(); });
}
$('sfec-balance').addEventListener('input',() => {
  const input = $('sfec-balance');
  if (Number(input.value) < 0 || Number(input.value) > 10000) input.value = (normalizeBalance(Number(input.value) * 100) / 100).toFixed(2);
  update();
});
$('sfec-balance').addEventListener('blur',() => { $('sfec-balance').value = (result.balance / 100).toFixed(2); update(); });
$('course').addEventListener('change',update);
for (const input of document.querySelectorAll('[name="subsidy"], [name="sfec"]')) input.addEventListener('change',update);
for (const button of document.querySelectorAll('[data-step]')) button.addEventListener('click',() => {
  const input = $(button.dataset.input);
  const value = normalizePax(normalizePax(input.value) + Number(button.dataset.step));
  if (input.id === 'local-younger' || input.id === 'local-older') setAgeCount(input.id,value);
  else { input.value = value; update(); }
});
$('fill-target').addEventListener('click',() => {
  if (!result.sfec || !result.balance) return;
  const row = result.rows.find(row => row.id === $('course').value);
  const target = row.target;
  $('local-older').value = row.targetAges.older;
  $('local-pax').value = target; update(); toast(`Set to ${target} SG/PR pax. ${money(result.balance)} available credit fully used.`);
});
$('share').addEventListener('click',async () => {
  if (!branded || location.hash !== taggedHash(company)) saveUrl();
  const link = branded ? shareOrigin(location.origin) + '/grantcalc' + location.hash : location.href;
  try { await navigator.clipboard.writeText(link); toast(company ? 'Plan link copied including the company name.' : 'Plan link copied.'); }
  catch { window.prompt(company ? 'Copy this plan link including the company name' : 'Copy this plan link:',link); }
});
$('print').addEventListener('click',() => window.print());
$('notes-open').addEventListener('click',() => $('notes').showModal());
$('notes-close').addEventListener('click',() => $('notes').close());
$('notes').addEventListener('click',event => { if(event.target === $('notes')) { const rect=$('notes').getBoundingClientRect(); if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) $('notes').close(); } });
window.addEventListener('popstate',load);
if (branded) {
  const caption = document.createElement('p');
  caption.id = 'plan-company';
  document.querySelector('header h1').after(caption);
}
populateCourses();
load();
