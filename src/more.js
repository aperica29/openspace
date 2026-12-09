/* Settings, add a place, and visit history. */
import { useState } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { DUR, EASE_OUT } from './motion';
import { confirm } from './confirm';
import { KeyboardAvoidingView, Platform, ScrollView, Share, View } from 'react-native';
import { Text, TextInput } from './text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R } from './theme';
import { APP_NAME, LABELS, TYPES } from './data';
import { A, GOALS, P, S, ago, amGoing, beenAll, hereCount, hoursText, isOpen, meta, myScore, shownScore, vibe, visitsThisWeek, weekStreak } from './store';
import { Art, Btn, Chip, ChipWrap, Empty, H2, Icon, Privacy, Score, Tap, st } from './ui';

function Page({ title, children, footer }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 6 }}>
      <View style={[st.row, { paddingHorizontal: 14, height: 48 }]}>
        <Tap style={[st.iconbtn, { backgroundColor: C.card, shadowOpacity: 0, elevation: 0 }]} onPress={A.back} label="Back"><Icon name="chevron-back" /></Tap>
        <Text style={[st.h2, { flex: 1 }]} accessibilityRole="header">{title}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 32 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
      {footer ? <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 14 }}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}
const Row = ({ icon, title, sub, onPress, danger }) => (
  <Tap style={[st.line, st.row, { paddingVertical: 16, gap: 14 }]} onPress={onPress}>
    <Icon name={icon} color={danger ? C.bad : C.ink} />
    <View style={{ flex: 1 }}><Text style={[st.b, danger && { color: C.bad }]}>{title}</Text>{sub ? <Text style={st.small}>{sub}</Text> : null}</View>
    <Icon name="chevron-forward" size={18} color={C.ink2} />
  </Tap>
);

/* ---------- Settings ---------- */
export function Settings() {
  const confirmErase = () => confirm('Erase everything?', 'Your rankings, notes, visits and added places will be deleted from this phone. This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Erase', style: 'destructive', onPress: A.erase },
  ]);
  const confirmDemo = () => confirm('Load sample activity?', 'This replaces your rankings, notes and visits with example ones.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Load', onPress: A.loadDemo },
  ]);
  return (
    <Page title="Settings">
      <Text style={st.h2}>Weekly goal</Text>
      <Text style={[st.small, { marginTop: 4, marginBottom: 12 }]}>A visit counts when you check in somewhere.</Text>
      <ChipWrap>{GOALS.map((g) => <Chip key={g} label={`${g} a week`} on={S.goal === g} role="radio" state={{ checked: S.goal === g }} onPress={() => A.goal(g)} />)}</ChipWrap>

      <H2>How privacy works</H2>
      <Privacy>
        There are no profiles and no accounts. Check-ins, rankings and tips reach other people only as counts, averages and unsigned text. Your lists, notes and visit history are stored on this phone.
      </Privacy>

      <H2>Your data</H2>
      <Row icon="play-outline" title="Replay the intro" sub="Go through the first-run questions again" onPress={A.replayOnboarding} />
      <Row icon="flask-outline" title="Load sample activity" sub="Fill the app with example rankings for a demo" onPress={confirmDemo} />
      <Row icon="trash-outline" title="Erase my data" sub="Delete everything stored on this phone" onPress={confirmErase} danger />

      <Text style={[st.small, { marginTop: 24, textAlign: 'center' }]}>{APP_NAME} prototype · places and community numbers are sample data</Text>
    </Page>
  );
}

/* ---------- Add a place ---------- */
const Field = ({ label, hint, children }) => (
  <View style={{ marginBottom: 20 }}>
    <Text style={st.b}>{label}</Text>
    {hint ? <Text style={st.small}>{hint}</Text> : null}
    <View style={{ marginTop: 8 }}>{children}</View>
  </View>
);
const input = { borderRadius: R.sm, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: C.ink };
const pick = (opts, value, set, fmt = (o) => o) => (
  <ChipWrap>{opts.map((o) => <Chip key={o} label={fmt(o)} on={value === o} role="radio" state={{ checked: value === o }} onPress={() => set(o)} />)}</ChipWrap>
);

export function AddPlace() {
  const [f, setF] = useState({ name: '', type: 'cafe', hood: '', walk: 10, cost: 'Free', stay: 'No purchase needed', tags: [], blurb: '' });
  const [tried, setTried] = useState(false);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const toggleTag = (t) => set('tags')(f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t]);
  const missing = !f.name.trim();
  const submit = () => { if (missing) setTried(true); else A.addPlace(f); };
  return (
    <Page title="Add a place" footer={<Btn label="Add place" onPress={submit} />}>
      <Text style={[st.small, { marginBottom: 18, fontSize: 14 }]}>Know somewhere people can just hang out? Add it. It is added without your name.</Text>
      <Field label="Name">
        <TextInput value={f.name} onChangeText={set('name')} placeholder="What is it called?" placeholderTextColor={C.ink2} accessibilityLabel="Place name"
          style={[input, tried && missing && { borderColor: C.bad }]} returnKeyType="done" />
        {tried && missing ? <Text style={[st.small, { color: C.bad, marginTop: 6 }]}>Give the place a name to add it.</Text> : null}
      </Field>
      <Field label="Type">{pick(Object.keys(TYPES), f.type, set('type'), (k) => TYPES[k].one)}</Field>
      <Field label="Neighborhood" hint="Optional">
        <TextInput value={f.hood} onChangeText={set('hood')} placeholder="University Park" placeholderTextColor={C.ink2} accessibilityLabel="Neighborhood" style={input} returnKeyType="done" />
      </Field>
      <Field label="Walk from campus">{pick([5, 10, 15, 20, 30], f.walk, set('walk'), (m) => `${m} min`)}</Field>
      <Field label="Cost to be there">{pick(['Free', '$', '$$'], f.cost, set('cost'))}</Field>
      <Field label="How long can you stay?">{pick(['No purchase needed', 'One purchase, stay all day', 'There is a time limit'], f.stay, set('stay'))}</Field>
      <Field label="Good for" hint="Pick any that fit">
        <ChipWrap>{LABELS.map((l) => <Chip key={l} label={l} on={f.tags.includes(l)} onPress={() => toggleTag(l)} />)}</ChipWrap>
      </Field>
      <Field label="Describe it" hint="Optional. One sentence is plenty.">
        <TextInput value={f.blurb} onChangeText={set('blurb')} multiline placeholder="What makes it a good place to hang out?" placeholderTextColor={C.ink2} accessibilityLabel="Description"
          style={[input, { minHeight: 84, textAlignVertical: 'top' }]} />
      </Field>
    </Page>
  );
}

/* ---------- Visit history ---------- */
export function History() {
  const visits = [...S.visits].filter((v) => P(v.id)).sort((a, b) => b.at - a.at);
  const streak = weekStreak();
  return (
    <Page title="Your visits">
      <Privacy style={{ marginBottom: 6 }}>Only you can see this. Places never learn who visited.</Privacy>
      {visits.length ? (
        <>
          <Text style={[st.small, { marginTop: 10 }]}>{visits.length} visit{visits.length > 1 ? 's' : ''}{streak ? ` · ${streak} week${streak > 1 ? 's' : ''} in a row` : ''}</Text>
          {visits.map((v, i) => {
            const p = P(v.id);
            return (
              <Tap key={v.at + '-' + i} style={[st.line, st.row, { paddingVertical: 14 }]} onPress={() => A.place(p.id)}>
                <View style={{ flex: 1 }}>
                  <Text style={st.h3}>{p.name}</Text>
                  <Text style={st.small}>{new Date(v.at).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {ago(v.at)}</Text>
                </View>
                <Score v={myScore(p.id)} />
              </Tap>
            );
          })}
        </>
      ) : (
        <Empty hue="c3" text="No visits yet. Check in at a place and it will show up here." />
      )}
    </Page>
  );
}

/* ---------- One collection ---------- */
export function Collection({ id }) {
  const l = S.lists.find((x) => x.id === id);
  if (!l) return <Page title="Collection"><Empty text="This collection was deleted." /></Page>;
  const places = l.ids.map(P).filter(Boolean);
  const confirmDelete = () => confirm('Delete this collection?', `"${l.name}" will be deleted. The places stay in the app.`, [
    { text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => A.listDelete(id) },
  ]);
  return (
    <Page title={l.name}>
      <Text style={st.small}>{places.length} place{places.length === 1 ? '' : 's'} · private</Text>
      {places.length ? places.map((p) => (
        <View key={p.id} style={[st.line, st.row, { paddingVertical: 14 }]}>
          <Tap style={{ flex: 1 }} onPress={() => A.place(p.id)}>
            <Text style={st.h3}>{p.name}</Text>
            <Text style={st.small}>{meta(p)}</Text>
          </Tap>
          <Score v={shownScore(p)} />
          <Tap onPress={() => A.listToggle(id, p.id)} label={`Remove ${p.name} from ${l.name}`} hitSlop={8} style={{ padding: 4 }}><Icon name="close" size={20} color={C.ink2} /></Tap>
        </View>
      )) : <Empty hue="c5" text="Nothing here yet. Open any place and tap “Add to a collection”." />}
      <Btn kind="ghost" icon="trash-outline" label="Delete collection" onPress={confirmDelete} style={{ marginTop: 28 }} />
    </Page>
  );
}

/* ---------- Monthly recap ---------- */
export function Recap() {
  const now = new Date();
  const month = now.toLocaleDateString(undefined, { month: 'long' });
  const visits = S.visits.filter((v) => { const d = new Date(v.at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && P(v.id); });
  const counts = {}; visits.forEach((v) => { counts[v.id] = (counts[v.id] || 0) + 1; });
  const topId = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  const top = topId && P(topId);
  const types = {}; visits.forEach((v) => { const t = TYPES[P(v.id).type].label; types[t] = (types[t] || 0) + 1; });
  const favType = Object.keys(types).sort((a, b) => types[b] - types[a])[0];
  const streak = weekStreak(), been = beenAll();
  const text = `My ${month}: ${visits.length} visit${visits.length === 1 ? '' : 's'} to ${Object.keys(counts).length} place${Object.keys(counts).length === 1 ? '' : 's'}${top ? `, mostly ${top.name}` : ''}.`;
  const Tile = ({ n, label, hue, i = 0 }) => (
    <Animated.View entering={FadeInDown.delay(i * 70).duration(DUR.enter + 60).easing(EASE_OUT)} style={{ width: '48%', flexGrow: 1 }}>
      <Art hue={hue} variant={1} style={{ height: 110, borderRadius: R.lg }} />
      <View style={{ position: 'absolute', left: 14, bottom: 12, right: 10 }}>
        <Text style={{ fontSize: 30, fontWeight: '800', color: hue === 'c4' || hue === 'c3' ? '#fff' : C.ink }}>{n}</Text>
        <Text style={{ fontSize: 13, fontWeight: '700', color: hue === 'c4' || hue === 'c3' ? '#fff' : C.ink }}>{label}</Text>
      </View>
    </Animated.View>
  );
  return (
    <Page title={`Your ${month}`}>
      {visits.length ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <Tile n={visits.length} label={`visit${visits.length === 1 ? '' : 's'} this month`} hue="c1" />
            <Tile n={Object.keys(counts).length} label="different places" hue="c3" i={1} />
            <Tile n={streak} label={streak === 1 ? 'week streak' : 'weeks in a row'} hue="c4" i={2} />
            <Tile n={been.length} label="places ranked" hue="c2" i={3} />
          </View>
          {top ? (
            <>
              <H2>Where you went most</H2>
              <Tap style={[st.card, st.row]} onPress={() => A.place(top.id)}>
                <View style={{ flex: 1 }}><Text style={st.h3}>{top.name}</Text><Text style={st.small}>{counts[topId]} visit{counts[topId] > 1 ? 's' : ''}{favType ? ` · you leaned toward ${favType.toLowerCase()}` : ''}</Text></View>
                <Score v={myScore(top.id)} />
              </Tap>
            </>
          ) : null}
          <Btn icon="share-outline" label="Share my recap" onPress={() => Share.share({ message: text }).catch(() => {})} style={{ marginTop: 24 }} />
          <Text style={[st.small, { marginTop: 10, textAlign: 'center' }]}>Sharing is your choice. Nothing is posted for you.</Text>
        </>
      ) : (
        <Empty hue="c6" text={`No visits in ${month} yet. Check in somewhere and your recap starts filling in.`}>
          <Btn label="Find a place" onPress={() => A.tab('search')} style={{ marginTop: 14, minHeight: 46 }} />
        </Empty>
      )}
    </Page>
  );
}

/* ---------- Updates: private nudges built from live numbers ---------- */
export function Updates() {
  const items = [];
  const wk = visitsThisWeek(), left = S.goal - wk;
  if (S.checkin && P(S.checkin.id)) items.push({ icon: 'location-outline', title: `You are checked in at ${P(S.checkin.id).name}`, sub: `Since ${ago(S.checkin.at)}. Tap to leave or report how it is.`, id: S.checkin.id });
  items.push(left > 0
    ? { icon: 'flag-outline', title: `${left} more visit${left > 1 ? 's' : ''} to hit your week`, sub: `You are at ${wk} of ${S.goal}.` }
    : { icon: 'trophy-outline', title: 'You hit your goal this week', sub: `${wk} visits. Nice.` });
  Object.keys(S.going).filter((id) => P(id) && amGoing(P(id))).forEach((id) => { const p = P(id); items.push({ icon: 'time-outline', title: `You planned to go to ${p.name} today`, sub: `${hereCount(p)} here now · ${hoursText(p)}`, id }); });
  S.want.map(P).filter(Boolean).filter(isOpen).slice(0, 3).forEach((p) => { const v = vibe(p); items.push({ icon: 'bookmark-outline', title: `${p.name} is ${(v.mood || 'open').toLowerCase()} right now`, sub: `${hereCount(p)} here · on your Want to go list`, id: p.id }); });
  S.ranks.liked.map(P).filter(Boolean).filter(isOpen).slice(0, 2).forEach((p) => { const v = vibe(p); if (v.seats) items.push({ icon: 'heart-outline', title: `${p.name}: ${v.seats.toLowerCase()}`, sub: `One of your favorites · ${hereCount(p)} here now`, id: p.id }); });
  return (
    <Page title="Updates">
      <Privacy style={{ marginBottom: 6 }}>These are only for you, built from your lists and the live counts.</Privacy>
      {items.map((it, i) => {
        const body = (
          <>
            <View style={st.anon}><Icon name={it.icon} size={20} color={C.ink2} /></View>
            <View style={{ flex: 1 }}><Text style={st.b}>{it.title}</Text><Text style={st.small}>{it.sub}</Text></View>
            {it.id ? <Icon name="chevron-forward" size={18} color={C.ink2} /> : null}
          </>
        );
        const style = [st.line, st.row, { paddingVertical: 14 }];
        return it.id ? <Tap key={i} style={style} onPress={() => A.place(it.id)}>{body}</Tap> : <View key={i} style={style}>{body}</View>;
      })}
    </Page>
  );
}
