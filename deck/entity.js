// Only an explicitly tagged link can supply a company. Never read a form field
// to make a tag. Treat display names as untrusted, even on a recognised host.
const hosts = new Set(['https://grantcalc.vercel.app', 'https://ryanvi.vercel.app']);

export function shareOrigin(origin) {
  return hosts.has(origin) ? origin : 'https://grantcalc.vercel.app';
}

export function companyName(value) {
  if (typeof value !== 'string' || value.length > 256) return '';
  const name = value.normalize('NFKC').replace(/\p{Zs}+/gu, ' ').replace(/^ | $/g, '');
  if (Array.from(name).length > 65 || !/\p{L}/u.test(name)) return '';
  // Allow typical corporate punctuation. Reject markup, controls, addresses,
  // URLs, phone-like digit counts and strings posing as contact instructions.
  if (!/^[\p{L}\p{M}0-9 &'’(),.+\-]+$/u.test(name)) return '';
  if ((name.match(/[0-9]/g) || []).length >= 7 || /\+\s*\d/.test(name)) return '';
  if (/\b(?:www|https?|mailto|javascript|tel|sms|whatsapp)\b/i.test(name)) return '';
  if (/\.[\p{L}]{2,}(?:\b|$)|\b(?:at|dot)\b.*\bdot\b/iu.test(name)) return '';
  return name;
}

export function readTag(hash) {
  const params = new URLSearchParams(hash.slice(1));
  const values = params.getAll('entity');
  const name = values.length === 1 ? companyName(values[0]) : '';
  params.delete('entity');
  return { name, rejected: values.length > 0 && !name, params };
}

// The caller supplies only regenerated, allowlisted scenario values.
export function taggedHash(company, scenario = '') {
  const params = new URLSearchParams();
  const name = companyName(company);
  if (name) params.set('entity', name);
  for (const [key, value] of new URLSearchParams(scenario.replace(/^#/, ''))) {
    if (/^(?:p[234]\.)?(?:course|subsidy|sfec|local|foreign|citizens40)$|^(?:balance|foreignHidden)$/.test(key)) {
      params.set(key, value);
    }
  }
  return params.size ? '#' + params : '';
}
