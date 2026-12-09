/* First-run flow: what the app is, the privacy promise, then a few questions that shape picks. */
import { useRef, useState } from 'react';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { DUR, EASE_OUT, Pop, Segment } from './motion';
import { ScrollView, View } from 'react-native';
import { Text } from './text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, HUES, R } from './theme';
import { APP_NAME, PLACES, TYPES } from './data';
import { A, COMFORT, GOALS, S, meta } from './store';
import { Art, Btn, Chip, ChipWrap, Icon, Tap, st } from './ui';

const STEPS = ['welcome', 'find', 'privacy', 'interests', 'comfort', 'been', 'goal', 'done'];
const FEELS = [['liked', 'emoticon-happy-outline', C.good, 'Liked it'], ['fine', 'emoticon-neutral-outline', C.ok, 'It was fine'], ['bad', 'emoticon-sad-outline', C.bad, 'Not for me']];

/* Big friendly illustration at the top of the intro steps. */
function Hero({ hue, variant }) {
  return <Art hue={hue} variant={variant} style={{ height: 220, borderRadius: 28, marginBottom: 28 }} />;
}
const Bullet = ({ icon, title, text }) => (
  <View style={{ flexDirection: 'row', gap: 14, marginBottom: 18 }}>
    <View style={[st.anon, { backgroundColor: C.surface }]}><Icon name={icon} size={20} /></View>
    <View style={{ flex: 1 }}><Text style={st.b}>{title}</Text><Text style={st.small}>{text}</Text></View>
  </View>
);

export function Onboarding() {
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const [interests, setInterests] = useState(S.prefs?.interests || []);
  const [comfort, setComfort] = useState(S.prefs?.comfort || 'smalltalk');
  const [feels, setFeels] = useState({});
  const [goal, setGoal] = useState(S.goal || 3);
  const step = STEPS[i];
  const dir = useRef(1);
  const go = (n) => { dir.current = n > i ? 1 : -1; setI(n); };
  const next = () => go(Math.min(i + 1, STEPS.length - 1));
  const finish = () => A.finishOnboarding({ interests, comfort, feels, goal });
  const toggleInterest = (k) => setInterests(interests.includes(k) ? interests.filter((x) => x !== k) : [...interests, k]);
  const setFeel = (id, b) => { const f = { ...feels }; if (f[id] === b) delete f[id]; else f[id] = b; setFeels(f); };
  const nBeen = Object.keys(feels).length;

  let body, cta = 'Continue', ok = true, onCta = next, skip = null;
  if (step === 'welcome') {
    cta = 'Get started';
    body = (
      <>
        <Hero hue="c1" variant={0} />
        <Text style={st.eyebrow}>{APP_NAME}</Text>
        <Text style={[st.h1, { fontSize: 32, lineHeight: 38, marginTop: 4 }]}>Track</Text>
        <Text style={[st.body, { color: C.ink2, marginTop: 12, fontSize: 17, lineHeight: 24 }]}>
          Keep a ranked list of every place you go that is not home, class or work, and a list of the ones you want to try.
        </Text>
      </>
    );
  } else if (step === 'find') {
    body = (
      <>
        <Hero hue="c3" variant={2} />
        <Text style={[st.h1, { fontSize: 32, lineHeight: 38 }]}>Find</Text>
        <Text style={[st.body, { color: C.ink2, marginTop: 12, fontSize: 17, lineHeight: 24 }]}>
          See how many people are somewhere right now, whether there are seats, and if it is the kind of room where people talk.
        </Text>
      </>
    );
  } else if (step === 'privacy') {
    cta = 'Sounds good';
    body = (
      <>
        <Hero hue="c2" variant={1} />
        <Text style={[st.h1, { fontSize: 32, lineHeight: 38 }]}>Stay private</Text>
        <Text style={[st.body, { color: C.ink2, marginTop: 8, marginBottom: 20, fontSize: 17 }]}>No profiles. No followers.</Text>
        <Bullet icon="people-outline" title="You are counted, never named" text="When you check in, a place's number goes up by one. Nobody can see that it was you." />
        <Bullet icon="chatbubble-outline" title="Tips are anonymous" text="Other people see what you wrote and roughly how often you go. Nothing else." />
        <Bullet icon="lock-closed-outline" title="Your lists are yours" text="Rankings, notes and visit history stay on this phone. There is no account to make." />
      </>
    );
  } else if (step === 'interests') {
    ok = interests.length > 0;
    body = (
      <>
        <Text style={st.h1}>What kind of places do you like?</Text>
        <Text style={[st.small, { marginTop: 6, marginBottom: 18, fontSize: 15 }]}>Pick as many as you want. You can change this later.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {Object.entries(TYPES).map(([k, t], n) => {
            const on = interests.includes(k);
            return (
              <Tap key={k} style={{ width: '47%', flexGrow: 1 }} onPress={() => toggleInterest(k)} role="checkbox" state={{ checked: on }} label={t.label}>
                <Art hue={t.hue} variant={n % 3} style={{ height: 96, borderWidth: 3, borderColor: on ? C.ink : 'transparent' }} />
                <View style={{ position: 'absolute', left: 10, bottom: 10, backgroundColor: C.surface, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
                  <Text style={{ fontWeight: '800', fontSize: 14, color: C.ink }}>{t.label}</Text>
                </View>
                {on ? <View style={{ position: 'absolute', right: 10, top: 10, width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Icon name="checkmark" size={16} color={C.bg} /></View> : null}
              </Tap>
            );
          })}
        </View>
      </>
    );
  } else if (step === 'comfort') {
    body = (
      <>
        <Text style={st.h1}>How social do you want it?</Text>
        <Text style={[st.small, { marginTop: 6, marginBottom: 18, fontSize: 15 }]}>There is no wrong answer. Some days you just want people nearby.</Text>
        {Object.entries(COMFORT).map(([k, c]) => {
          const on = comfort === k;
          return (
            <Tap key={k} role="radio" state={{ checked: on }} onPress={() => setComfort(k)}
              style={[st.row, { padding: 18, borderRadius: R.lg, backgroundColor: on ? C.surface : C.card, borderWidth: 2, borderColor: on ? C.ink : 'transparent', marginBottom: 10 }]}>
              <View style={{ flex: 1 }}><Text style={[st.b, { fontSize: 17 }]}>{c.t}</Text><Text style={[st.small, { fontSize: 14 }]}>{c.d}</Text></View>
              {on ? <Icon name="checkmark-circle" size={26} /> : null}
            </Tap>
          );
        })}
      </>
    );
  } else if (step === 'been') {
    cta = nBeen ? `Add ${nBeen} place${nBeen > 1 ? 's' : ''}` : 'Continue';
    skip = nBeen ? null : 'I have not been to any of these';
    body = (
      <>
        <Text style={st.h1}>Been to any of these?</Text>
        <Text style={[st.small, { marginTop: 6, marginBottom: 10, fontSize: 15 }]}>Tap how each one felt. This starts your list and teaches us your taste.</Text>
        {PLACES.slice(0, 9).map((p) => (
          <View key={p.id} style={[st.line, st.row, { paddingVertical: 12 }]}>
            <View style={{ flex: 1 }}><Text style={st.h3}>{p.name}</Text><Text style={st.small}>{meta(p)}</Text></View>
            {FEELS.map(([b, icon, color, label]) => {
              const on = feels[p.id] === b;
              return (
                <Tap key={b} onPress={() => setFeel(p.id, b)} role="radio" state={{ checked: on }} label={`${p.name}: ${label}`} hitSlop={4}
                  style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? color : C.card }}>
                  <MaterialCommunityIcons name={icon} size={24} color={on ? (b === 'fine' ? C.ink : '#fff') : C.ink2} />
                </Tap>
              );
            })}
          </View>
        ))}
      </>
    );
  } else if (step === 'goal') {
    body = (
      <>
        <Hero hue="c3" variant={2} />
        <Text style={st.h1}>How often do you want to get out?</Text>
        <Text style={[st.small, { marginTop: 6, marginBottom: 18, fontSize: 15 }]}>A visit counts when you check in somewhere. Only you see your progress.</Text>
        <ChipWrap>
          {GOALS.map((g) => <Chip key={g} label={`${g} time${g > 1 ? 's' : ''} a week`} on={goal === g} role="radio" state={{ checked: goal === g }} onPress={() => setGoal(g)} />)}
        </ChipWrap>
      </>
    );
  } else {
    cta = 'Show me places'; onCta = finish;
    body = (
      <>
        <View style={{ height: 220, borderRadius: 28, marginBottom: 28, backgroundColor: HUES.c1[0], alignItems: 'center', justifyContent: 'center' }}>
          <Pop style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}><Icon name="checkmark" size={52} color={C.good} /></Pop>
        </View>
        <Text style={st.h1}>You are set.</Text>
        <Text style={[st.body, { color: C.ink2, marginTop: 10, fontSize: 17, lineHeight: 24 }]}>
          {nBeen ? `${nBeen} place${nBeen > 1 ? 's are' : ' is'} on your list. ` : ''}We picked a few spots to start with. The goal is {goal} visit{goal > 1 ? 's' : ''} a week.
        </Text>
      </>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 8 }}>
      <View style={[st.row, { paddingHorizontal: 18, height: 44 }]}>
        {i > 0 ? <Tap onPress={() => go(i - 1)} label="Back" hitSlop={10} style={{ width: 36 }}><Icon name="chevron-back" size={26} /></Tap> : <View style={{ width: 36 }} />}
        <View style={{ flex: 1, flexDirection: 'row', gap: 6 }} accessible accessibilityLabel={`Step ${i + 1} of ${STEPS.length}`}>
          {STEPS.map((s, n) => <Segment key={s} on={n <= i} color={C.ink} style={{ flex: 1, height: 6, borderRadius: 3 }} />)}
        </View>
        <View style={{ width: 36 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Animated.View key={step} entering={(dir.current > 0 ? FadeInRight : FadeInLeft).duration(DUR.enter).easing(EASE_OUT)}>{body}</Animated.View>
      </ScrollView>
      <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 16), gap: 6 }}>
        {!ok ? <Text style={[st.small, { textAlign: 'center' }]}>Pick at least one to continue.</Text> : null}
        <Btn label={cta} onPress={ok ? onCta : undefined} style={!ok ? { opacity: 0.4 } : null} />
        {skip ? <Tap onPress={next} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.ink2, fontWeight: '700' }}>{skip}</Text></Tap> : null}
      </View>
    </View>
  );
}
