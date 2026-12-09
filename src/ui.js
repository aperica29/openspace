import * as React from 'react';
import { MaterialCommunityIcons as DoodleIcons } from '@expo/vector-icons';
/* Shared building blocks. */
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './text';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { CSS_EASE_OUT, DUR } from './motion';
import { Ionicons } from '@expo/vector-icons';
import { C, HUES, R } from './theme';
import { TYPES } from './data';
import { A, AREAS, SORTS, U, chatCount, fmt, hereCount, hoursText, isOpen, meta, scoreColor } from './store';

const APressable = Animated.createAnimatedComponent(Pressable);
const PRESS = { transitionProperty: ['transform', 'opacity', 'backgroundColor', 'borderColor'], transitionDuration: DUR.press, transitionTimingFunction: CSS_EASE_OUT };

/* Every tappable thing. Responds the moment a finger lands: dips to 97% and dims, then settles back. */
// A second tap within 300ms is ignored everywhere, so a double-tap can't fire twice
// or land on whatever appears underneath once a sheet closes.
let lastPress = 0;
const once = (fn) => fn && ((e) => { const now = Date.now(); if (now - lastPress < 300) return; lastPress = now; fn(e); });

export function Tap({ style, onPress, label, role = 'button', state, disabled, children, hitSlop }) {
  const [down, setDown] = useState(false);
  const reduced = useReducedMotion();
  return (
    <APressable
      onPress={once(onPress)}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      pressRetentionOffset={14}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={state}
      style={[style, PRESS, { transform: [{ scale: down && !reduced ? 0.97 : 1 }] }, down && { opacity: 0.7 }, disabled && { opacity: 0.3 }]}
    >
      {children}
    </APressable>
  );
}

export const Icon = ({ name, size = 22, color = C.ink }) => <Ionicons name={name} size={size} color={color} />;

/* Placeholder illustration: a sun and a hill in the place type's colours. */
const DOODLE = { cafe: 'coffee-outline', library: 'notebook-outline', park: 'tree-outline', games: 'chess-knight', maker: 'palette-outline', community: 'account-group-outline', books: 'book-open-page-variant-outline', market: 'glass-cocktail' };
export function Art({ place, hue, style }) {
  const h = hue || TYPES[place.type].hue;
  const [a, b] = HUES[h];
  const [box, setBox] = React.useState(0);
  return (
    <View onLayout={(e) => setBox(Math.min(e.nativeEvent.layout.width, e.nativeEvent.layout.height))} style={[{ backgroundColor: a, borderRadius: R.sm, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={{ position: 'absolute', width: '70%', aspectRatio: 1, borderRadius: 9999, backgroundColor: b, right: '-18%', top: '-30%' }} />
      <View style={{ position: 'absolute', width: '45%', aspectRatio: 1, borderRadius: 9999, backgroundColor: b, left: '-12%', bottom: '-22%' }} />
      {box && place ? <DoodleIcons name={DOODLE[place.type]} size={box * 0.5} style={{ marginBottom: box * 0.12 }} color={h === 'c4' || h === 'c3' ? '#FFFFFF' : '#232323'} /> : null}
    </View>
  );
}

export function Score({ v, size = 46 }) {
  const color = scoreColor(v, C);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 3, borderColor: color, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: C.ink, fontWeight: '800', fontSize: size > 50 ? 19 : size < 42 ? 13 : 15, fontVariant: ['tabular-nums'] }}>{fmt(v)}</Text>
    </View>
  );
}

const PULSE = { animationName: { from: { opacity: 1 }, to: { opacity: 0.3 } }, animationDuration: 900, animationIterationCount: 'infinite', animationDirection: 'alternate', animationTimingFunction: 'ease-in-out' };
export function LiveDot() {
  const reduced = useReducedMotion();
  return <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.live }, reduced ? null : PULSE]} />;
}
export function Live({ place, text }) {
  return (
    <View style={st.row6}>
      <LiveDot />
      <Text style={{ fontWeight: '700', fontSize: 13, color: C.ink }}>{text || `${hereCount(place)} here now`}</Text>
    </View>
  );
}

/* The social signal shown on every card: is anyone open to chat, and how many people are there. Counts only, no names. */
export function Social({ place }) {
  const open = isOpen(place), chat = open ? chatCount(place) : 0;
  const text = !open ? 'Closed right now' : chat ? `${chat} open to chat · ${hereCount(place)} here now` : `No one open to chat · ${hereCount(place)} here now`;
  return (
    <View style={st.row6}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: chat ? C.live : C.ink2 }} />
      <Text style={{ fontWeight: chat ? '700' : '400', fontSize: 13, color: chat ? C.ink : C.ink2, flexShrink: 1 }}>{text}</Text>
    </View>
  );
}
export const Tags = ({ place, max = 2 }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
    {place.tags.slice(0, max).map((t) => (
      <View key={t} style={{ borderWidth: 1, borderColor: C.ink2, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: C.surface }}><Text style={{ fontSize: 12, color: C.ink }}>{t}</Text></View>
    ))}
  </View>
);

export function Chip({ label, on, onPress, icon, role, state }) {
  const body = (
    <>
      {icon ? <Icon name={icon} size={16} color={on ? C.bg : C.ink} /> : null}
      <Text style={{ fontSize: 14, fontWeight: '600', color: on ? C.bg : C.ink }}>{label}</Text>
    </>
  );
  const style = [st.chip, on && { backgroundColor: C.ink, borderColor: C.ink }];
  if (!onPress) return <View style={style}>{body}</View>;
  return <Tap style={style} onPress={onPress} role={role} state={state ?? { selected: !!on }}>{body}</Tap>;
}
export const ChipRow = ({ children, style }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[{ marginHorizontal: -18, flexGrow: 0 }, style]} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}>
    {children}
  </ScrollView>
);
export const ChipWrap = ({ children, style }) => <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, style]}>{children}</View>;

export function Btn({ label, onPress, icon, kind, style }) {
  const ghost = kind === 'ghost', on = kind === 'on';
  const fg = ghost ? C.ink : C.accentInk;
  return (
    <Tap onPress={onPress} style={[st.btn, ghost && { backgroundColor: C.card }, on && { backgroundColor: C.good }, style]}>
      {icon ? <Icon name={icon} size={20} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '800', fontSize: 16 }}>{label}</Text>
    </Tap>
  );
}

export function FilterChips({ sort }) {
  const f = U.filters;
  return (
    <ChipRow>
      {sort ? <Chip icon="swap-vertical" label={SORTS[U.sort]} on={U.sort !== 'default'} onPress={A.nextSort} /> : null}
      <Chip icon="location-outline" label={f.area ? AREAS[f.area].label : 'All areas'} on={!!f.area} onPress={A.nextArea} />
      <Chip icon="options-outline" label={f.type ? TYPES[f.type].label : 'Type'} on={!!f.type} onPress={A.typeSheet} />
      <Chip icon="chatbubbles-outline" label="Open to chat" on={f.chat} onPress={() => A.filter('chat')} />
      <Chip label="Open now" on={f.open} onPress={() => A.filter('open')} />
      <Chip label="Free to sit" on={f.free} onPress={() => A.filter('free')} />
      <Chip label="Under 12 min walk" on={f.near} onPress={() => A.filter('near')} />
    </ChipRow>
  );
}

export function PlaceCard({ place, score, sub, style }) {
  return (
    <Tap style={[st.pcard, style]} onPress={() => A.place(place.id)} label={`${place.name}, score ${fmt(score)}`}>
      <Art place={place} style={{ width: 92, height: 78 }} />
      <View style={{ flex: 1 }}>
        <Text style={st.h3}>{place.name}</Text>
        <Text style={st.small}>{meta(place)} · {hoursText(place)}</Text>
        <View style={{ marginTop: 6 }}><Social place={place} /></View>
        <Tags place={place} />
        {sub ? <View style={{ marginTop: 6 }}>{sub}</View> : null}
      </View>
      <Score v={score} />
    </Tap>
  );
}

/* Small labelled action. Every add, save and hide action carries a word, not just an icon; the primary one is filled. */
export function Act({ icon, label, onPress, primary, a11y }) {
  const fg = primary ? C.accentInk : C.ink;
  return (
    <Tap onPress={onPress} label={a11y || label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 36, paddingHorizontal: 12, borderRadius: 999, backgroundColor: primary ? C.accent : C.surface, borderWidth: 1, borderColor: primary ? C.accent : C.line }}>
      <Icon name={icon} size={16} color={fg} />
      <Text style={{ fontSize: 13, fontWeight: '700', color: fg }}>{label}</Text>
    </Tap>
  );
}

export const H2 = ({ children, action, onAction }) => (
  <View style={st.h2row}>
    <Text style={st.h2}>{children}</Text>
    {action ? <Tap onPress={onAction} hitSlop={10}><Text style={{ color: C.accent, fontWeight: '700', fontSize: 14 }}>{action}</Text></Tap> : null}
  </View>
);

export const Privacy = ({ children, style }) => (
  <View style={[st.privacy, style]}>
    <Icon name="lock-closed-outline" size={18} color={C.ink2} />
    <Text style={[st.small, { flex: 1 }]}>{children}</Text>
  </View>
);

export const Empty = ({ hue = 'c2', text, children }) => (
  <View style={{ alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 }}>
    <Art hue={hue} style={{ width: 120, height: 100, marginBottom: 16 }} />
    <Text style={{ color: C.ink2, textAlign: 'center', fontSize: 15 }}>{text}</Text>
    {children}
  </View>
);

export const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  row6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { color: C.ink2, fontSize: 14 },
  h1: { color: C.ink, fontSize: 26, fontWeight: '800', lineHeight: 31 },
  h2row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 26, marginBottom: 12 },
  h2: { color: C.ink, fontSize: 19, fontWeight: '800' },
  h3: { color: C.ink, fontSize: 16, fontWeight: '800', lineHeight: 20 },
  body: { color: C.ink, fontSize: 15, lineHeight: 21 },
  b: { color: C.ink, fontSize: 15, fontWeight: '700' },
  small: { color: C.ink2, fontSize: 13, lineHeight: 18 },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16 },
  white: { backgroundColor: C.surface, borderRadius: R.lg, padding: 16 },
  pcard: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 52, borderRadius: 999, backgroundColor: C.accent, paddingHorizontal: 20 },
  privacy: { flexDirection: 'row', gap: 10, backgroundColor: C.card, borderRadius: R.sm, padding: 12 },
  iconbtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  anon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  line: { borderBottomWidth: 1, borderBottomColor: C.line },
});
