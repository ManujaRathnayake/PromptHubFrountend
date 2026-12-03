export const PLATFORM = {
  facebook: { label: 'Facebook', mark: 'f' },
  youtube: { label: 'YouTube', mark: '▶' },
  other: { label: 'Other', mark: '•' },
};
export const plat = (p) => (PLATFORM[p] ? p : 'other');

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const fmtDate = (s) => {
  if (!s) return '';
  const [y, m, d] = String(s).split('-').map(Number);
  if (!y) return '';
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

export const fmtShort = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '';

export const safeLink = (url) => (typeof url === 'string' && /^https?:\/\//i.test(url) ? url : '');

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
