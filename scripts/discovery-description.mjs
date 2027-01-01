export function looksGarbled(s) {
  if (!s || typeof s !== "string") return false;
  if (/[\uE000-\uF8FF]/.test(s)) return true;
  const q = (s.match(/\?/g) || []).length;
  const compact = s.replace(/\s/g, "");
  if (q >= 6 && compact && q * 2 >= compact.length) return true;
  if (/鎷栧|鏂囦欢|锛氳|鍏ユ|閫侊|顤傞|癁缁|銆侱/.test(s)) return true;
  return false;
}

function pickDescription(pkgDesc, repoDesc) {
  const a = String(pkgDesc || "").trim();
  const b = String(repoDesc || "").trim();
  if (a && !looksGarbled(a)) return a;
  if (b && !looksGarbled(b)) return b;
  return a || b;
}

export function pluginDescription(pkg, repoDesc) {
  const fallback = pickDescription(pkg?.description, repoDesc);
  const summary = pkg?.dsh?.catalog?.summary;
  function read(value) {
    return typeof value === "string" && !looksGarbled(value) ? value.trim() : "";
  }
  const zh = read(summary?.zh);
  const en = read(summary?.en);
  return { zh: zh || fallback || en, en: en || fallback || zh };
}

// Older discovery runs copied one string into both languages. Only upgrade
// exact matches that retain that text in one locale. Preserve editorial copy.
export function localizedDescription(stored, live) {
  const old = stored.description;
  const next = live.description;
  if (stored.source !== "discovered" || stored.id !== live.id) return old;
  if (!old?.zh || old.zh !== old.en || !next?.zh || !next.en || next.zh === next.en) return old;
  return old.zh === next.zh || old.en === next.en ? next : old;
}
