"use strict";
/* ==========================================================================
   نور — تطبيق إسلامي
   المحتوى: القرآن والتفسير الميسر من QuranEnc، الأحاديث وشروحها من HadeethEnc
   ========================================================================== */

const el = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem("nur:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("nur:" + k, JSON.stringify(v)); } catch (e) {} }
};
const mem = new Map();
async function getJSON(p) {
  if (mem.has(p)) return mem.get(p);
  const r = await fetch(p);
  if (!r.ok) throw new Error("تعذر تحميل " + p);
  const j = await r.json();
  mem.set(p, j);
  return j;
}

/* ------------------------------ icons ------------------------------ */
const I = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.6V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19a1 1 0 0 1 1 1v14"/><path d="M4 5.5V19a2 2 0 0 0 2 2h14"/><path d="M8 3v14"/><path d="M20 18H6"/>',
  hadith: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M8 20a3 3 0 0 1 0-6h11"/><path d="M9 8h6M9 11.5h4"/>',
  beads: '<circle cx="12" cy="5" r="1.7"/><circle cx="18" cy="8.5" r="1.7"/><circle cx="19" cy="15.5" r="1.7"/><circle cx="12" cy="19" r="1.7"/><circle cx="5" cy="15.5" r="1.7"/><circle cx="6" cy="8.5" r="1.7"/>',
  mosque: '<path d="M4 20v-7a8 8 0 0 1 16 0v7"/><path d="M12 5V3"/><path d="M9.5 20v-3.5a2.5 2.5 0 0 1 5 0V20"/><path d="M3 20h18"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5.5-5.5 2 2-5.5z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  back: '<path d="M9 6l6 6-6 6"/>',
  chev: '<path d="M15 6l-6 6 6 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.3M8.2 13.2l7.6 4.3"/>',
  mark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  pin: '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  fajr: '<path d="M12 3v3M4.5 7.5 6 9M19.5 7.5 18 9M3 17h18M7 17a5 5 0 0 1 10 0"/><path d="M2 21h20"/>',
  sunrise: '<path d="M12 4v4M5.6 8.6 7 10M18.4 8.6 17 10M3 17h18M7 17a5 5 0 0 1 10 0M2 21h20"/>',
  dhuhr: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
  asr: '<circle cx="12" cy="13" r="4"/><path d="M12 3v2M4 21h16M6 5l1.4 1.4M18 5l-1.4 1.4M2 13h2M20 13h2"/>',
  maghrib: '<path d="M12 20v-4M5.6 15.4 7 14M18.4 15.4 17 14M3 20h18M7 20a5 5 0 0 1 10 0"/><path d="M2 4h20"/>',
  isha: '<path d="M20 15.5A7.5 7.5 0 0 1 10.5 6 7.5 7.5 0 1 0 20 15.5z"/><path d="M17 3.5 17.6 5l1.5.6-1.5.6L17 7.7l-.6-1.5-1.5-.6 1.5-.6z"/>',
  reset: '<path d="M4 10a8 8 0 1 1 2.3 6.3"/><path d="M4 4v6h6"/>'
};
const svg = (name, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"' + (w ? ' width="' + w + '" height="' + w + '"' : "") + ">" + (I[name] || "") + "</svg>";

/* ------------------------------ settings ------------------------------ */
const S = {
  theme: store.get("theme", "system"),
  city: store.get("city", "alex"),
  method: store.get("method", "egypt"),
  fs: store.get("fs", 26),
  hijriAdj: store.get("hijriAdj", 0),
  minAdj: store.get("minAdj", 0),
  lastRead: store.get("lastRead", null),
  marks: store.get("marks", []),
  tasbih: store.get("tasbih", { count: 0, total: 0, target: 33 }),
  adhkar: store.get("adhkar", {}),
  quranMode: store.get("quranMode", "tafsir")
};
const save = (k) => store.set(k, S[k]);

/* ------------------------------ cities ------------------------------ */
const CITIES = [
  { id: "alex", name: "الإسكندرية", lat: 31.2001, lng: 29.9187, tz: "Africa/Cairo" },
  { id: "cairo", name: "القاهرة", lat: 30.0444, lng: 31.2357, tz: "Africa/Cairo" },
  { id: "giza", name: "الجيزة", lat: 30.0131, lng: 31.2089, tz: "Africa/Cairo" },
  { id: "tanta", name: "طنطا", lat: 30.7865, lng: 31.0004, tz: "Africa/Cairo" },
  { id: "mansoura", name: "المنصورة", lat: 31.0409, lng: 31.3785, tz: "Africa/Cairo" },
  { id: "portsaid", name: "بورسعيد", lat: 31.2653, lng: 32.3019, tz: "Africa/Cairo" },
  { id: "suez", name: "السويس", lat: 29.9668, lng: 32.5498, tz: "Africa/Cairo" },
  { id: "ismailia", name: "الإسماعيلية", lat: 30.5965, lng: 32.2715, tz: "Africa/Cairo" },
  { id: "damietta", name: "دمياط", lat: 31.4165, lng: 31.8133, tz: "Africa/Cairo" },
  { id: "zagazig", name: "الزقازيق", lat: 30.5877, lng: 31.502, tz: "Africa/Cairo" },
  { id: "fayoum", name: "الفيوم", lat: 29.3084, lng: 30.8428, tz: "Africa/Cairo" },
  { id: "benisuef", name: "بني سويف", lat: 29.0661, lng: 31.0994, tz: "Africa/Cairo" },
  { id: "minya", name: "المنيا", lat: 28.0871, lng: 30.7618, tz: "Africa/Cairo" },
  { id: "asyut", name: "أسيوط", lat: 27.1809, lng: 31.1837, tz: "Africa/Cairo" },
  { id: "sohag", name: "سوهاج", lat: 26.5591, lng: 31.6957, tz: "Africa/Cairo" },
  { id: "qena", name: "قنا", lat: 26.1551, lng: 32.716, tz: "Africa/Cairo" },
  { id: "luxor", name: "الأقصر", lat: 25.6872, lng: 32.6396, tz: "Africa/Cairo" },
  { id: "aswan", name: "أسوان", lat: 24.0889, lng: 32.8998, tz: "Africa/Cairo" },
  { id: "hurghada", name: "الغردقة", lat: 27.2579, lng: 33.8116, tz: "Africa/Cairo" },
  { id: "sharm", name: "شرم الشيخ", lat: 27.9158, lng: 34.33, tz: "Africa/Cairo" },
  { id: "matruh", name: "مرسى مطروح", lat: 31.3543, lng: 27.2373, tz: "Africa/Cairo" },
  { id: "makkah", name: "مكة المكرمة", lat: 21.4225, lng: 39.8262, tz: "Asia/Riyadh" },
  { id: "madinah", name: "المدينة المنورة", lat: 24.4672, lng: 39.6111, tz: "Asia/Riyadh" },
  { id: "riyadh", name: "الرياض", lat: 24.7136, lng: 46.6753, tz: "Asia/Riyadh" },
  { id: "jeddah", name: "جدة", lat: 21.4858, lng: 39.1925, tz: "Asia/Riyadh" },
  { id: "dammam", name: "الدمام", lat: 26.4207, lng: 50.0888, tz: "Asia/Riyadh" },
  { id: "dubai", name: "دبي", lat: 25.2048, lng: 55.2708, tz: "Asia/Dubai" },
  { id: "abudhabi", name: "أبوظبي", lat: 24.4539, lng: 54.3773, tz: "Asia/Dubai" },
  { id: "doha", name: "الدوحة", lat: 25.2854, lng: 51.531, tz: "Asia/Qatar" },
  { id: "kuwait", name: "الكويت", lat: 29.3759, lng: 47.9774, tz: "Asia/Kuwait" },
  { id: "manama", name: "المنامة", lat: 26.2285, lng: 50.586, tz: "Asia/Bahrain" },
  { id: "muscat", name: "مسقط", lat: 23.588, lng: 58.3829, tz: "Asia/Muscat" },
  { id: "amman", name: "عمّان", lat: 31.9454, lng: 35.9284, tz: "Asia/Amman" },
  { id: "beirut", name: "بيروت", lat: 33.8938, lng: 35.5018, tz: "Asia/Beirut" },
  { id: "damascus", name: "دمشق", lat: 33.5138, lng: 36.2765, tz: "Asia/Damascus" },
  { id: "baghdad", name: "بغداد", lat: 33.3152, lng: 44.3661, tz: "Asia/Baghdad" },
  { id: "khartoum", name: "الخرطوم", lat: 15.5007, lng: 32.5599, tz: "Africa/Khartoum" },
  { id: "tripoli", name: "طرابلس", lat: 32.8872, lng: 13.1913, tz: "Africa/Tripoli" },
  { id: "tunis", name: "تونس", lat: 36.8065, lng: 10.1815, tz: "Africa/Tunis" },
  { id: "algiers", name: "الجزائر", lat: 36.7538, lng: 3.0588, tz: "Africa/Algiers" },
  { id: "rabat", name: "الرباط", lat: 34.0209, lng: -6.8416, tz: "Africa/Casablanca" },
  { id: "casablanca", name: "الدار البيضاء", lat: 33.5731, lng: -7.5898, tz: "Africa/Casablanca" },
  { id: "istanbul", name: "إستانبول", lat: 41.0082, lng: 28.9784, tz: "Europe/Istanbul" },
  { id: "london", name: "لندن", lat: 51.5074, lng: -0.1278, tz: "Europe/London" },
  { id: "paris", name: "باريس", lat: 48.8566, lng: 2.3522, tz: "Europe/Paris" },
  { id: "berlin", name: "برلين", lat: 52.52, lng: 13.405, tz: "Europe/Berlin" },
  { id: "stockholm", name: "ستوكهولم", lat: 59.3293, lng: 18.0686, tz: "Europe/Stockholm" },
  { id: "newyork", name: "نيويورك", lat: 40.7128, lng: -74.006, tz: "America/New_York" },
  { id: "toronto", name: "تورونتو", lat: 43.6532, lng: -79.3832, tz: "America/Toronto" },
  { id: "sydney", name: "سيدني", lat: -33.8688, lng: 151.2093, tz: "Australia/Sydney" },
  { id: "kualalumpur", name: "كوالالمبور", lat: 3.139, lng: 101.6869, tz: "Asia/Kuala_Lumpur" },
  { id: "jakarta", name: "جاكرتا", lat: -6.2088, lng: 106.8456, tz: "Asia/Jakarta" },
  { id: "karachi", name: "كراتشي", lat: 24.8607, lng: 67.0011, tz: "Asia/Karachi" },
  { id: "delhi", name: "دلهي", lat: 28.6139, lng: 77.209, tz: "Asia/Kolkata" },
  { id: "dhaka", name: "دكا", lat: 23.8103, lng: 90.4125, tz: "Asia/Dhaka" }
];
const METHODS = [
  { id: "egypt", name: "الهيئة المصرية العامة للمساحة", fajr: 19.5, isha: 17.5 },
  { id: "mwl", name: "رابطة العالم الإسلامي", fajr: 18, isha: 17 },
  { id: "umm", name: "أم القرى (مكة)", fajr: 18.5, ishaMinutes: 90 },
  { id: "karachi", name: "جامعة العلوم الإسلامية بكراتشي", fajr: 18, isha: 18 },
  { id: "isna", name: "أمريكا الشمالية (ISNA)", fajr: 15, isha: 15 },
  { id: "dubai", name: "الإمارات (دبي)", fajr: 18.2, isha: 18.2 }
];
const city = () => CITIES.find((c) => c.id === S.city) || CITIES[0];
const method = () => METHODS.find((m) => m.id === S.method) || METHODS[0];

/* ------------------------------ prayer maths ------------------------------ */
const rad = (d) => (d * Math.PI) / 180;
const dsin = (d) => Math.sin(rad(d)), dcos = (d) => Math.cos(rad(d)), dtan = (d) => Math.tan(rad(d));
const dasin = (x) => (Math.asin(x) * 180) / Math.PI, dacos = (x) => (Math.acos(x) * 180) / Math.PI;
const datan2 = (y, x) => (Math.atan2(y, x) * 180) / Math.PI;
const dacot = (x) => (Math.atan(1 / x) * 180) / Math.PI;
const fixAngle = (a) => { a -= 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; };
const fixHour = (a) => { a -= 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; };

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}
function sunPos(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = datan2(dcos(e) * dsin(L), dcos(L)) / 15;
  return { decl: dasin(dsin(e) * dsin(L)), eqt: q / 15 - fixHour(RA) };
}
const midDay = (jd) => fixHour(12 - sunPos(jd).eqt);
function angleTime(angle, jd, dir, lat) {
  const decl = sunPos(jd).decl, noon = midDay(jd);
  const cosv = (-dsin(angle) - dsin(decl) * dsin(lat)) / (dcos(decl) * dcos(lat));
  if (cosv > 1 || cosv < -1) return NaN;
  const t = (1 / 15) * dacos(cosv);
  return noon + (dir === "ccw" ? -t : t);
}
function asrTime(factor, jd, lat) {
  const decl = sunPos(jd).decl;
  return angleTime(-dacot(factor + dtan(Math.abs(lat - decl))), jd, "cw", lat);
}
function tzOffsetHours(zone, date) {
  try {
    const dtf = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const p = {};
    for (const x of dtf.formatToParts(date)) p[x.type] = x.value;
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second);
    return (asUTC - Math.floor(date.getTime() / 1000) * 1000) / 3600000;
  } catch (e) { return -date.getTimezoneOffset() / 60; }
}
function prayerTimes(c, m, date) {
  const lat = c.lat, lng = c.lng;
  const jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const t = {};
  t.fajr = angleTime(m.fajr, jd, "ccw", lat);
  t.sunrise = angleTime(0.833, jd, "ccw", lat);
  t.dhuhr = midDay(jd) + 2 / 60;
  t.asr = asrTime(1, jd, lat);
  t.maghrib = angleTime(0.833, jd, "cw", lat);
  t.isha = m.ishaMinutes ? t.maghrib + m.ishaMinutes / 60 : angleTime(m.isha, jd, "cw", lat);
  const off = tzOffsetHours(c.tz, new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12));
  const adj = (S.minAdj || 0) / 60;
  const out = {};
  for (const k in t) out[k] = isNaN(t[k]) ? NaN : fixHour(t[k] + off - lng / 15 + adj);
  return out;
}
const PNAMES = { fajr: "الفجر", sunrise: "الشروق", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };
const PORDER = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
function fmt(h) {
  if (isNaN(h)) return "—:—";
  const m = Math.round(h * 60), hh = Math.floor(m / 60) % 24, mm = m % 60;
  const s = hh < 12 ? "ص" : "م";
  let h12 = hh % 12; if (h12 === 0) h12 = 12;
  return h12 + ":" + (mm < 10 ? "0" : "") + mm + " " + s;
}
function nowHours(d) { return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
function nextPrayer(t, nh) {
  for (const k of PORDER) { if (k === "sunrise") continue; if (t[k] > nh) return { key: k, at: t[k] }; }
  return { key: "fajr", at: t.fajr + 24 };
}
function prevPrayer(t, nh) {
  let prev = null;
  for (const k of PORDER) { if (k === "sunrise") continue; if (t[k] <= nh) prev = { key: k, at: t[k] }; }
  if (!prev) prev = { key: "isha", at: (t.isha || 0) - 24 };
  return prev;
}

/* ------------------------------ hijri / dates ------------------------------ */
function hijriText(date) {
  const d = new Date(date.getTime() + (S.hijriAdj || 0) * 86400000);
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(d);
  } catch (e) { return ""; }
}
const gregText = (d) => new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" }).format(d);
function dayOfYear(d) { return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); }

/* ------------------------------ qibla ------------------------------ */
const KAABA = { lat: 21.4225, lng: 39.8262 };
function qiblaBearing(lat, lng) {
  const dL = rad(KAABA.lng - lng), p1 = rad(lat), p2 = rad(KAABA.lat);
  const b = datan2(Math.sin(dL), dcos(p1) * dtan(p2) - dsin(p1) * dcos(dL));
  return (b + 360) % 360;
}
function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371, dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

/* ------------------------------ ui bits ------------------------------ */
let toastT = null;
function toast(msg) {
  const t = el("toast");
  t.textContent = msg; t.className = "toast on";
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.className = "toast"; }, 1800);
}
function applyTheme() {
  const dark = S.theme === "dark" || (S.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  el("btn-theme").innerHTML = svg(dark ? "sun" : "moon");
  document.querySelector('meta[name="theme-color"]').setAttribute("content", dark ? "#08120f" : "#0d4632");
}
function applyFont() { document.documentElement.style.setProperty("--fs-quran", S.fs + "px"); }
function gradeBadge(g) {
  const t = (g || "").trim();
  let cls = "mid", label = t || "حديث";
  if (/^صحيح/.test(t)) cls = "ok";
  else if (/ضعيف/.test(t)) cls = "warn";
  if (t.length > 22) label = t.slice(0, 20) + "…";
  return '<span class="badge ' + cls + '">' + esc(label) + "</span>";
}
function openSheet(html) {
  el("sheet").innerHTML = '<div class="sheet-bg" id="sheetbg"><div class="sheet"><div class="grab"></div>' + html + "</div></div>";
  el("sheetbg").addEventListener("click", (e) => { if (e.target.id === "sheetbg") closeSheet(); });
}
function closeSheet() { el("sheet").innerHTML = ""; }
function copyText(txt, okMsg) {
  const done = () => toast(okMsg || "تم النسخ");
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, () => fallback());
  else fallback();
  function fallback() {
    const ta = document.createElement("textarea");
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { toast("تعذر النسخ"); }
    document.body.removeChild(ta);
  }
}
async function shareText(txt) {
  if (navigator.share) { try { await navigator.share({ text: txt }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  copyText(txt, "تم النسخ للمشاركة");
}

/* ==========================================================================
   data loaders
   ========================================================================== */
let _qi = null, _hi = null, _hc = null, _hs = null, _qs = null;
const quranIndex = async () => (_qi = _qi || getJSON("data/quran/index.json"));
const hadithIndex = async () => (_hi = _hi || getJSON("data/hadith/index.json"));
const hadithCats = async () => (_hc = _hc || getJSON("data/hadith/categories.json"));
const surahFile = (n) => getJSON("data/quran/s" + String(n).padStart(3, "0") + ".json");
const hadithChunk = (ch) => getJSON("data/hadith/chunk-" + ch + ".json");
let META = { q: null, h: null };
async function loadMeta() {
  try { META.q = await getJSON("data/quran/meta.json"); } catch (e) { META.q = {}; }
  try { META.h = await getJSON("data/hadith/meta.json"); } catch (e) { META.h = {}; }
}
function qCredit() {
  const m = META.q || {};
  return "المصدر: QuranEnc.com" + (m.title ? " — " + m.title : " — التفسير الميسر") + (m.version ? " · الإصدار " + m.version : "");
}
function hCredit() {
  const m = META.h || {};
  return "المصدر: HadeethEnc.com" + (m.date ? " · نسخة البيانات " + m.date : "");
}
const HAR = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
const norm = (s) => (s || "").replace(HAR, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
const mark = (n, a) => n + ":" + a;

/* ==========================================================================
   HOME
   ========================================================================== */
async function viewHome() {
  const c = city(), m = method(), now = new Date();
  const t = prayerTimes(c, m, now), nh = nowHours(now);
  const nx = nextPrayer(t, nh), pv = prevPrayer(t, nh);
  const span = Math.max(0.001, (nx.at > 24 ? nx.at - 24 : nx.at) - (pv.at < 0 ? pv.at + 24 : pv.at));
  const el2 = (nh - (pv.at < 0 ? pv.at + 24 : pv.at)) / span;
  const pct = Math.min(100, Math.max(0, Math.round(el2 * 100)));
  const C = 2 * Math.PI * 34;

  let v = "";
  v += '<div class="wrap"><div class="stack" style="padding-top:6px">';

  v += '<div class="hero"><div class="pattern">' + patternSvg() + "</div>" +
    '<div class="row"><div><div class="lbl">الصلاة القادمة</div><div class="nm">' + PNAMES[nx.key] + "</div>" +
    '<div class="tm">' + fmt(nx.at > 24 ? nx.at - 24 : nx.at) + "</div>" +
    '<div class="cd">' + svg("clock", 13) + "<span>بعد <b id='cd'>—</b></span></div></div>" +
    '<div style="display:grid;justify-items:end;gap:10px">' +
    '<button class="city" id="btn-city">' + svg("pin", 12) + esc(c.name) + "</button>" +
    '<div class="ring"><svg width="78" height="78" viewBox="0 0 78 78">' +
    '<circle cx="39" cy="39" r="34" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="5"/>' +
    '<circle cx="39" cy="39" r="34" fill="none" stroke="#f4e3bf" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"/>' +
    "</svg><div class='pct'>" + pct + "%</div></div></div></div></div>";

  v += '<div class="tiles">' +
    tile("#/quran", "book", "المصحف") + tile("#/hadith", "hadith", "الحديث") +
    tile("#/adhkar", "beads", "الأذكار") + tile("#/qibla", "compass", "القبلة") + "</div>";

  const lr = S.lastRead;
  if (lr) {
    v += '<a class="card pad" href="#/quran/' + lr.n + "/" + lr.a + '" style="text-decoration:none;display:flex;align-items:center;gap:12px">' +
      '<div class="numbadge" style="background:var(--gold-soft);color:var(--gold)">' + svg("book", 18) + "</div>" +
      '<div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:600">متابعة القراءة</div>' +
      '<div class="note" style="margin-top:2px">سورة ' + esc((await quranIndex())[lr.n - 1].name) + " · الآية " + lr.a + "</div></div>" +
      '<span class="chev">' + svg("chev", 14) + "</span></a>";
  }

  v += '<div id="daily-ayah"><div class="card pad"><div class="skel" style="width:40%"></div><div class="skel" style="width:100%;margin-top:10px"></div><div class="skel" style="width:88%;margin-top:8px"></div></div></div>';
  v += '<div id="daily-hadith"></div>';

  v += '<div class="card"><div class="ptime"><div class="ic">' + svg("mosque", 16) + '</div><div class="nm" style="font-weight:600">مواقيت اليوم</div><div class="end">' + esc(c.name) + "</div></div>";
  for (const k of PORDER) {
    const isNext = k === nx.key, past = t[k] <= nh;
    v += '<div class="ptime ' + (isNext ? "next" : past ? "past" : "") + '"><div class="ic">' + svg(k, 16) + "</div>" +
      '<div class="nm">' + PNAMES[k] + "</div><div class='vl'>" + fmt(t[k]) + "</div></div>";
  }
  v += "</div>";
  v += '<div class="foot">' + esc(hijriText(now)) + " · " + esc(gregText(now)) +
    '<br>المواقيت محسوبة فلكيًا داخل التطبيق من إحداثيات المدينة. راجع تقويم مسجدك.</div>';
  v += "</div></div>";
  return v;
}
const tile = (href, icon, label) => '<a class="tile" href="' + href + '"><div class="ic">' + svg(icon, 18) + "</div><span>" + label + "</span></a>";
function patternSvg() {
  return '<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="p" width="46" height="46" patternUnits="userSpaceOnUse">' +
    '<g fill="none" stroke="#ffffff" stroke-width="1"><path d="M23 2 44 23 23 44 2 23Z"/><circle cx="23" cy="23" r="7"/></g></pattern></defs>' +
    '<rect width="100%" height="100%" fill="url(#p)"/></svg>';
}
async function fillDaily() {
  const doy = dayOfYear(new Date());
  try {
    const daily = await getJSON("data/quran/daily.json");
    const d = daily[doy % daily.length];
    el("daily-ayah").innerHTML = '<div class="card"><div class="card-title" style="padding:14px 16px 0"><h2>آية اليوم</h2>' +
      '<a class="more" href="#/quran/' + d.n + "/" + d.a + '">التفسير كاملًا ›</a></div>' +
      '<div class="ayah" style="border-bottom:0;cursor:pointer" data-go="#/quran/' + d.n + "/" + d.a + '">' + esc(d.t) +
      '<span class="num">' + d.a + "</span></div>" +
      '<div class="tafsir" style="border-top:1px solid var(--line)"><div class="ttl">التفسير الميسر</div>' + esc(d.f) + "</div>" +
      '<div class="src" style="padding:10px 16px 14px;display:block">سورة ' + esc(d.name) + " · " + qCredit() + "</div></div>";
  } catch (e) { el("daily-ayah").innerHTML = ""; }

  try {
    const hi = await hadithIndex();
    const h = hi[(doy * 7) % hi.length];
    el("daily-hadith").innerHTML = '<div class="card pad"><div class="card-title"><h2>حديث اليوم</h2><a class="more" href="#/hadith/h/' + h.id + '">اقرأ ›</a></div>' +
      '<div class="htext" style="font-size:19px">' + esc(h.t) + "</div>" +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:12px">' + gradeBadge(h.g) + '</div>' +
      '<div class="src" style="margin-top:10px;display:block">' + hCredit() + "</div></div>";
  } catch (e) { el("daily-hadith").innerHTML = ""; }
}
function tickHome() {
  const cd = el("cd");
  if (!cd) return false;
  const now = new Date(), t = prayerTimes(city(), method(), now), nh = nowHours(now);
  const nx = nextPrayer(t, nh);
  let secs = Math.round(((nx.at > 24 ? nx.at - 24 : nx.at) - nh) * 3600);
  if (secs < 0) secs += 86400;
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
  cd.textContent = (h > 0 ? h + " س " : "") + m + " د " + (s < 10 ? "0" : "") + s + " ث";
  return true;
}

/* ==========================================================================
   QURAN
   ========================================================================== */
async function viewQuranList() {
  const idx = await quranIndex();
  const lr = S.lastRead;
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<a class="search" href="#/quran/search" style="text-decoration:none">' + svg("search") + '<span style="color:var(--muted);font-size:14px">ابحث في آيات القرآن</span></a>';
  if (lr) {
    const s = idx[lr.n - 1];
    v += '<a class="card pad" href="#/quran/' + lr.n + "/" + lr.a + '" style="text-decoration:none;display:flex;align-items:center;gap:12px">' +
      '<div class="numbadge" style="background:var(--gold-soft);color:var(--gold)">' + svg("book", 18) + "</div>" +
      '<div style="flex:1"><div style="font-size:14px;font-weight:600">متابعة القراءة</div><div class="note">سورة ' + esc(s.name) + " · الآية " + lr.a + "</div></div>" +
      '<span class="chev">' + svg("chev", 14) + "</span></a>";
  }
  v += '<div class="card"><div class="ptime"><div class="ic">' + svg("book", 16) + '</div><div class="nm" style="font-weight:600">المصحف</div><div class="end">' + idx.length + " سورة</div></div>";
  v += idx.map((s) =>
    '<a class="row" href="#/quran/' + s.n + '"><div class="lead"><div class="numbadge">' + s.n + "</div></div>" +
    '<div class="txt"><div class="t" style="font-family:var(--hadith);font-size:19px">سورة ' + esc(s.name) + "</div>" +
    '<div class="s">' + s.ayat + " آية · التفسير الميسر</div></div>" +
    (S.marks.some((x) => x.split(":")[0] == s.n) ? '<span style="color:var(--gold)">' + svg("mark", 15) + "</span>" : "") +
    '<span class="chev">' + svg("chev", 14) + "</span></a>").join("");
  v += "</div>";
  v += '<div class="src" style="padding:0 4px 20px;display:block">' + qCredit() + ' — <a href="#/sources">المصادر والحقوق</a></div>';
  v += "</div></div>";
  return v;
}
async function viewReader(n, a) {
  n = Math.max(1, Math.min(114, parseInt(n, 10) || 1));
  const [f, idx] = await Promise.all([surahFile(n), quranIndex()]);
  const sura = idx[n - 1];
  if (!S.lastRead || S.lastRead.n !== n) { S.lastRead = { n: n, a: a || 1 }; save("lastRead"); }
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<div class="card pad" style="text-align:center;background:linear-gradient(160deg,var(--surface),var(--surface-2))">' +
    '<div style="font-family:var(--hadith);font-size:27px;font-weight:700">سورة ' + esc(sura.name) + "</div>" +
    '<div class="note" style="margin-top:4px">' + sura.ayat + " آية · التفسير الميسر</div></div>";
  v += '<div class="card">';
  for (const ay of f.ayat) {
    const m = S.marks.includes(mark(n, ay.a));
    v += '<div class="ayah' + (String(ay.a) === String(a) ? " on" : "") + '" data-a="' + ay.a + '">' + esc(ay.t) +
      '<span class="num">' + ay.a + "</span></div>";
    v += '<div class="tafsir hidden" id="tf-' + ay.a + '"><div class="ttl">التفسير الميسر</div>' + esc(ay.f) +
      '<div class="acts"><button class="chip-act" data-copy="' + ay.a + '">' + svg("copy", 13) + "نسخ</button>" +
      '<button class="chip-act" data-share="' + ay.a + '">' + svg("share", 13) + "مشاركة</button>" +
      '<button class="chip-act" data-mark="' + ay.a + '">' + svg("mark", 13) + (m ? "إزالة العلامة" : "علامة") + "</button></div></div>";
  }
  v += "</div>";
  v += '<div style="display:flex;gap:10px">' +
    (n > 1 ? '<a class="btn soft" style="flex:1" href="#/quran/' + (n - 1) + '">' + svg("back", 15) + " " + esc(idx[n - 2].name) + "</a>" : "") +
    (n < 114 ? '<a class="btn soft" style="flex:1" href="#/quran/' + (n + 1) + '">' + esc(idx[n].name) + " " + svg("chev", 15) + "</a>" : "") + "</div>";
  v += '<div class="src" style="padding:0 4px 20px;display:block">' + qCredit() + ' — مجمع الملك فهد لطباعة المصحف الشريف. <a href="#/sources">المصادر</a></div>';
  v += "</div></div>";
  return v;
}
function readerActions(n, f) {
  document.querySelectorAll(".ayah").forEach((node) => {
    node.addEventListener("click", () => {
      const a = node.dataset.a;
      const tf = el("tf-" + a);
      if (!tf) return;
      tf.classList.toggle("hidden");
      node.classList.toggle("on", !tf.classList.contains("hidden"));
      const ay = f.ayat.find((x) => String(x.a) === a);
      if (ay && !tf.classList.contains("hidden")) { S.lastRead = { n: n, a: ay.a }; save("lastRead"); }
    });
  });
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const ay = f.ayat.find((x) => String(x.a) === b.dataset.copy);
    copyText("﴿" + ay.t + "﴾\n[سورة " + f.name + ": " + ay.a + "]\n\n" + ay.f + "\n\n— QuranEnc");
  }));
  document.querySelectorAll("[data-share]").forEach((b) => b.addEventListener("click", () => {
    const ay = f.ayat.find((x) => String(x.a) === b.dataset.share);
    shareText("﴿" + ay.t + "﴾\n[سورة " + f.name + ": " + ay.a + "]");
  }));
  document.querySelectorAll("[data-mark]").forEach((b) => b.addEventListener("click", () => {
    const k = mark(n, parseInt(b.dataset.mark, 10));
    const i = S.marks.indexOf(k);
    if (i >= 0) { S.marks.splice(i, 1); b.lastChild.textContent = "علامة"; toast("أُزيلت العلامة"); }
    else { S.marks.push(k); b.lastChild.textContent = "إزالة العلامة"; toast("حُفظت العلامة"); }
    save("marks");
  }));
}
async function viewQuranSearch(q) {
  return '<div class="wrap"><div class="stack" style="padding-top:6px">' +
    '<div class="search">' + svg("search") + '<input id="qs" type="search" value="' + esc(q || "") + '" placeholder="ابحث في آيات القرآن…" autocomplete="off" />' + "</div>" +
    '<div id="qres"><div class="note" style="padding:6px 4px">اكتب كلمة أو جزءًا من آية. البحث يتجاهل التشكيل.</div></div>' +
    "</div></div>";
}
async function runQuranSearch(q) {
  const box = el("qres");
  if (!q || norm(q).trim().length < 2) { box.innerHTML = '<div class="note" style="padding:6px 4px">اكتب كلمتين على الأقل.</div>'; return; }
  box.innerHTML = '<div class="spin"></div>';
  try {
    _qs = _qs || getJSON("data/quran/search.json");
    const idx = await quranIndex();
    const data = await _qs;
    const needle = norm(q).trim();
    const hits = [];
    for (const row of data) { if (row[2].includes(needle)) { hits.push(row); if (hits.length >= 60) break; } }
    if (!hits.length) { box.innerHTML = '<div class="card pad note">لا توجد نتائج مطابقة.</div>'; return; }
    box.innerHTML = '<div class="card">' + hits.map((h) => {
      const orig = h[3] || "";
      const snip = orig.length > 150 ? orig.slice(0, 150) + "…" : orig;
      return '<a class="row" href="#/quran/' + h[0] + "/" + h[1] + '"><div class="txt">' +
        '<div class="t" style="font-family:var(--quran);font-size:19px;white-space:normal;line-height:1.9">' + esc(snip) + "</div>" +
        '<div class="s">سورة ' + esc(idx[h[0] - 1].name) + " · الآية " + h[1] + "</div></div>" +
        '<span class="chev">' + svg("chev", 14) + "</span></a>";
    }).join("") + "</div>" + '<div class="note" style="padding:0 4px 8px">أول ' + hits.length + " نتيجة.</div>" +
      '<div class="src" style="padding:0 4px 16px;display:block">' + qCredit() + "</div>";
  } catch (e) { box.innerHTML = '<div class="card pad note">تعذر تحميل فهرس البحث.</div>'; }
}

/* ==========================================================================
   HADITH
   ========================================================================== */
function catKids(cats, id) { return cats.filter((c) => c.p === id); }
function descendants(cats, id) {
  const out = new Set([id]); const stack = [id];
  while (stack.length) { const cur = stack.pop(); for (const c of cats) if (c.p === cur) { out.add(c.id); stack.push(c.id); } }
  return out;
}
async function viewHadithRoots() {
  const cats = await hadithCats();
  const roots = cats.filter((c) => !c.p);
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<a class="search" href="#/hadith/search" style="text-decoration:none">' + svg("search") + '<span style="color:var(--muted);font-size:14px">ابحث في الأحاديث وشروحها</span></a>';
  v += '<div class="card"><div class="ptime"><div class="ic">' + svg("hadith", 16) + '</div><div class="nm" style="font-weight:600">الأبواب</div><div class="end">مشروحة ومحكّمة</div></div>';
  v += roots.map((r) =>
    '<a class="row" href="#/hadith/c/' + r.id + '"><div class="lead"><div class="numbadge">' + svg("hadith", 17) + "</div></div>" +
    '<div class="txt"><div class="t">' + esc(r.t) + '</div><div class="s">' + r.n + " حديثًا</div></div>" +
    '<span class="chev">' + svg("chev", 14) + "</span></a>").join("");
  v += "</div>";
  v += '<div class="src" style="padding:0 4px 20px;display:block">' + hCredit() + ' — <a href="#/sources">المصادر والحقوق</a></div>';
  v += "</div></div>";
  return v;
}
async function viewHadithCat(id) {
  const [cats, hi] = await Promise.all([hadithCats(), hadithIndex()]);
  id = parseInt(id, 10);
  const cat = cats.find((c) => c.id === id);
  if (!cat) return '<div class="wrap"><div class="card pad">القسم غير موجود.</div></div>';
  const kids = catKids(cats, id);
  const sub = descendants(cats, id);
  const list = hi.filter((h) => h.c.some((x) => sub.has(x)));
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<div class="card pad"><div style="font-size:16px;font-weight:600">' + esc(cat.t) + '</div><div class="note" style="margin-top:3px">' + list.length + " حديثًا في هذا القسم</div></div>";
  if (kids.length) {
    v += '<div class="card">' + kids.map((k) => {
      const cnt = hi.filter((h) => h.c.some((x) => descendants(cats, k.id).has(x))).length;
      return '<a class="row" href="#/hadith/c/' + k.id + '"><div class="txt"><div class="t">' + esc(k.t) + '</div><div class="s">' + cnt + " حديثًا</div></div>" +
        '<span class="chev">' + svg("chev", 14) + "</span></a>";
    }).join("") + "</div>";
  }
  v += '<div class="card" id="hlist">' + hadithRows(list.slice(0, 30)) + "</div>";
  if (list.length > 30) v += '<button class="btn soft wide" id="hmore" data-off="30" data-cat="' + id + '">عرض المزيد (' + (list.length - 30) + ")</button>";
  v += '<div class="src" style="padding:0 4px 20px;display:block">' + hCredit() + "</div>";
  v += "</div></div>";
  return v;
}
function hadithRows(list) {
  return list.map((h) =>
    '<a class="row" href="#/hadith/h/' + h.id + '"><div class="txt"><div class="t" style="font-family:var(--hadith);font-size:17px;white-space:normal;line-height:1.7">' + esc(h.t) + "</div>" +
    '<div class="s" style="margin-top:5px">' + esc((h.g || "").slice(0, 30)) + "</div></div>" + gradeBadge(h.g) + "</a>").join("");
}
async function viewHadithDetail(id) {
  const hi = await hadithIndex();
  const h = hi.find((x) => String(x.id) === String(id));
  if (!h) return '<div class="wrap"><div class="card pad">الحديث غير موجود.</div></div>';
  const chunk = await hadithChunk(h.ch);
  const rec = chunk[h.id] || chunk[String(h.id)];
  if (!rec) return '<div class="wrap"><div class="card pad">تعذر تحميل الحديث.</div></div>';
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<div class="card pad"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
    gradeBadge(rec.g) + (rec.at ? '<span class="badge mid">' + esc(rec.at) + "</span>" : "") + "</div>" +
    '<div class="htext">' + esc(rec.h) + "</div>" +
    '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">' +
    '<button class="chip-act" data-hcopy="' + h.id + '">' + svg("copy", 13) + "نسخ</button>" +
    '<button class="chip-act" data-hshare="' + h.id + '">' + svg("share", 13) + "مشاركة</button></div></div>";
  if (rec.e) v += '<div class="card pad"><div class="card-title"><h2>الشرح</h2></div><div class="expl">' + esc(rec.e) + "</div></div>";
  if (rec.hi && rec.hi.length) v += '<div class="card pad"><div class="card-title"><h2>من الفوائد</h2></div><ul class="hints">' + rec.hi.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul></div>";
  if (rec.w && rec.w.length) v += '<div class="card pad"><div class="card-title"><h2>معاني الكلمات</h2></div><div style="display:grid;gap:8px">' +
    rec.w.map((x) => '<div style="font-size:13.5px"><b style="color:var(--brand)">' + esc(x.word || "") + "</b> — " + esc((x.meaning || "").trim()) + "</div>").join("") + "</div></div>";
  if (rec.rf) v += '<div class="card pad"><div class="card-title"><h2>التخريج والمراجع</h2></div><div class="note" style="white-space:pre-line">' + esc(rec.rf) + "</div></div>";
  v += '<div class="src" style="padding:0 4px 20px;display:block">' + hCredit() + ' — <a href="https://hadeethenc.com/ar/browse/hadeeth/' + esc(h.id) + '" target="_blank" rel="noopener">صفحة الحديث في الموسوعة</a></div>';
  v += "</div></div>";
  return v;
}
async function viewHadithSearch(q) {
  return '<div class="wrap"><div class="stack" style="padding-top:6px">' +
    '<div class="search">' + svg("search") + '<input id="hs" type="search" value="' + esc(q || "") + '" placeholder="ابحث في نص الحديث أو عنوانه…" autocomplete="off" /></div>' +
    '<div id="hres"><div class="note" style="padding:6px 4px">البحث يشمل ٣٥٧٤ حديثًا ونصوصها. يتجاهل التشكيل.</div></div></div></div>';
}
async function runHadithSearch(q) {
  const box = el("hres");
  if (!q || norm(q).trim().length < 2) { box.innerHTML = '<div class="note" style="padding:6px 4px">اكتب كلمتين على الأقل.</div>'; return; }
  box.innerHTML = '<div class="spin"></div>';
  try {
    _hs = _hs || getJSON("data/hadith/search.json");
    const [data, hi] = await Promise.all([_hs, hadithIndex()]);
    const needle = norm(q).trim();
    const byId = new Map(hi.map((h) => [String(h.id), h]));
    const hits = [];
    for (const row of data) {
      const hitTitle = row[1].includes(needle), hitBody = row[2].includes(needle);
      if (hitTitle || hitBody) { hits.push({ row: row, h: byId.get(String(row[0])), title: hitTitle }); if (hits.length >= 60) break; }
    }
    if (!hits.length) { box.innerHTML = '<div class="card pad note">لا توجد نتائج مطابقة.</div>'; return; }
    box.innerHTML = '<div class="card">' + hits.map((x) => {
      const title = x.row[3] || "";
      return '<a class="row" href="#/hadith/h/' + x.row[0] + '"><div class="txt">' +
        '<div class="t" style="font-family:var(--hadith);font-size:17px;white-space:normal;line-height:1.7">' + esc(title) + "</div>" +
        '<div class="s">' + (x.title ? "تطابق في العنوان" : "تطابق في المتن") + " · " + esc((x.h && x.h.g ? x.h.g : "").slice(0, 24)) + "</div></div></a>";
    }).join("") + "</div>" + '<div class="note" style="padding:0 4px 8px">أول ' + hits.length + " نتيجة.</div>" +
      '<div class="src" style="padding:0 4px 16px;display:block">' + qCredit() + "</div>";
  } catch (e) { box.innerHTML = '<div class="card pad note">تعذر تحميل فهرس البحث.</div>'; }
}

/* ==========================================================================
   ADHKAR
   ========================================================================== */
const ADH_SECTIONS = [301, 302, 313, 308, 307, 303, 305, 306, 293];
async function viewAdhkar() {
  const [cats, hi] = await Promise.all([hadithCats(), hadithIndex()]);
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<div class="card pad" style="background:linear-gradient(160deg,var(--brand-soft),var(--surface))">' +
    '<div style="font-family:var(--quran);font-size:22px;line-height:1.9">فَاذْكُرُونِي أَذْكُرْكُمْ</div>' +
    '<div class="note" style="margin-top:2px">سورة البقرة · ١٥٢ · ' + qCredit() + '</div>' +
    '<div class="note" style="margin-top:8px">أذكار وأدعية من السنة، مع عدّاد لكل ذكر.</div></div>';
  v += '<div class="card">';
  for (const id of ADH_SECTIONS) {
    const c = cats.find((x) => x.id === id); if (!c) continue;
    const sub = descendants(cats, id);
    const cnt = hi.filter((h) => h.c.some((x) => sub.has(x))).length;
    v += '<a class="row" href="#/adhkar/' + id + '"><div class="lead"><div class="numbadge">' + svg("beads", 17) + "</div></div>" +
      '<div class="txt"><div class="t">' + esc(c.t) + '</div><div class="s">' + cnt + " ذكرًا</div></div>" +
      '<span class="chev">' + svg("chev", 14) + "</span></a>";
  }
  v += "</div>";
  v += '<a class="card pad" href="#/tasbih" style="text-decoration:none;display:flex;align-items:center;gap:12px">' +
    '<div class="numbadge">' + svg("beads", 18) + '</div><div style="flex:1"><div style="font-size:14px;font-weight:600">المسبحة</div><div class="note">عدّاد تسبيح بأهداف ٣٣ و٩٩ و١٠٠</div></div><span class="chev">' + svg("chev", 14) + "</span></a>";
  v += '<div class="src" style="padding:0 4px 20px;display:block">' + hCredit() + ' — <a href="#/sources">المصادر والحقوق</a></div>';
  v += "</div></div>";
  return v;
}
async function viewAdhkarSection(id) {
  const [cats, hi] = await Promise.all([hadithCats(), hadithIndex()]);
  id = parseInt(id, 10);
  const cat = cats.find((c) => c.id === id);
  const sub = descendants(cats, id);
  const list = hi.filter((h) => h.c.some((x) => sub.has(x))).slice(0, 40);
  const chunks = [...new Set(list.map((h) => h.ch))];
  let recs = {};
  for (const ch of chunks) { const c = await hadithChunk(ch); recs = Object.assign(recs, c); }
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<div class="card pad"><div style="font-size:16px;font-weight:600">' + esc(cat ? cat.t : "") + "</div>" +
    '<div class="note" style="margin-top:3px">اضغط العدّاد بعد كل مرة. المس زر ↺ لتصفير ذكر واحد.</div>' +
    '<button class="chip-act" id="adh-reset" data-cat="' + id + '" style="margin-top:10px">' + svg("reset", 13) + "تصفير القسم</button></div>";
  v += '<div class="card">';
  for (const h of list) {
    const rec = recs[h.id] || recs[String(h.id)]; if (!rec) continue;
    const n = S.adhkar[h.id] || 0;
    v += '<div class="dhikr"><div class="txt">' + esc(rec.h) + "</div>" +
      (rec.e ? '<div class="note" style="margin-top:8px">' + esc(rec.e.slice(0, 240)) + (rec.e.length > 240 ? "…" : "") + "</div>" : "") +
      '<div class="foot2"><span class="src">' + gradeBadge(rec.g) + "</span>" +
      '<span style="display:flex;gap:6px;align-items:center">' +
      '<button class="cnt-btn' + (n > 0 ? " done" : "") + '" data-dh="' + h.id + '">' + n + "</button>" +
      '<button class="iconbtn" data-dhreset="' + h.id + '" aria-label="تصفير" style="width:38px;height:38px">' + svg("reset", 15) + "</button>" +
      "</span></div></div>";
  }
  v += "</div>";
  v += '<div class="src" style="padding:0 4px 20px;display:block">' + hCredit() + "</div>";
  v += "</div></div>";
  return v;
}

/* ==========================================================================
   PRAYER / QIBLA / TASBIH
   ========================================================================== */
const segBar = (active) =>
  '<div class="seg">' +
  '<button data-go="#/prayer" class="' + (active === "prayer" ? "on" : "") + '">المواقيت</button>' +
  '<button data-go="#/qibla" class="' + (active === "qibla" ? "on" : "") + '">القبلة</button>' +
  '<button data-go="#/tasbih" class="' + (active === "tasbih" ? "on" : "") + '">التسبيح</button></div>';

async function viewPrayer() {
  const c = city(), m = method(), now = new Date();
  const t = prayerTimes(c, m, now), nh = nowHours(now);
  const nx = nextPrayer(t, nh);
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += segBar("prayer");
  v += '<div class="card"><div class="ptime"><div class="ic">' + svg("pin", 16) + '</div><div class="nm" style="font-weight:600">' + esc(c.name) + '</div><div class="end">' + esc(m.name) + "</div></div>";
  for (const k of PORDER) {
    const isNext = k === nx.key, past = t[k] <= nh;
    v += '<div class="ptime ' + (isNext ? "next" : past ? "past" : "") + '"><div class="ic">' + svg(k, 16) + "</div>" +
      '<div class="nm">' + PNAMES[k] + (k === "sunrise" ? ' <span class="note">(ليس صلاة)</span>' : "") + "</div>" +
      '<div class="vl">' + fmt(t[k]) + "</div></div>";
  }
  v += "</div>";
  v += '<div style="display:flex;gap:10px"><button class="btn wide" id="btn-city2">' + svg("pin", 15) + "المدينة</button>" +
    '<button class="btn wide" id="btn-method">' + svg("gear", 15) + "طريقة الحساب</button></div>";
  v += '<div class="card pad"><div class="card-title"><h2>التاريخ</h2></div>' +
    '<div style="display:flex;justify-content:space-between;font-size:14px"><span>هجري</span><span style="font-weight:600">' + esc(hijriText(now)) + "</span></div>" +
    '<div style="display:flex;justify-content:space-between;font-size:14px;margin-top:8px"><span>ميلادي</span><span style="font-weight:600">' + esc(gregText(now)) + "</span></div></div>";
  v += '<div class="note" style="padding:0 4px 20px">المواقيت محسوبة فلكيًا داخل التطبيق حسب طريقة ' + esc(m.name) + "، وتُضبط المنطقة الزمنية تلقائيًا بما فيها التوقيت الصيفي. يمكن ضبط فرق الدقائق من الإعدادات.</div>";
  v += "</div></div>";
  return v;
}
async function viewQibla() {
  const c = city();
  const b = qiblaBearing(c.lat, c.lng), d = distanceKm(c.lat, c.lng, KAABA.lat, KAABA.lng);
  let ticks = "";
  for (let a = 0; a < 360; a += 15) {
    const major = a % 90 === 0, mid = a % 45 === 0;
    ticks += '<line x1="120" y1="' + (major ? 16 : mid ? 19 : 22) + '" x2="120" y2="29" transform="rotate(' + a + ' 120 120)" ' +
      'stroke="' + (major ? "var(--brand)" : "var(--line)") + '" stroke-width="' + (major ? 2.2 : 1.2) + '" stroke-linecap="round"/>';
  }
  const lbl = (x, y, txt, cls) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (cls === "n" ? 15 : 12.5) + '" font-family="IBM Plex Sans Arabic,sans-serif" font-weight="' + (cls === "n" ? 700 : 500) + '" fill="' + (cls === "n" ? "var(--brand)" : "var(--muted)") + '">' + txt + "</text>";
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += segBar("qibla");
  v += '<div class="card pad"><div class="dial"><svg viewBox="0 0 240 240" id="dial">' +
    '<circle cx="120" cy="120" r="112" fill="var(--surface-2)" stroke="var(--line)"/>' +
    '<g id="rose">' + ticks +
    lbl(120, 46, "ش", "n") + lbl(200, 124, "شرق") + lbl(120, 208, "ج") + lbl(40, 124, "غرب") +
    '<g transform="rotate(' + b.toFixed(2) + ' 120 120)">' +
    '<polygon points="120,62 128,82 112,82" fill="var(--gold)"/>' +
    '<line x1="120" y1="78" x2="120" y2="120" stroke="var(--gold)" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="120" cy="120" r="6" fill="var(--brand)"/></g>' +
    '<circle cx="120" cy="120" r="5.5" fill="var(--ink)"/></g></svg></div>' +
    '<div class="bearing">' + b.toFixed(1) + '°<small>من الشمال الحقيقي، مع عقارب الساعة</small></div>' +
    '<div class="note" style="text-align:center;margin-top:8px">الكعبة على بعد ' + d.toLocaleString("en-US") + " كم من " + esc(c.name) + "</div>" +
    '<button class="btn wide" id="btn-compass" style="margin-top:14px">' + svg("compass", 15) + "استخدم بوصلة الهاتف</button>" +
    '<div class="note" id="compass-note" style="text-align:center;margin-top:8px"></div></div>';
  v += '<div class="card pad"><div class="card-title"><h2>كيف تستخدمها</h2></div>' +
    '<div class="expl">ضع الهاتف أفقيًا ثم أدر نفسك حتى يشير السهم الذهبي إلى الأمام. الدرجة أعلاه هي زاوية القبلة من الشمال الحقيقي، وتصلح مع بوصلة عادية إن لم يعمل حساس الهاتف.</div></div>';
  v += "</div></div>";
  return v;
}
async function viewTasbih() {
  const t = S.tasbih;
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += segBar("tasbih");
  v += '<div class="card pad" style="text-align:center;padding-bottom:22px">' +
    '<div class="note" style="margin:0 0 6px">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ</div>' +
    '<button class="tap" id="tap"><span><span class="c" id="tc">' + t.count + "</span><br><span style='opacity:.8;font-size:12px'>اضغط للتسبيح</span></span></button>" +
    '<div class="note" style="margin-top:14px">الهدف ' + t.target + " · الإجمالي " + t.total.toLocaleString("en-US") + "</div>" +
    '<div class="pills">' + [33, 99, 100, 1000].map((n) => '<button data-target="' + n + '" class="' + (t.target === n ? "on" : "") + '">' + n + "</button>").join("") + "</div>" +
    '<button class="btn ghost wide" id="reset" style="margin-top:14px">' + svg("reset", 15) + "تصفير العدّاد</button></div>";
  v += '<div class="note" style="padding:0 4px 20px">العدّاد محفوظ في هذا الجهاز. يهتز الهاتف عند الوصول للهدف إن كان يدعم الاهتزاز.</div>';
  v += "</div></div>";
  return v;
}

/* ==========================================================================
   SETTINGS / SOURCES
   ========================================================================== */
async function viewSettings() {
  const c = city(), m = method();
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<div class="card pad"><div class="card-title"><h2>المظهر</h2></div>' +
    '<div class="seg">' + [["light", "فاتح"], ["dark", "داكن"], ["system", "تلقائي"]].map(([k, l]) =>
      '<button data-theme-set="' + k + '" class="' + (S.theme === k ? "on" : "") + '">' + l + "</button>").join("") + "</div></div>";
  v += '<div class="card pad"><div class="card-title"><h2>حجم خط المصحف</h2><span class="note">' + S.fs + "px</span></div>" +
    '<input type="range" min="20" max="36" step="1" value="' + S.fs + '" id="fs" style="width:100%;accent-color:var(--brand)" />' +
    '<div style="font-family:var(--quran);font-size:' + S.fs + 'px;line-height:1.9;margin-top:8px">إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ</div></div>';
  v += '<div class="card pad"><div class="card-title"><h2>المدينة</h2></div>' +
    '<div class="field"><select id="set-city">' + CITIES.map((x) => '<option value="' + x.id + '"' + (x.id === c.id ? " selected" : "") + ">" + esc(x.name) + "</option>").join("") + "</select></div>" +
    '<button class="btn soft wide" id="btn-geo">' + svg("pin", 15) + "استخدم موقعي الحالي</button></div>";
  v += '<div class="card pad"><div class="card-title"><h2>طريقة الحساب</h2></div>' +
    '<div class="field"><select id="set-method">' + METHODS.map((x) => '<option value="' + x.id + '"' + (x.id === m.id ? " selected" : "") + ">" + esc(x.name) + "</option>").join("") + "</select></div>" +
    '<div class="field"><label>ضبط الدقائق لكل المواقيت (' + (S.minAdj > 0 ? "+" : "") + S.minAdj + ")</label>" +
    '<input type="range" min="-5" max="5" step="1" value="' + S.minAdj + '" id="minadj" style="width:100%;accent-color:var(--brand)" /></div>' +
    '<div class="field"><label>ضبط التاريخ الهجري (' + (S.hijriAdj > 0 ? "+" : "") + S.hijriAdj + " يوم)</label>" +
    '<input type="range" min="-2" max="2" step="1" value="' + S.hijriAdj + '" id="hadj" style="width:100%;accent-color:var(--brand)" /></div></div>';
  v += '<a class="card pad" href="#/sources" style="text-decoration:none;display:flex;align-items:center;gap:10px">' +
    '<div class="numbadge">' + svg("book", 17) + '</div><div style="flex:1"><div style="font-size:14px;font-weight:600">المصادر والحقوق</div><div class="note">QuranEnc · HadeethEnc · IslamHouse</div></div><span class="chev">' + svg("chev", 14) + "</span></a>";
  v += '<button class="btn wide" id="btn-reset-all" style="color:#a4402a">حذف بياناتي من هذا الجهاز</button>';
  v += '<div class="foot">نور — نسخة الويب من تطبيق إسلامي<br>لا يجمع التطبيق أي بيانات ولا يرسل شيئًا إلى أي خدمة.</div>';
  v += "</div></div>";
  return v;
}
async function viewSources() {
  const q = META.q || {}, h = META.h || {};
  const row = (title, body) => '<div class="row" style="cursor:default"><div class="txt"><div class="t">' + esc(title) +
    '</div><div class="s" style="white-space:normal;line-height:1.8">' + body + "</div></div></div>";
  let v = '<div class="wrap"><div class="stack" style="padding-top:6px">';
  v += '<div class="card pad"><div class="card-title"><h2>المصادر والحقوق</h2></div>' +
    '<div class="expl">كل نص في التطبيق مأخوذ من مصدره الرسمي كما نُشر، بلا تعديل ولا حذف. والمحتوى مجاني للمستخدم: لا يُباع ولا يُشترط له دفع.</div></div>';
  v += '<div class="card">';
  v += row("القرآن الكريم والتفسير",
    "الرسم العثماني مع <b>التفسير الميسر</b> الصادر عن مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة.<br>" +
    "الإصدار: <b>" + esc(q.version || "—") + "</b>" + (q.date ? " (" + esc(q.date) + ")" : "") + "<br>" +
    'المصدر: <a href="https://quranenc.com/ar/browse/arabic_moyassar" target="_blank" rel="noopener">QuranEnc.com</a> — موسوعة القرآن الكريم.');
  v += row("الأحاديث النبوية",
    "نص الحديث وشرحه وفوائده ومعاني كلماته ودرجته وتخريجه.<br>" +
    "نسخة البيانات: <b>" + esc(h.date || "—") + "</b><br>" +
    'المصدر: <a href="https://hadeethenc.com" target="_blank" rel="noopener">HadeethEnc.com</a> — موسوعة الأحاديث النبوية المترجمة.');
  v += row("الجهة المانحة",
    'المحتوى من الجمعية العلمية للعناية بلغات القرآن: <a href="https://islamhouse.com" target="_blank" rel="noopener">IslamHouse.com</a> ومنصة خدمات المطورين ' +
    '<a href="https://dev.islamiccontent.org" target="_blank" rel="noopener">islamiccontent.org</a>، متاح للمطورين مجانًا بشرط ذكر المصدر ورقم الإصدار، وهو ما يفعله التطبيق في كل شاشة يعرض فيها نصًا.');
  v += "</div>";
  v += '<div class="card pad"><div class="card-title"><h2>الالتزام بالشروط</h2></div>' +
    '<ul class="hints">' +
    "<li>النص يُعرض كما نُشر تمامًا، دون تغيير أو اختصار.</li>" +
    "<li>المحتوى مجاني للمستخدم ولا يُباع.</li>" +
    "<li>يُذكر اسم الترجمة ورقم إصدارها واسم المصدر عند كل موضع يُعرض فيه النص.</li>" +
    "<li>تُؤخذ أحدث نسخة من المصدر قبل كل إصدار من التطبيق.</li>" +
    "</ul></div>";
  v += '<div class="card pad"><div class="card-title"><h2>الإبلاغ عن خطأ</h2></div>' +
    '<div class="expl">أي خطأ في نص أو ترجمة يُبلَّغ عنه إلى الجهة المانحة على ' +
    '<a href="mailto:admin@islamhouse.com" style="color:var(--brand)">admin@islamhouse.com</a>، وكذلك عبر صفحات المصادر الرسمية، ليُصحَّح من المصدر ويُحدَّث التطبيق.</div></div>';
  v += '<div class="card pad"><div class="card-title"><h2>تنبيه</h2></div><div class="expl">المواقيت محسوبة فلكيًا داخل التطبيق، وقد تختلف دقيقة أو دقيقتين عن تقويم مسجدك؛ راجع مسجدك في الصلاة.</div></div>';
  v += '<div class="foot">QuranEnc.com · HadeethEnc.com · IslamHouse.com</div></div></div>';
  return v;
}

/* ==========================================================================
   NAV / ROUTER
   ========================================================================== */
const NAV = [
  { href: "#/", key: "home", label: "الرئيسية", icon: "home" },
  { href: "#/quran", key: "quran", label: "المصحف", icon: "book" },
  { href: "#/hadith", key: "hadith", label: "الحديث", icon: "hadith" },
  { href: "#/adhkar", key: "adhkar", label: "الأذكار", icon: "beads" },
  { href: "#/prayer", key: "prayer", label: "الصلاة", icon: "mosque" }
];
function buildNav(active) {
  el("navin").innerHTML = NAV.map((n) =>
    '<a href="' + n.href + '" class="' + (active === n.key ? "on" : "") + '"><span class="pill"></span>' + svg(n.icon) + "<span>" + n.label + "</span></a>").join("");
}
let tickTimer = null;
function clearTick() { if (tickTimer) { clearInterval(tickTimer); tickTimer = null; } }

function setTop(title, sub, back) {
  el("ttl").textContent = title;
  el("sub").textContent = sub || "";
  el("btn-back").classList.toggle("hidden", !back);
}
async function render() {
  const raw = (location.hash || "#/").replace(/^#/, "");
  const parts = raw.split("/").filter(Boolean);
  const view = el("view");
  clearTick();
  let html = "", navKey = "home", title = "نور", sub = "", back = false;
  try {
    if (!parts.length) { navKey = "home"; sub = hijriText(new Date()); html = await viewHome(); }
    else if (parts[0] === "quran") {
      navKey = "quran";
      if (parts[1] === "search") { title = "بحث في القرآن"; back = true; html = await viewQuranSearch(parts[2] ? decodeURIComponent(parts[2]) : ""); }
      else if (parts[1]) {
        const n = parseInt(parts[1], 10);
        title = "المصحف"; sub = "التفسير الميسر"; back = true;
        html = await viewReader(n, parts[2]);
      } else { title = "المصحف"; sub = "١١٤ سورة"; html = await viewQuranList(); }
    }
    else if (parts[0] === "hadith") {
      navKey = "hadith";
      if (parts[1] === "search") { title = "بحث في الحديث"; back = true; html = await viewHadithSearch(parts[2] ? decodeURIComponent(parts[2]) : ""); }
      else if (parts[1] === "c") { title = "الأحاديث"; back = true; html = await viewHadithCat(parts[2]); }
      else if (parts[1] === "h") { title = "حديث"; sub = "مشروح ومخرّج"; back = true; html = await viewHadithDetail(parts[2]); }
      else { title = "الحديث"; sub = "موسوعة الأحاديث"; html = await viewHadithRoots(); }
    }
    else if (parts[0] === "adhkar") {
      navKey = "adhkar";
      if (parts[1]) { title = "أذكار"; back = true; html = await viewAdhkarSection(parts[1]); }
      else { title = "الأذكار"; sub = "من السنة"; html = await viewAdhkar(); }
    }
    else if (parts[0] === "prayer") { navKey = "prayer"; title = "الصلاة"; sub = city().name; html = await viewPrayer(); }
    else if (parts[0] === "qibla") { navKey = "prayer"; title = "القبلة"; sub = city().name; html = await viewQibla(); }
    else if (parts[0] === "tasbih") { navKey = "adhkar"; title = "المسبحة"; sub = "تسبيح وعدّ"; html = await viewTasbih(); }
    else if (parts[0] === "settings") { title = "الإعدادات"; back = true; html = await viewSettings(); }
    else if (parts[0] === "sources") { title = "المصادر"; back = true; html = await viewSources(); }
    else { html = await viewHome(); }
  } catch (e) {
    html = '<div class="wrap" style="padding-top:20px"><div class="card pad"><div style="font-weight:600">تعذر تحميل الصفحة</div><div class="note" style="margin-top:6px">' + esc(e && e.message ? e.message : String(e)) + "</div></div></div>";
  }
  view.innerHTML = html;
  buildNav(navKey);
  setTop(title, sub, back);
  window.scrollTo(0, 0);

  /* per-view wiring */
  if (parts[0] === "quran" && parts[1] && parts[1] !== "search") {
    const n = parseInt(parts[1], 10);
    const f = await surahFile(n);
    readerActions(n, f);
    if (parts[2]) {
      const tf = el("tf-" + parts[2]);
      const node = document.querySelector('.ayah[data-a="' + parts[2] + '"]');
      if (tf && node) { tf.classList.remove("hidden"); node.classList.add("on"); }
      const jump = () => {
        const n2 = document.querySelector('.ayah[data-a="' + parts[2] + '"]');
        if (n2) n2.scrollIntoView({ block: "center" });
      };
      requestAnimationFrame(() => setTimeout(jump, 80));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(jump, 30));
    }
    clearTick();
    tickTimer = setInterval(() => {
      if (!document.querySelector(".ayah")) { clearTick(); }
    }, 5000);
  }
  if (!parts.length) {
    tickHome(); clearTick(); tickTimer = setInterval(tickHome, 1000);
    fillDaily();
  }
  if (parts[0] === "quran" && parts[1] === "search") {
    const inp = el("qs");
    if (inp) {
      inp.addEventListener("input", () => { clearTimeout(inp._t); inp._t = setTimeout(() => runQuranSearch(inp.value), 220); });
      if (inp.value.trim().length > 1) runQuranSearch(inp.value); else inp.focus();
    }
  }
  if (parts[0] === "hadith" && parts[1] === "search") {
    const inp = el("hs");
    if (inp) {
      inp.addEventListener("input", () => { clearTimeout(inp._t); inp._t = setTimeout(() => runHadithSearch(inp.value), 220); });
      if (inp.value.trim().length > 1) runHadithSearch(inp.value); else inp.focus();
    }
  }
  if (parts[0] === "hadith" && parts[1] === "h") wireHadithActions(parts[2]);
  if (parts[0] === "adhkar" && parts[1]) wireAdhkar();
  if (parts[0] === "tasbih") wireTasbih();
  if (parts[0] === "qibla") wireCompass();
  if (parts[0] === "prayer") { wireCitySheets(); }
  if (parts[0] === "settings") wireSettings();
}

/* ------------------------------ wiring ------------------------------ */
function wireHadithActions(id) {
  document.querySelectorAll("[data-hcopy]").forEach((b) => b.addEventListener("click", () => {
    const card = b.closest(".card");
    const txt = card.querySelector(".htext").textContent;
    copyText(txt + "\n\n— HadeethEnc");
  }));
  document.querySelectorAll("[data-hshare]").forEach((b) => b.addEventListener("click", () => {
    const card = b.closest(".card");
    shareText(card.querySelector(".htext").textContent + "\n— HadeethEnc");
  }));
}
function wireAdhkar() {
  document.querySelectorAll("[data-dh]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.dh;
    S.adhkar[id] = (S.adhkar[id] || 0) + 1;
    save("adhkar");
    b.textContent = S.adhkar[id];
    b.classList.add("done");
    if (navigator.vibrate) navigator.vibrate(10);
  }));
  document.querySelectorAll("[data-dhreset]").forEach((b) => b.addEventListener("click", () => {
    delete S.adhkar[b.dataset.dhreset]; save("adhkar");
    const c = document.querySelector('[data-dh="' + b.dataset.dhreset + '"]');
    if (c) { c.textContent = "0"; c.classList.remove("done"); }
  }));
  const rs = el("adh-reset");
  if (rs) rs.addEventListener("click", () => {
    document.querySelectorAll("[data-dh]").forEach((c) => {
      delete S.adhkar[c.dataset.dh]; c.textContent = "0"; c.classList.remove("done");
    });
    save("adhkar"); toast("تم تصفير القسم");
  });
}
function wireTasbih() {
  const t = S.tasbih;
  el("tap").addEventListener("click", () => {
    t.count++; t.total++;
    if (t.count >= t.target) {
      t.count = 0;
      if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
      toast("أتممت " + t.target + " تسبيحة");
      save("tasbih"); render(); return;
    }
    save("tasbih");
    const c = el("tc"); if (c) c.textContent = t.count;
    if (navigator.vibrate) navigator.vibrate(12);
  });
  document.querySelectorAll("[data-target]").forEach((b) => b.addEventListener("click", () => {
    t.target = parseInt(b.dataset.target, 10); t.count = 0; save("tasbih"); render();
  }));
  el("reset").addEventListener("click", () => { t.count = 0; save("tasbih"); render(); });
}
function wireCompass() {
  const btn = el("btn-compass"), note = el("compass-note");
  if (!btn) return;
  btn.addEventListener("click", () => {
    if (typeof DeviceOrientationEvent === "undefined") { note.textContent = "هذا الجهاز لا يوفّر بيانات بوصلة. استخدم الدرجة مع بوصلة عادية."; return; }
    const handler = (ev) => {
      let h = ev.webkitCompassHeading;
      if (h == null) { if (ev.alpha == null) return; h = 360 - ev.alpha; }
      const rose = el("rose");
      if (rose) rose.setAttribute("transform", "rotate(" + (-h).toFixed(1) + " 120 120)");
    };
    const start = () => { window.addEventListener("deviceorientation", handler); note.textContent = "البوصلة تعمل: وجّه أعلى الهاتف إلى الأمام."; };
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission().then((r) => { if (r === "granted") start(); else note.textContent = "لم يُسمح باستخدام البوصلة. استخدم الدرجة المكتوبة."; }).catch(() => { note.textContent = "لم يُسمح باستخدام البوصلة."; });
    } else start();
  });
}
function citySheet() {
  openSheet('<h3>المدينة</h3><div class="field"><select id="sheet-city">' +
    CITIES.map((x) => '<option value="' + x.id + '"' + (x.id === S.city ? " selected" : "") + ">" + esc(x.name) + "</option>").join("") +
    '</select></div><button class="btn soft wide" id="sheet-geo">' + svg("pin", 15) + 'استخدم موقعي الحالي</button><button class="btn wide" id="sheet-close" style="margin-top:10px">إغلاق</button>');
  el("sheet-city").addEventListener("change", (e) => { S.city = e.target.value; save("city"); closeSheet(); render(); });
  el("sheet-close").addEventListener("click", closeSheet);
  el("sheet-geo").addEventListener("click", () => geoLocate(true));
}
function methodSheet() {
  openSheet('<h3>طريقة الحساب</h3><div class="field"><select id="sheet-method">' +
    METHODS.map((x) => '<option value="' + x.id + '"' + (x.id === S.method ? " selected" : "") + ">" + esc(x.name) + "</option>").join("") +
    '</select></div><button class="btn wide" id="sheet-close">إغلاق</button>');
  el("sheet-method").addEventListener("change", (e) => { S.method = e.target.value; save("method"); closeSheet(); render(); });
  el("sheet-close").addEventListener("click", closeSheet);
}
function wireCitySheets() {
  const a = el("btn-city"), b = el("btn-city2"), m = el("btn-method");
  if (a) a.addEventListener("click", citySheet);
  if (b) b.addEventListener("click", citySheet);
  if (m) m.addEventListener("click", methodSheet);
}
function geoLocate(closeAfter) {
  if (!navigator.geolocation) { toast("المتصفح لا يدعم تحديد الموقع"); return; }
  toast("جارٍ تحديد موقعك…");
  navigator.geolocation.getCurrentPosition((pos) => {
    const lat = pos.coords.latitude, lng = pos.coords.longitude;
    let best = null, bd = 1e9;
    for (const c of CITIES) { const d = distanceKm(lat, lng, c.lat, c.lng); if (d < bd) { bd = d; best = c; } }
    if (bd > 60) {
      const g = { id: "geo", name: "موقعي", lat: lat, lng: lng, tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Cairo") };
      const i = CITIES.findIndex((c) => c.id === "geo");
      if (i >= 0) CITIES[i] = g; else CITIES.unshift(g);
      S.city = "geo";
    } else S.city = best.id;
    save("city");
    if (closeAfter) closeSheet();
    toast("تم استخدام موقعك");
    render();
  }, () => toast("لم أستطع قراءة الموقع، اختر المدينة يدويًا"), { timeout: 9000 });
}
function wireSettings() {
  document.querySelectorAll("[data-theme-set]").forEach((b) => b.addEventListener("click", () => {
    S.theme = b.dataset.themeSet; save("theme"); applyTheme(); render();
  }));
  const fs = el("fs");
  if (fs) fs.addEventListener("input", () => { S.fs = parseInt(fs.value, 10); save("fs"); applyFont(); });
  const sc = el("set-city"); if (sc) sc.addEventListener("change", () => { S.city = sc.value; save("city"); render(); });
  const sm = el("set-method"); if (sm) sm.addEventListener("change", () => { S.method = sm.value; save("method"); render(); });
  const ma = el("minadj"); if (ma) ma.addEventListener("change", () => { S.minAdj = parseInt(ma.value, 10); save("minAdj"); render(); });
  const ha = el("hadj"); if (ha) ha.addEventListener("change", () => { S.hijriAdj = parseInt(ha.value, 10); save("hijriAdj"); render(); });
  const gb = el("btn-geo"); if (gb) gb.addEventListener("click", () => geoLocate(false));
  const ra = el("btn-reset-all");
  if (ra) ra.addEventListener("click", () => {
    openSheet('<h3>حذف بياناتي</h3><div class="expl">سيُحذف العدّاد والأذكار وآخر موضع قراءة والعلامات والإعدادات من هذا الجهاز. لا شيء يُحفظ في أي مكان آخر.</div>' +
      '<button class="btn wide" id="do-reset" style="margin-top:14px;color:#a4402a">احذف</button><button class="btn ghost wide" id="sheet-close" style="margin-top:8px">إلغاء</button>');
    el("do-reset").addEventListener("click", () => {
      try { Object.keys(localStorage).filter((k) => k.startsWith("nur:")).forEach((k) => localStorage.removeItem(k)); } catch (e) {}
      S.tasbih = { count: 0, total: 0, target: 33 }; S.adhkar = {}; S.marks = []; S.lastRead = null; S.fs = 26; S.theme = "system"; S.minAdj = 0; S.hijriAdj = 0;
      closeSheet(); applyTheme(); applyFont(); toast("تم الحذف"); render();
    });
    el("sheet-close").addEventListener("click", closeSheet);
  });
}

/* ------------------------------ global events ------------------------------ */
document.addEventListener("click", (e) => {
  const go = e.target.closest("[data-go]");
  if (go) { location.hash = go.dataset.go; return; }
  const hm = e.target.closest("#hmore");
  if (hm) {
    const off = parseInt(hm.dataset.off, 10), cid = parseInt(hm.dataset.cat, 10);
    (async () => {
      const [cats, hi] = await Promise.all([hadithCats(), hadithIndex()]);
      const sub = descendants(cats, cid);
      const list = hi.filter((h) => h.c.some((x) => sub.has(x)));
      const next = list.slice(off, off + 30);
      el("hlist").insertAdjacentHTML("beforeend", hadithRows(next));
      const no = off + 30;
      if (no >= list.length) hm.remove();
      else { hm.dataset.off = no; hm.textContent = "عرض المزيد (" + (list.length - no) + ")"; }
    })();
  }
});
el("btn-theme").addEventListener("click", () => {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  S.theme = dark ? "light" : "dark"; save("theme"); applyTheme();
});
el("btn-settings").addEventListener("click", () => { location.hash = "#/settings"; });
el("btn-back").addEventListener("click", () => { if (history.length > 1) history.back(); else location.hash = "#/"; });
el("mark").innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c-3 0-5 2.2-5 5.2V18h10v-8.8C17 6.2 15 4 12 4z"/><path d="M12 4V2.6"/><path d="M7 13h10"/><circle cx="12" cy="16" r="1"/></svg>';
el("btn-back").innerHTML = svg("back");
el("btn-settings").innerHTML = svg("gear");
window.addEventListener("hashchange", render);
window.addEventListener("error", (e) => { try { toast("خطأ: " + (e.message || "غير معروف")); } catch (_) {} });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { const d = document.documentElement.getAttribute("data-theme"); applyTheme(); if (d !== document.documentElement.getAttribute("data-theme")) render(); } });

/* ------------------------------ boot ------------------------------ */
applyTheme();
applyFont();
loadMeta().then(() => {
  if (!location.hash) location.hash = "#/";
  render();
});
