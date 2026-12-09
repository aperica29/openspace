/* App state, ranking logic and actions. Saved on the device with AsyncStorage. */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { PLACES, TYPES } from './data';

const KEY = 'thirdspace-app-v2';
const HOUR = 3600e3, DAY = 24 * HOUR;
const CHECKIN_LASTS = 3 * HOUR;
export const BUCKETS = { liked: [6.7, 10], fine: [3.4, 6.6], bad: [0, 3.3] };
export const COMFORT = {
  around: { t: 'Just be around people', d: 'Quiet company. No pressure to talk.' },
  smalltalk: { t: 'Open to small talk', d: 'Happy to chat if it happens.' },
  meet: { t: 'Here to meet people', d: 'Show me places where strangers talk.' },
};
export const PROMPTS = {
  cafe: 'Ask someone what they are reading or working on.',
  library: 'Ask what brought them here today.',
  park: 'Ask if the seat next to them is free. It usually is.',
  games: 'Ask a table if they need one more player.',
  maker: 'Ask what they are making.',
  community: 'Ask how long they have been coming here.',
  books: 'Ask for the best thing they found on the shelves.',
  market: 'Ask what they ordered and whether it was good.',
};
/* What people can say is going on, and the opener that fits each. */
export const DOING = {
  'Studying': 'People are heads down studying. Ask what class it is for.',
  'Board games': 'A game is going. Ask if they need one more player.',
  'Pickup game': 'A pickup game is on. Ask if you can jump in next round.',
  'Live music': 'There is live music. Ask someone who is playing.',
  'Workshop': 'A workshop is running. Ask what they are making.',
  'Meetup': 'A meetup is happening. Ask what the group is about.',
  'Just hanging out': null,
};
const TYPE_DOING = { cafe: 'Studying', library: 'Studying', park: 'Pickup game', games: 'Board games', maker: 'Workshop', community: 'Meetup', books: 'Just hanging out', market: 'Live music' };
/* Openers tied to the labels you give places, so the starter comes from something you share with the room. */
const LABEL_PROMPTS = {
  'Good alone': 'Most people here came on their own too. Ask what they are working on.',
  'Good with friends': 'Groups here are easy to join. Ask what they are up to.',
  'Easy to talk to people': 'People here expect a hello. Ask how their day is going.',
  'Quiet': 'Keep it short and low: ask if they know another quiet spot nearby.',
  'Stay all day': 'Regulars settle in for hours. Ask how long they have been coming here.',
  'Outlets': 'Ask to share an outlet. It is the easiest opener in the room.',
  'Phone-free friendly': 'Phones are down here. Ask what they are reading or making.',
  'Open late': 'Night regulars know the area. Ask where else stays open late.',
};
export const GOALS = [1, 2, 3, 5];
export const SORTS = { default: 'Sort', near: 'Nearest first', busy: 'Busiest first' };

/* A brand-new person starts empty. Onboarding fills this in. */
function fresh() {
  return {
    onboarded: false,
    goal: 3,
    ranks: { liked: [], fine: [], bad: [] },
    want: [],
    notes: {},      // private
    tips: {},       // public, anonymous
    labels: {},
    checkin: null,
    visits: [],
    going: {},      // place id -> date string
    reports: {},
    custom: [],     // places this person added
    lists: [],      // private collections: { id, name, ids }
    recents: [],    // recently opened from search
    hidden: [],     // dismissed starter suggestions
    prefs: { interests: [], comfort: 'smalltalk' },
    myfeed: [],
  };
}
/* Sample activity, for showing the app to someone without onboarding first. */
function demo() {
  return {
    ...fresh(),
    onboarded: true,
    ranks: { liked: ['hoover', 'fig', 'rose'], fine: ['steps'], bad: [] },
    want: ['longtable', 'kiln'],
    notes: { hoover: 'Porch in the late afternoon.' },
    labels: { hoover: ['Quiet', 'Stay all day'] },
    visits: [{ id: 'fig', at: Date.now() - 2 * DAY }, { id: 'hoover', at: Date.now() - 6 * DAY }, { id: 'rose', at: Date.now() - 9 * DAY }],
    lists: [{ id: 'l1', name: 'Rainy days', ids: ['hoover', 'second', 'nightowl'] }],
    prefs: { interests: ['cafe', 'library'], comfort: 'smalltalk' },
  };
}
const NO_FILTERS = { open: false, free: false, near: false, chat: false, type: null, area: null };
/* Areas for scoping the map and lists. UCLA is a proposed expansion: it is listed but has no places yet. */
export const AREAS = {
  campus: { label: 'USC campus', hoods: ['University Park', 'Exposition Park', 'Near campus'] },
  west: { label: 'West Adams', hoods: ['West Adams', 'Jefferson Park', 'Adams-Normandie'] },
  central: { label: 'Downtown & K-town', hoods: ['Downtown', 'Arts District', 'Historic South Central', 'Koreatown', 'Vermont Square'] },
  ucla: { label: 'UCLA (coming soon)', hoods: [] },
};

/* S is saved data, U is what the screen is showing right now. */
export const S = fresh();
export const U = { ready: false, tab: 'home', stack: [], listTab: 'been', filters: { ...NO_FILTERS }, sort: 'default', q: '', mapSel: null, sheet: null, toast: null };

let version = 0;
const subs = new Set();
function replaceS(next) { Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, next); }
function commit(persist = true) {
  version++;
  if (persist) AsyncStorage.setItem(KEY, JSON.stringify(S)).catch(() => {});
  subs.forEach((f) => f());
}
export function useStore() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => version);
}
export async function load() {
  try { const raw = await AsyncStorage.getItem(KEY); if (raw) replaceS({ ...fresh(), ...JSON.parse(raw) }); } catch (e) {}
  if (S.checkin && Date.now() - S.checkin.at > CHECKIN_LASTS) S.checkin = null;
  U.ready = true; commit(false);
}
const tick = () => { Haptics.selectionAsync().catch(() => {}); };
const success = () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
let toastN = 0;
function toast(msg) { U.toast = { msg, n: ++toastN }; }
function resetView() { U.tab = 'home'; U.stack = []; U.filters = { ...NO_FILTERS }; U.sort = 'default'; U.q = ''; U.mapSel = null; U.sheet = null; }

/* ---------- read helpers ---------- */
export const allPlaces = () => [...PLACES, ...S.custom];
export const P = (id) => allPlaces().find((p) => p.id === id);
export const scoreColor = (v, C) => (v == null ? C.line : v >= 6.7 ? C.good : v >= 3.4 ? C.ok : C.bad);
export const fmt = (v) => (v == null ? '–' : v.toFixed(1));
export function isOpen(p) { const h = new Date().getHours(); return (h >= p.h[0] && h < p.h[1]) || h + 24 < p.h[1]; }
export function hoursText(p) {
  if (p.h[0] === 0 && p.h[1] === 24) return 'Always open';
  const f = (h) => { h %= 24; return (h % 12 || 12) + (h < 12 ? 'am' : 'pm'); };
  return isOpen(p) ? `Open until ${f(p.h[1])}` : `Closed, opens ${f(p.h[0])}`;
}
export const bucketOf = (id) => Object.keys(S.ranks).find((b) => S.ranks[b].includes(id));
export const beenAll = () => [...S.ranks.liked, ...S.ranks.fine, ...S.ranks.bad].filter((id) => P(id));
export function myScore(id) {
  const b = bucketOf(id); if (!b) return null;
  const [lo, hi] = BUCKETS[b], list = S.ranks[b], i = list.indexOf(id);
  return Math.round((hi - ((hi - lo) * i) / list.length) * 10) / 10;
}
export function recScore(p) {
  const likedTags = S.ranks.liked.map(P).filter(Boolean).flatMap((x) => x.tags);
  let v = (p.avg ?? 7.5) + Math.min(0.6, p.tags.filter((t) => likedTags.includes(t)).length * 0.2);
  if (S.prefs.interests.includes(p.type)) v += 0.4;
  if (S.prefs.comfort === 'meet' && p.tags.includes('Easy to talk to people')) v += 0.4;
  if (S.prefs.comfort === 'around' && (p.tags.includes('Good alone') || p.tags.includes('Quiet'))) v += 0.4;
  if (S.prefs.comfort === 'smalltalk' && p.tags.includes('Good alone') && p.tags.includes('Stay all day')) v += 0.2;
  return Math.min(9.9, Math.round(v * 10) / 10);
}
/* What frequent visitors think. Stands in for a friend score, with nobody named. */
export const regScore = (p) => (p.avg == null ? null : Math.min(10, Math.round((p.avg + ((p.n % 9) - 3) / 10) * 10) / 10));
export const shownScore = (p) => (bucketOf(p.id) ? myScore(p.id) : p.avg);
export const amHere = (p) => !!S.checkin && S.checkin.id === p.id && Date.now() - S.checkin.at < 3 * 3600e3;
export const hereCount = (p) => p.here + (amHere(p) ? 1 : 0);
// People open to chat: a share of the crowd at social places, none at quiet ones, plus you if you opted in.
export const chatCount = (p) => Math.round(p.here * (p.tags.includes('Easy to talk to people') ? 0.3 : p.tags.includes('Good with friends') ? 0.12 : 0)) + (amHere(p) && S.checkin.open ? 1 : 0);
const today = () => new Date().toDateString();
export const amGoing = (p) => S.going[p.id] === today();
export const goingCount = (p) => (p.mine ? 0 : Math.round(p.here * 0.4) + 3) + (amGoing(p) ? 1 : 0);
export function vibe(p) {
  const mine = S.reports[p.id];
  if (mine && Date.now() - mine.at < 2 * HOUR) return { ...mine, n: p.mine ? 1 : 4 + (p.here % 7), mine: true };
  if (p.mine) return { none: true, n: 0 };
  const r = p.here / 54;
  const mood = r > 0.7 ? 'Packed' : r > 0.3 ? 'Lively' : 'Calm';
  return { mood, seats: mood === 'Packed' ? 'A few seats left' : 'Plenty of seats', talk: p.tags.includes('Easy to talk to people') ? 'People are chatting' : 'Mostly heads down', doing: TYPE_DOING[p.type], n: 3 + (p.here % 7) };
}
/* A place counts as welcoming right now if people report chatting there, or you are there and open to it. */
export const welcoming = (p) => isOpen(p) && chatCount(p) > 0;
/* Conversation starter picked from common ground: what is happening, a label you both use, or a shared interest. */
export function starter(p) {
  const v = vibe(p);
  const happening = v.doing && DOING[v.doing] ? { text: DOING[v.doing], why: `Based on what people say is happening: ${v.doing.toLowerCase()}.` } : null;
  // Your own fresh report is the most specific thing known about the room.
  if (happening && v.mine) return happening;
  const mine = {};
  Object.values(S.labels).forEach((ls) => ls.forEach((l) => { mine[l] = (mine[l] || 0) + 1; }));
  const shared = p.tags.filter((t) => mine[t]).sort((a, b) => mine[b] - mine[a])[0];
  if (shared) return { text: LABEL_PROMPTS[shared], why: `You label places “${shared}”. So do people who come here.` };
  if (S.prefs.interests.includes(p.type)) return { text: PROMPTS[p.type], why: `${TYPES[p.type].label} are one of your interests, and regulars here share it.` };
  return happening || { text: PROMPTS[p.type], why: 'Based on the kind of place this is.' };
}
export function visitsThisWeek() {
  return new Set(S.visits.filter((v) => Date.now() - v.at < 7 * DAY).map((v) => v.id + new Date(v.at).toDateString())).size;
}
/* Weeks in a row, counting back from this week, with at least one visit. */
export function weekStreak() {
  const weeks = new Set(S.visits.map((v) => Math.floor((Date.now() - v.at) / (7 * DAY))));
  let n = 0; while (weeks.has(n)) n++;
  return n;
}
export function ago(at) {
  const m = Math.round((Date.now() - at) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 24 * 60) return `${Math.round(m / 60)} hr ago`;
  const d = Math.round(m / 1440);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}
export function filtered(list) {
  const f = U.filters;
  return list.filter((p) => (!f.open || isOpen(p)) && (!f.free || p.cost === 'Free') && (!f.near || p.walk <= 12) && (!f.chat || welcoming(p)) && (!f.type || p.type === f.type) && (!f.area || AREAS[f.area].hoods.includes(p.hood)));
}
export function sorted(list) {
  if (U.sort === 'near') return [...list].sort((a, b) => a.walk - b.walk);
  if (U.sort === 'busy') return [...list].sort((a, b) => hereCount(b) - hereCount(a));
  return list;
}
export const meta = (p) => `${p.cost} · ${TYPES[p.type].one} · ${p.walk} min walk`;
/* Places sit on a real map around campus. x,y (0-100) become coordinates. */
export const CENTER = { latitude: 34.0224, longitude: -118.2851 };
export const coord = (p) => ({ latitude: CENTER.latitude - (p.y - 47) * 0.00042, longitude: CENTER.longitude + (p.x - 48) * 0.0005 });

/* ---------- actions ---------- */
function finishRank(pos) {
  const s = U.sheet;
  Object.keys(S.ranks).forEach((b) => { S.ranks[b] = S.ranks[b].filter((x) => x !== s.id); });
  S.ranks[s.bucket].splice(pos, 0, s.id);
  S.want = S.want.filter((x) => x !== s.id);
  s.step = 'done'; s.first = beenAll().length === 1;
  success();
}
function forget(id) {
  Object.keys(S.ranks).forEach((b) => { S.ranks[b] = S.ranks[b].filter((x) => x !== id); });
  delete S.notes[id]; delete S.tips[id]; delete S.labels[id];
  S.myfeed = S.myfeed.filter((f) => f.place !== id);
}
const listById = (id) => S.lists.find((l) => l.id === id);
export const A = {
  tab(t) { U.tab = t; U.stack = []; U.mapSel = null; commit(false); },
  place(id) { if (U.stack[U.stack.length - 1] === id) return; U.stack = [...U.stack, id]; commit(false); },
  open(route) { if (U.stack[U.stack.length - 1] === '@' + route) return; U.stack = [...U.stack, '@' + route]; commit(false); },
  back() { U.stack = U.stack.slice(0, -1); commit(false); },
  listTab(k) { U.listTab = k; commit(false); },
  goList(k) { U.listTab = k; U.tab = 'lists'; U.stack = []; U.filters = { ...NO_FILTERS }; commit(false); },
  quick(kind) {
    U.filters = { ...NO_FILTERS, open: kind === 'open', free: kind === 'free' };
    U.listTab = kind === 'recs' ? 'recs' : 'trending'; U.tab = 'lists'; U.stack = []; commit(false);
  },
  fromSearch(id) { S.recents = [id, ...S.recents.filter((x) => x !== id)].slice(0, 5); U.stack = [...U.stack, id]; commit(); },
  clearRecent(id) { S.recents = S.recents.filter((x) => x !== id); commit(); },
  hide(id) { S.hidden = [...S.hidden, id]; tick(); commit(); },
  filter(k) { U.filters[k] = !U.filters[k]; tick(); commit(false); },
  nextArea() { const k = [null, ...Object.keys(AREAS)]; U.filters.area = k[(k.indexOf(U.filters.area) + 1) % k.length]; U.mapSel = null; tick(); commit(false); },
  nextSort() { const k = Object.keys(SORTS); U.sort = k[(k.indexOf(U.sort) + 1) % k.length]; tick(); commit(false); },
  clearFilters() { U.filters = { ...NO_FILTERS }; commit(false); },
  typeSheet() { U.sheet = { kind: 'type' }; commit(false); },
  setType(k) { U.filters.type = k || null; U.sheet = null; commit(false); },
  browse(k) { U.filters = { ...NO_FILTERS, type: k }; U.listTab = 'trending'; U.tab = 'lists'; U.stack = []; commit(false); },
  query(q) { U.q = q; commit(false); },
  mapSel(id) { U.mapSel = id; tick(); commit(false); },
  want(id) {
    if (S.want.includes(id)) { S.want = S.want.filter((x) => x !== id); toast('Removed from Want to go'); }
    else if (bucketOf(id)) toast('Already on your Been list');
    else { S.want.unshift(id); toast('Saved to Want to go'); }
    tick(); commit();
  },
  going(id) {
    if (S.going[id] === today()) { delete S.going[id]; toast('No longer going today'); }
    else { S.going[id] = today(); toast('Counted as going today. No name attached.'); }
    tick(); commit();
  },
  rank(id) { U.sheet = { kind: 'rank', id, step: 'feel', bucket: null }; commit(false); },
  feel(b) {
    const s = U.sheet; s.bucket = b; s.list = S.ranks[b].filter((x) => x !== s.id && P(x)); s.lo = 0; s.hi = s.list.length; s.hist = [];
    tick();
    if (!s.list.length) finishRank(0); else s.step = 'compare';
    commit();
  },
  pick(w) {
    const s = U.sheet, mid = Math.floor((s.lo + s.hi) / 2);
    s.hist.push([s.lo, s.hi]);
    if (w === 'new') s.hi = mid; else if (w === 'old') s.lo = mid + 1; else if (w === 'tough') s.lo = s.hi = mid + 1; else s.lo = s.hi = mid;
    tick();
    if (s.lo >= s.hi) finishRank(s.lo);
    commit();
  },
  undo() { const s = U.sheet, h = s.hist.pop(); if (h) { [s.lo, s.hi] = h; commit(false); } },
  rankDone(note, tip, labels) {
    const s = U.sheet, p = P(s.id);
    if (note.trim()) S.notes[s.id] = note.trim(); else delete S.notes[s.id];
    if (tip.trim()) S.tips[s.id] = tip.trim(); else delete S.tips[s.id];
    S.labels[s.id] = labels;
    S.myfeed = [{ kind: 'rank', place: s.id, mine: true, score: myScore(s.id), note: tip.trim(), at: Date.now() }, ...S.myfeed.filter((f) => f.place !== s.id)];
    U.sheet = null; toast(`${p.name} is on your Been list`); commit();
  },
  unrank(id) { forget(id); toast('Removed from your Been list'); commit(); },
  checkinSheet(id) { U.sheet = { kind: 'checkin', id, open: S.prefs.comfort !== 'around' }; commit(false); },
  toggleOpen() { U.sheet.open = !U.sheet.open; tick(); commit(false); },
  checkin() {
    const s = U.sheet; S.checkin = { id: s.id, open: s.open, at: Date.now() }; S.visits.push({ id: s.id, at: Date.now() });
    delete S.going[s.id];
    U.sheet = null; success(); toast('Checked in. Enjoy being out.'); commit();
  },
  leave() {
    const id = S.checkin.id; S.checkin = null;
    if (!bucketOf(id)) { U.sheet = { kind: 'rank', id, step: 'feel', bucket: null }; toast('Checked out. How was it?'); } else toast('Checked out');
    commit();
  },
  reportSheet(id) { const v = vibe(P(id)); U.sheet = { kind: 'report', id, mood: v.mood || 'Calm', seats: v.seats || 'Plenty of seats', talk: v.talk || 'Mostly heads down', doing: v.doing || 'Just hanging out' }; commit(false); },
  reportPick(k, v) { U.sheet[k] = v; tick(); commit(false); },
  report() { const s = U.sheet; S.reports[s.id] = { mood: s.mood, seats: s.seats, talk: s.talk, doing: s.doing, at: Date.now() }; U.sheet = null; success(); toast('Thanks. Shared without your name.'); commit(); },
  comfort(k) { S.prefs.comfort = k; tick(); commit(); },
  interest(k) { const i = S.prefs.interests; S.prefs.interests = i.includes(k) ? i.filter((x) => x !== k) : [...i, k]; tick(); commit(); },
  goal(n) { S.goal = n; tick(); commit(); },
  listSheet(placeId) { U.sheet = { kind: 'lists', id: placeId }; commit(false); },
  listCreate(name, placeId) {
    const n = name.trim(); if (!n) return;
    S.lists.push({ id: 'l' + Date.now(), name: n, ids: placeId ? [placeId] : [] });
    success(); toast(placeId ? `Added to ${n}` : `${n} created`); commit();
  },
  listToggle(listId, placeId) {
    const l = listById(listId); if (!l) return;
    l.ids = l.ids.includes(placeId) ? l.ids.filter((x) => x !== placeId) : [...l.ids, placeId];
    tick(); commit();
  },
  listDelete(listId) { S.lists = S.lists.filter((l) => l.id !== listId); U.stack = U.stack.filter((x) => x !== '@list:' + listId); toast('Collection deleted'); commit(); },
  addPlace(f) {
    const id = 'u' + Date.now();
    S.custom.push({
      id, mine: true, name: f.name.trim(), type: f.type, hood: f.hood.trim() || 'Near campus', walk: f.walk, cost: f.cost, stay: f.stay, tags: f.tags,
      h: [8, 22], avg: null, n: 0, been: 0, here: 0, peak: 15, x: 30 + ((Date.now() / 7) % 40), y: 30 + ((Date.now() / 13) % 40),
      blurb: f.blurb.trim() || 'Added by someone who goes here.',
    });
    U.stack = [...U.stack.slice(0, -1), id];
    success(); toast('Place added. You can rank it now.'); commit();
  },
  deletePlace(id) {
    forget(id);
    S.lists.forEach((l) => { l.ids = l.ids.filter((x) => x !== id); });
    S.custom = S.custom.filter((p) => p.id !== id); S.want = S.want.filter((x) => x !== id); S.visits = S.visits.filter((v) => v.id !== id);
    if (S.checkin && S.checkin.id === id) S.checkin = null;
    U.stack = U.stack.filter((x) => x !== id); if (U.mapSel === id) U.mapSel = null;
    toast('Place deleted'); commit();
  },
  finishOnboarding({ interests, comfort, feels, goal }) {
    S.prefs = { interests, comfort }; S.goal = goal;
    // Replaying the intro must not wipe an existing Been list: only a first run sets rankings.
    if (!beenAll().length) Object.keys(BUCKETS).forEach((b) => {
      S.ranks[b] = Object.keys(feels).filter((id) => feels[id] === b).map(P).sort((x, y) => y.avg - x.avg).map((p) => p.id);
    });
    S.onboarded = true; resetView(); success(); commit();
  },
  replayOnboarding() { S.onboarded = false; resetView(); commit(); },
  loadDemo() { replaceS(demo()); resetView(); toast('Sample activity loaded'); commit(); },
  erase() { replaceS(fresh()); resetView(); commit(); },
  closeSheet() { U.sheet = null; commit(false); },
  clearToast(n) { if (U.toast && U.toast.n === n) { U.toast = null; commit(false); } },
};
