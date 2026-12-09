/* Bottom sheets: rank a place, check in, report the vibe, pick a type. */
import { useState } from 'react';
import Animated, { FadeIn } from 'react-native-reanimated';
import { CSS_EASE_OUT, DUR, Pop } from './motion';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text, TextInput } from './text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, HUES, R } from './theme';
import { LABELS, TYPES } from './data';
import { A, DOING, P, S, U, beenAll, fmt, meta, myScore } from './store';
import { Btn, Chip, ChipWrap, Icon, Privacy, Tap, st } from './ui';

const Head = ({ title, sub }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
    <View style={{ flex: 1 }}>
      <Text style={[st.h1, { fontSize: 21, lineHeight: 26 }]}>{title}</Text>
      {sub ? <Text style={st.small}>{sub}</Text> : null}
    </View>
    <Tap style={[st.iconbtn, { backgroundColor: C.card, shadowOpacity: 0, elevation: 0 }]} onPress={A.closeSheet} label="Close"><Icon name="close" /></Tap>
  </View>
);

function RankFeel({ s, p }) {
  const feels = [['liked', 'I liked it', 'emoticon-happy-outline', C.good], ['fine', 'It was fine', 'emoticon-neutral-outline', C.ok], ['bad', 'Not for me', 'emoticon-sad-outline', C.bad]];
  const other = s.step === 'compare' ? P(s.list[Math.floor((s.lo + s.hi) / 2)]) : null;
  const choice = { minHeight: 74, backgroundColor: C.surface, borderWidth: 2, borderColor: C.line, borderRadius: R.lg, paddingVertical: 12, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', gap: 6 };
  return (
    <>
      <Head title={p.name} sub={meta(p)} />
      <View style={st.white}>
        <Text style={[st.b, { textAlign: 'center', fontWeight: '800', marginBottom: 10 }]}>How was it?</Text>
        <View style={{ flexDirection: 'row' }}>
          {feels.map(([b, label, icon, color]) => (
            <Tap key={b} onPress={() => A.feel(b)} state={{ selected: s.bucket === b }} style={{ flex: 1, alignItems: 'center', gap: 8, paddingVertical: 8, opacity: s.bucket && s.bucket !== b ? 0.35 : 1 }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name={icon} size={32} color={b === 'fine' ? C.ink : '#fff'} />
              </View>
              <Text style={{ fontSize: 13, fontWeight: '700', color: C.ink }}>{label}</Text>
            </Tap>
          ))}
        </View>
      </View>
      {other ? (
        <View style={[st.white, { marginTop: 10 }]}>
          <Text style={[st.b, { textAlign: 'center', fontWeight: '800', marginBottom: 10 }]}>Where would you rather spend an afternoon?</Text>
          {/* The two choices are stacked so long names never collide with the OR badge. */}
          <View style={{ gap: 26 }}>
            <Tap style={choice} onPress={() => A.pick('new')}><Text style={[st.h3, { textAlign: 'center', fontSize: 17 }]}>{p.name}</Text><Text style={st.small}>{p.hood}</Text></Tap>
            <Animated.View key={other.id} entering={FadeIn.duration(DUR.state)}>
              <Tap style={choice} onPress={() => A.pick('old')}><Text style={[st.h3, { textAlign: 'center', fontSize: 17 }]}>{other.name}</Text><Text style={st.small}>{other.hood}</Text></Tap>
            </Animated.View>
            <View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -18, marginTop: -18, width: 36, height: 36, borderRadius: 18, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.bg, fontSize: 11, fontWeight: '800' }}>OR</Text>
            </View>
          </View>
          <View style={[st.between, { marginTop: 14 }]}>
            <Tap onPress={A.undo} disabled={!s.hist.length} hitSlop={10} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: C.accent, fontWeight: '700', fontSize: 15 }}>Undo</Text></Tap>
            <Chip label="Can't decide" onPress={() => A.pick('tough')} />
            <Tap onPress={() => A.pick('skip')} hitSlop={10} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: C.accent, fontWeight: '700', fontSize: 15 }}>Skip</Text></Tap>
          </View>
        </View>
      ) : null}
    </>
  );
}

function RankDone({ s, p }) {
  const [note, setNote] = useState(S.notes[s.id] || '');
  const [labels, setLabels] = useState(S.labels[s.id] || []);
  const [tip, setTip] = useState(S.tips[s.id] || '');
  const all = beenAll();
  const toggle = (l) => setLabels(labels.includes(l) ? labels.filter((x) => x !== l) : [...labels, l]);
  return (
    <>
      <View style={{ margin: -18, marginBottom: 18, paddingTop: 34, paddingBottom: 44, paddingHorizontal: 18, alignItems: 'center', backgroundColor: HUES.c1[0], borderTopLeftRadius: 28, borderTopRightRadius: 28, borderBottomLeftRadius: 90, borderBottomRightRadius: 90 }}>
        <Text style={st.body}>{s.first ? 'You ranked your first spot!' : `Your score for ${p.name}`}</Text>
        <Pop><Text style={{ fontSize: 64, fontWeight: '800', color: C.ink, lineHeight: 72, marginTop: 4, fontVariant: ['tabular-nums'] }}>{fmt(myScore(s.id))}</Text></Pop>
        <Text style={[st.body, { textAlign: 'center' }]}>{s.first ? 'Every place you rank gets a score out of 10 from where it lands on your list.' : `#${all.indexOf(s.id) + 1} of your ${all.length} places`}</Text>
      </View>
      <Text style={st.b}>What was it good for?</Text>
      <ChipWrap style={{ marginTop: 10, marginBottom: 16 }}>{LABELS.map((l) => <Chip key={l} label={l} on={labels.includes(l)} onPress={() => toggle(l)} />)}</ChipWrap>
      <View style={st.row6}><Icon name="lock-closed-outline" size={14} color={C.ink} /><Text style={st.b}>Private note</Text></View>
      <TextInput
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="Best seat, best time, who you met"
        placeholderTextColor={C.ink2}
        accessibilityLabel="Private note"
        style={{ minHeight: 84, borderRadius: R.sm, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface, padding: 12, fontSize: 16, color: C.ink, marginTop: 8, textAlignVertical: 'top' }}
      />
      <Text style={[st.b, { marginTop: 16 }]}>Tip for other people</Text>
      <Text style={st.small}>Optional. Shown on the place without your name.</Text>
      <TextInput
        value={tip}
        onChangeText={setTip}
        multiline
        placeholder="What should someone know before they come?"
        placeholderTextColor={C.ink2}
        accessibilityLabel="Public tip"
        style={{ minHeight: 84, borderRadius: R.sm, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface, padding: 12, fontSize: 16, color: C.ink, marginTop: 8, textAlignVertical: 'top' }}
      />
      <Text style={[st.small, { marginTop: 8, marginBottom: 14 }]}>Your score joins the community average without your name.</Text>
      <Btn label="Done" onPress={() => A.rankDone(note, tip, labels)} />
    </>
  );
}

function Checkin({ s, p }) {
  return (
    <>
      <Head title={`Check in at ${p.name}`} sub={`${p.here} people are here now`} />
      <Privacy>You add one to the count. Nobody sees your name, your face, or that it was you.</Privacy>
      <Tap role="switch" state={{ checked: s.open }} onPress={A.toggleOpen} style={[st.row, { paddingVertical: 14, gap: 12 }]}>
        <View style={{ flex: 1 }}>
          <Text style={st.b}>I'm open to chatting</Text>
          <Text style={st.small}>Adds you to the "open to chat" count so others know it is a friendly room. Still anonymous.</Text>
        </View>
        <Animated.View style={{ width: 50, height: 30, borderRadius: 15, backgroundColor: s.open ? C.good : C.line, padding: 3, transitionProperty: 'backgroundColor', transitionDuration: DUR.state }}>
          <Animated.View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', transform: [{ translateX: s.open ? 20 : 0 }], transitionProperty: 'transform', transitionDuration: DUR.state, transitionTimingFunction: CSS_EASE_OUT }} />
        </Animated.View>
      </Tap>
      <Btn icon="location-outline" label="I'm here" onPress={A.checkin} style={{ marginTop: 4 }} />
    </>
  );
}

function Report({ s, p }) {
  const group = (k, opts) => (
    <ChipWrap style={{ marginTop: 8, marginBottom: 16 }}>
      {opts.map((o) => <Chip key={o} label={o} on={s[k] === o} role="radio" state={{ checked: s[k] === o }} onPress={() => A.reportPick(k, o)} />)}
    </ChipWrap>
  );
  return (
    <>
      <Head title="How is it right now?" sub={`${p.name} · helps the next person decide`} />
      <Text style={st.b}>Energy</Text>{group('mood', ['Calm', 'Lively', 'Packed'])}
      <Text style={st.b}>Seating</Text>{group('seats', ['Plenty of seats', 'A few seats left', 'No seats'])}
      <Text style={st.b}>Are people talking?</Text>{group('talk', ['People are chatting', 'Mostly heads down'])}
      <Text style={st.b}>What's happening?</Text>{group('doing', Object.keys(DOING))}
      <Btn label="Share anonymously" onPress={A.report} />
    </>
  );
}

function TypePicker() {
  const row = (k, label) => {
    const on = (U.filters.type || '') === k;
    return (
      <Tap key={k || 'all'} role="radio" state={{ checked: on }} onPress={() => A.setType(k)}
        style={{ padding: 14, borderRadius: R.sm, backgroundColor: on ? C.surface : C.card, borderWidth: 2, borderColor: on ? C.ink : 'transparent', marginBottom: 8 }}>
        <Text style={st.b}>{label}</Text>
      </Tap>
    );
  };
  return (
    <>
      <Head title="Type of place" />
      {row('', 'All types')}
      {Object.entries(TYPES).map(([k, t]) => row(k, t.label))}
    </>
  );
}

function ListPicker({ s, p }) {
  const [name, setName] = useState('');
  const create = () => { A.listCreate(name, s.id); setName(''); };
  return (
    <>
      <Head title="Add to a collection" sub={`${p.name} · collections are private`} />
      {S.lists.map((l) => {
        const on = l.ids.includes(s.id);
        return (
          <Tap key={l.id} role="checkbox" state={{ checked: on }} onPress={() => A.listToggle(l.id, s.id)}
            style={[st.row, { padding: 14, borderRadius: R.sm, backgroundColor: on ? C.surface : C.card, borderWidth: 2, borderColor: on ? C.ink : 'transparent', marginBottom: 8 }]}>
            <View style={{ flex: 1 }}><Text style={st.b}>{l.name}</Text><Text style={st.small}>{l.ids.length} place{l.ids.length === 1 ? '' : 's'}</Text></View>
            {on ? <Icon name="checkmark" /> : null}
          </Tap>
        );
      })}
      <Text style={[st.b, { marginTop: 10 }]}>New collection</Text>
      <View style={[st.row, { marginTop: 8 }]}>
        <TextInput value={name} onChangeText={setName} placeholder="Rainy days, study spots…" placeholderTextColor={C.ink2} accessibilityLabel="New collection name" returnKeyType="done" onSubmitEditing={create}
          style={{ flex: 1, borderRadius: R.sm, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: C.ink }} />
        <Btn label="Create" onPress={create} style={[{ minHeight: 48 }, !name.trim() && { opacity: 0.4 }]} />
      </View>
      <Btn kind="ghost" label="Done" onPress={A.closeSheet} style={{ marginTop: 16 }} />
    </>
  );
}

export function Sheets() {
  const insets = useSafeAreaInsets();
  const s = U.sheet;
  const p = s && s.id ? P(s.id) : null;
  let body = null;
  if (s) {
    if (s.kind === 'rank') body = s.step === 'done' ? <RankDone key={s.id} s={s} p={p} /> : <RankFeel s={s} p={p} />;
    else if (s.kind === 'checkin') body = <Checkin s={s} p={p} />;
    else if (s.kind === 'report') body = <Report s={s} p={p} />;
    else if (s.kind === 'lists') body = <ListPicker s={s} p={p} />;
    else body = <TypePicker />;
  }
  return (
    <Modal visible={!!s} transparent animationType="slide" onRequestClose={A.closeSheet} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(30,28,25,0.45)' }} onPress={A.closeSheet} accessibilityLabel="Close" />
        <View style={{ maxHeight: '92%', width: '100%', maxWidth: Platform.OS === 'web' ? 430 : undefined, alignSelf: 'center', backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' }}>
          <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 22 + insets.bottom }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {body}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
