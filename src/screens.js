/* The five tabs and the place page. */
import { useState } from 'react';
import { Linking } from 'react-native';
import { ScrollView, Share, View } from 'react-native';
import { Text, TextInput } from './text';
import { MapView, Marker } from './maps';
import { confirm } from './confirm';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R } from './theme';
import { Fill, Segment } from './motion';
import { APP_NAME, FEED, GENERIC_REVIEWS, LABELS, REVIEWS, TYPES } from './data';
import {
  A, CENTER, COMFORT, P, S, SORTS, U, ago, allPlaces, amGoing, amHere, beenAll, coord, goingCount, regScore, sorted, weekStreak, bucketOf, chatCount, filtered, fmt, hereCount, hoursText, isOpen,
  meta, myScore, recScore, shownScore, starter, vibe, visitsThisWeek, welcoming,
} from './store';
import { Act, Art, Btn, Chip, ChipRow, ChipWrap, Empty, FilterChips, H2, Icon, Live, PlaceCard, Privacy, Score, Social, Tags, Tap, st } from './ui';

function Screen({ children, flush }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: flush ? 0 : insets.top + 12, paddingHorizontal: flush ? 0 : 18, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

/* ---------- Home ---------- */
export function Home() {
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const busy = [...allPlaces()].filter((p) => isOpen(p) && p.here > 0).sort((a, b) => b.here - a.here).slice(0, 6);
  const been = beenAll();
  const picks = allPlaces().filter((p) => !been.includes(p.id)).sort((a, b) => recScore(b) - recScore(a)).slice(0, 3);
  const wk = visitsThisWeek(), goal = S.goal;
  const here = S.checkin ? P(S.checkin.id) : null;
  return (
    <Screen>
      <View style={st.between}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: C.accent, textTransform: 'uppercase' }}>{APP_NAME}</Text>
        <Tap style={[st.iconbtn, { backgroundColor: C.card, shadowOpacity: 0, elevation: 0 }]} onPress={() => A.open('updates')} label="Updates"><Icon name="notifications-outline" /></Tap>
      </View>
      <Tap onPress={() => A.tab('search')} label="Search places" style={[st.row, { backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line, borderRadius: 999, paddingHorizontal: 16, minHeight: 48, marginTop: 12 }]}>
        <Icon name="search" size={20} color={C.ink2} /><Text style={{ color: C.ink2, fontSize: 16 }}>Search a place, type, or vibe</Text>
      </Tap>
      <ChipRow style={{ marginTop: 12 }}>
        <Chip icon="sparkles-outline" label="For you" onPress={() => A.quick('recs')} />
        <Chip icon="time-outline" label="Open now" onPress={() => A.quick('open')} />
        <Chip icon="trending-up" label="Trending" onPress={() => A.quick('trending')} />
        <Chip icon="cafe-outline" label="Free to sit" onPress={() => A.quick('free')} />
      </ChipRow>
      <Text style={[st.eyebrow, { marginTop: 22 }]}>{greet}</Text>
      <Text style={st.h1}>Where do you want to be today?</Text>

      {here ? (
        <Tap style={[st.white, { marginTop: 16 }]} onPress={() => A.place(here.id)}>
          <View style={st.between}>
            <View style={{ flex: 1 }}>
              <Text style={st.b}>You're at {here.name}</Text>
              <Text style={st.small}>with {here.here} others{S.checkin.open ? ' · open to chat' : ''}</Text>
            </View>
            <Live place={here} />
          </View>
        </Tap>
      ) : null}

      <View style={[st.card, { marginTop: 16 }]}>
        <View style={st.between}>
          <Text style={st.b}>This week</Text>
          <Text style={st.small}>{Math.min(wk, goal)} of {goal} visits</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          {Array.from({ length: goal }, (_, i) => <Segment key={i} on={i < wk} style={{ flex: 1, height: 10, borderRadius: 5 }} />)}
        </View>
        <Text style={[st.small, { marginTop: 10 }]}>
          {wk >= goal ? 'You hit your goal this week. That is the habit.' : 'Check in somewhere to count a visit. Only you see this.'}
        </Text>
      </View>

      <Tap onPress={() => A.open('recap')} style={{ marginTop: 12 }} label="Open your monthly recap">
        <Art hue="c6" variant={2} style={{ height: 84, borderRadius: R.lg }} />
        <View style={{ position: 'absolute', left: 16, right: 16, top: 0, bottom: 0, justifyContent: 'center' }}>
          <Text style={{ fontSize: 17, fontWeight: '800', color: C.ink }}>Your {new Date().toLocaleDateString(undefined, { month: 'long' })} recap</Text>
          <Text style={{ fontSize: 13, color: C.ink }}>See where you spent your time this month</Text>
        </View>
      </Tap>

      <H2 action="See map" onAction={() => A.tab('map')}>Busy right now</H2>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 18, alignItems: 'flex-start' }}>
        {busy.map((p) => (
          <Tap key={p.id} style={{ width: 200, backgroundColor: C.card, borderRadius: R.lg, padding: 10, paddingBottom: 14 }} onPress={() => A.place(p.id)}>
            <View>
              <Art place={p} style={{ width: '100%', height: 104, marginBottom: 10 }} />
              <View style={{ position: 'absolute', left: 8, bottom: 18, backgroundColor: C.surface, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Live place={p} />
              </View>
            </View>
            <Text style={st.h3}>{p.name}</Text>
            <Text style={st.small}>{vibe(p).mood} · {p.walk} min walk</Text>
          </Tap>
        ))}
      </ScrollView>

      <H2 action="Tune" onAction={() => A.tab('you')}>Picked for you</H2>
      {picks.map((p) => <PlaceCard key={p.id} place={p} score={recScore(p)} />)}

      <H2>Around you</H2>
      <Text style={[st.small, { marginTop: -6 }]}>What people nearby are doing. No names, no profiles.</Text>
      {[...S.myfeed, ...FEED].map((f, i) => <FeedItem key={f.place + f.kind + i} f={f} />)}
    </Screen>
  );
}

function FeedItem({ f }) {
  const p = P(f.place), saved = S.want.includes(p.id), been = !!bucketOf(p.id);
  const icon = { here: 'people-outline', want: 'bookmark-outline', trend: 'pulse-outline', rank: 'person-outline' }[f.kind];
  return (
    <View style={[st.line, { paddingVertical: 16 }]}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={st.anon}><Icon name={icon} size={20} color={C.ink2} /></View>
        <Tap style={{ flex: 1 }} onPress={() => A.place(p.id)}>
          {f.kind === 'rank' ? (
            <Text style={st.body}>{f.mine ? <Text style={{ fontWeight: '800' }}>You</Text> : f.who} ranked <Text style={{ fontWeight: '800' }}>{p.name}</Text></Text>
          ) : (
            <>
              <Text style={[st.body, { fontWeight: '800' }]}>{p.name}</Text>
              <Text style={[st.body, { color: C.ink2 }]}>{f.kind === 'here' ? `${hereCount(p)} people are here right now` : f.text}</Text>
            </>
          )}
          <Text style={st.small}>{p.hood} · {f.when || ago(f.at)}{f.mine ? ' · shown to others without your name' : ''}</Text>
        </Tap>
        {f.kind === 'rank' ? <Score v={f.score} /> : null}
      </View>
      {f.note ? <View style={{ backgroundColor: C.card, borderRadius: R.sm, padding: 12, marginTop: 10 }}><Text style={st.body}>{f.note}</Text></View> : null}
      <View style={{ flexDirection: 'row', gap: 22, marginTop: 10 }}>
        <Tap style={[st.row6, { minHeight: 36 }]} onPress={() => A.want(p.id)} state={{ selected: saved }}>
          <Icon name={saved ? 'bookmark' : 'bookmark-outline'} size={18} color={saved ? C.accent : C.ink2} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: saved ? C.accent : C.ink2 }}>{saved ? 'Saved' : 'Want to go'}</Text>
        </Tap>
        <Tap style={[st.row6, { minHeight: 36 }]} onPress={() => A.rank(p.id)}>
          <Icon name="checkmark" size={18} color={been ? C.accent : C.ink2} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: been ? C.accent : C.ink2 }}>{been ? 'Ranked' : 'Been here'}</Text>
        </Tap>
      </View>
    </View>
  );
}

/* ---------- Lists ---------- */
function NewCollection() {
  const [name, setName] = useState('');
  const create = () => { A.listCreate(name); setName(''); };
  return (
    <View style={[st.row, { marginTop: 14 }]}>
      <TextInput value={name} onChangeText={setName} placeholder="New collection name" placeholderTextColor={C.ink2} accessibilityLabel="New collection name" returnKeyType="done" onSubmitEditing={create}
        style={{ flex: 1, borderRadius: R.sm, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: C.ink }} />
      <Btn label="Create" onPress={create} style={[{ minHeight: 48 }, !name.trim() && { opacity: 0.4 }]} />
    </View>
  );
}
function Collections() {
  return (
    <>
      <Text style={[st.small, { marginTop: 4, marginBottom: 12 }]}>Private lists you make yourself. Nobody else sees them.</Text>
      {S.lists.map((l) => {
        const places = l.ids.map(P).filter(Boolean);
        return (
          <Tap key={l.id} style={[st.card, st.row, { marginBottom: 10 }]} onPress={() => A.open('list:' + l.id)}>
            <View style={{ flexDirection: 'row', width: 76 }}>
              {places.length ? places.slice(0, 3).map((p, i) => <Art key={p.id} place={p} style={{ width: 40, height: 40, borderRadius: 10, marginLeft: i ? -22 : 0, borderWidth: 2, borderColor: C.card }} />)
                : <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: C.line }} />}
            </View>
            <View style={{ flex: 1 }}><Text style={st.h3}>{l.name}</Text><Text style={st.small}>{places.length} place{places.length === 1 ? '' : 's'}</Text></View>
            <Icon name="chevron-forward" size={18} color={C.ink2} />
          </Tap>
        );
      })}
      {!S.lists.length ? <Empty hue="c5" text="No collections yet. Make one for rainy days, study spots, or places to take a friend." /> : null}
      <NewCollection />
    </>
  );
}
/* Beli-style starter list: quick add, save or dismiss for places you may already know. */
function Starter({ been }) {
  const n = been.length, target = 5;
  const sugg = allPlaces().filter((p) => !been.includes(p.id) && !S.want.includes(p.id) && !S.hidden.includes(p.id)).sort((a, b) => a.walk - b.walk).slice(0, 5);
  return (
    <>
      <View style={[st.card, { marginTop: 14 }]}>
        <Text style={st.small}>Your progress to</Text>
        <Text style={[st.b, { fontWeight: '800' }]}>Personal picks</Text>
        <Fill value={n / target} style={{ marginTop: 10 }} label={`${n} of ${target} places ranked`} />
        <Text style={[st.small, { marginTop: 8 }]}>{n ? `${target - n} more ranking${target - n > 1 ? 's' : ''} and your picks get sharper.` : 'Rank the first place you have been to get started.'}</Text>
      </View>
      {sugg.length ? (
        <>
          <Text style={[st.b, { fontWeight: '800', marginTop: 20, color: C.accent }]}>Start here. Been to any of these?</Text>
          {sugg.map((p) => (
            <View key={p.id} style={[st.line, { paddingVertical: 12 }]}>
              <Tap onPress={() => A.place(p.id)}><Text style={st.h3}>{p.name}</Text><Text style={st.small}>{meta(p)} · {p.hood}</Text></Tap>
              <View style={{ marginTop: 4 }}><Social place={p} /></View>
              <View style={[st.row, { gap: 8, marginTop: 10 }]}>
                <Act primary icon="add" label="Rank it" a11y={`I have been to ${p.name}: rank it`} onPress={() => A.rank(p.id)} />
                <Act icon="bookmark-outline" label="Want to go" a11y={`Save ${p.name} to Want to go`} onPress={() => A.want(p.id)} />
                <Act icon="close" label="Hide" a11y={`Hide ${p.name}`} onPress={() => A.hide(p.id)} />
              </View>
            </View>
          ))}
        </>
      ) : null}
    </>
  );
}

export function Lists() {
  const tabs = { been: 'Been', want: 'Want to go', recs: 'For you', lists: 'Collections', trending: 'Trending' };
  const been = beenAll();
  let rows = [], scoreOf, emptyMsg = '';
  if (U.listTab === 'been') { rows = been.map(P); scoreOf = (p) => myScore(p.id); }
  else if (U.listTab === 'want') { rows = S.want.map(P).filter(Boolean); scoreOf = recScore; emptyMsg = 'Save places you want to try and they will wait for you here.'; }
  else if (U.listTab === 'recs') { rows = allPlaces().filter((p) => !been.includes(p.id)).sort((a, b) => recScore(b) - recScore(a)); scoreOf = recScore; }
  else if (U.listTab === 'trending') { rows = [...allPlaces()].sort((a, b) => b.here - a.here); scoreOf = (p) => p.avg; }
  const total = rows.length; rows = sorted(filtered(rows));
  const label = { been: 'Your score', want: 'How much we think you will like it', recs: 'How much we think you will like it', trending: 'Community score' }[U.listTab];
  const starter = U.listTab === 'been' && been.length < 5;
  return (
    <Screen>
      <Text style={st.h1}>Your places</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[st.line, { marginTop: 14, marginBottom: 12, marginHorizontal: -18, flexGrow: 0 }]} contentContainerStyle={{ gap: 20, paddingHorizontal: 18 }}>
        {Object.entries(tabs).map(([k, v]) => {
          const on = U.listTab === k;
          return (
            <Tap key={k} role="tab" state={{ selected: on }} onPress={() => A.listTab(k)} style={{ paddingVertical: 10, borderBottomWidth: 3, borderBottomColor: on ? C.ink : 'transparent' }}>
              <Text style={{ fontWeight: '800', fontSize: 15, color: on ? C.ink : C.ink2 }}>{v}</Text>
            </Tap>
          );
        })}
      </ScrollView>
      {U.listTab === 'lists' ? <Collections /> : (
        <>
          {total ? <FilterChips sort /> : null}
          {total ? <Text style={[st.small, { marginTop: 12 }]}>{label}</Text> : null}
          {rows.map((p, i) => (
            <Tap key={p.id} style={[st.line, st.row, { paddingVertical: 14, gap: 12 }]} onPress={() => A.place(p.id)}>
              <View style={{ flex: 1 }}>
                <Text style={st.h3}>{U.listTab === 'been' && U.sort === 'default' ? `${beenAll().indexOf(p.id) + 1}. ` : ''}{p.name}</Text>
                <Text style={st.small}>{meta(p)}</Text>
                <Text style={st.small}>{p.hood} · {hoursText(p)}</Text>
                <View style={{ marginTop: 4 }}><Social place={p} /></View>
                <Tags place={p} />
              </View>
              <Score v={scoreOf(p)} />
            </Tap>
          ))}
          {total && !rows.length ? (
            <Empty text="Nothing matches those filters."><Btn kind="ghost" label="Clear filters" onPress={A.clearFilters} style={{ marginTop: 14, minHeight: 44 }} /></Empty>
          ) : null}
          {!total && !starter ? (
            <Empty text={emptyMsg}><Btn label="Find a place" onPress={() => A.tab('search')} style={{ marginTop: 14, minHeight: 44 }} /></Empty>
          ) : null}
          {starter ? <Starter been={been} /> : null}
        </>
      )}
    </Screen>
  );
}

/* ---------- Search ---------- */
function SearchRow({ p, recent }) {
  const saved = S.want.includes(p.id), been = !!bucketOf(p.id);
  return (
    <View style={[st.line, st.row, { paddingVertical: 12 }]}>
      <Icon name={recent ? 'time-outline' : 'location-outline'} size={20} color={C.ink2} />
      <Tap style={{ flex: 1 }} onPress={() => A.fromSearch(p.id)}>
        <Text style={st.h3}>{p.name}</Text>
        <Text style={st.small}>{TYPES[p.type].one} · {p.hood}</Text>
      </Tap>
      {recent ? (
        <Tap onPress={() => A.clearRecent(p.id)} label={`Remove ${p.name} from recents`} hitSlop={8} style={{ padding: 4 }}><Icon name="close" size={20} color={C.ink2} /></Tap>
      ) : (
        <>
          <Act primary={!been} icon={been ? 'checkmark' : 'add'} label={been ? 'Ranked' : 'Rank'} a11y={been ? `Rank ${p.name} again` : `I have been to ${p.name}: rank it`} onPress={() => A.rank(p.id)} />
          <Act icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? 'Saved' : 'Save'} a11y={saved ? `Unsave ${p.name}` : `Save ${p.name}`} onPress={() => A.want(p.id)} />
        </>
      )}
    </View>
  );
}

export function Search() {
  // Accents are ignored so "cafe" finds "café".
  const fold = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const q = fold(U.q.trim());
  const hits = q ? allPlaces().filter((p) => fold([p.name, TYPES[p.type].one, TYPES[p.type].label, p.hood, p.stay, p.cost, ...p.tags].join(' ')).includes(q)) : [];
  const recents = S.recents.map(P).filter(Boolean);
  return (
    <Screen>
      <Text style={st.h1}>Find a place</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line, borderRadius: 999, paddingHorizontal: 16, minHeight: 48, marginTop: 14 }}>
        <Icon name="search" size={20} color={C.ink2} />
        <TextInput
          value={U.q}
          onChangeText={A.query}
          placeholder="Name, type, or vibe"
          placeholderTextColor={C.ink2}
          accessibilityLabel="Search places"
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
          style={{ flex: 1, fontSize: 16, color: C.ink, paddingVertical: 10 }}
        />
      </View>
      {!q ? (
        <>
          {recents.length ? (
            <>
              <H2>Recents</H2>
              {recents.map((p) => <SearchRow key={p.id} p={p} recent />)}
            </>
          ) : null}
          <H2>Browse by type</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {Object.entries(TYPES).map(([k, t], i) => (
              <Tap key={k} style={{ width: '48%', flexGrow: 1 }} onPress={() => A.browse(k)} label={t.label}>
                <Art hue={t.hue} variant={i % 3} style={{ height: 84 }} />
                <View style={{ position: 'absolute', left: 10, bottom: 10, backgroundColor: C.surface, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
                  <Text style={{ fontWeight: '800', fontSize: 14, color: C.ink }}>{t.label}</Text>
                </View>
              </Tap>
            ))}
          </View>
          <H2>Looking for</H2>
          <ChipWrap>{LABELS.map((l) => <Chip key={l} label={l} onPress={() => A.query(l)} />)}</ChipWrap>
          <Btn kind="ghost" icon="add" label="Add a place we are missing" onPress={() => A.open('add')} style={{ marginTop: 26 }} />
        </>
      ) : hits.length ? (
        <>
          <Text style={[st.small, { marginTop: 16 }]}>{hits.length} place{hits.length > 1 ? 's' : ''}</Text>
          {hits.map((p) => <SearchRow key={p.id} p={p} />)}
          <Tap onPress={() => A.open('add')} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}><Text style={{ color: C.accent, fontWeight: '700' }}>Can't find a place? Add it</Text></Tap>
        </>
      ) : (
        <Empty hue="c5" text={`No places match “${U.q}”. Try a type like café or a vibe like quiet.`}>
          <Btn icon="add" label="Add it yourself" onPress={() => A.open('add')} style={{ marginTop: 16, minHeight: 46 }} />
        </Empty>
      )}
    </Screen>
  );
}

/* ---------- Map ---------- */
export function MapScreen() {
  const insets = useSafeAreaInsets();
  const shown = filtered(allPlaces()), sel = U.mapSel && shown.find((p) => p.id === U.mapSel);
  return (
    <View style={{ flex: 1, backgroundColor: C.map }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{ ...CENTER, latitudeDelta: 0.052, longitudeDelta: 0.052 }}
        userInterfaceStyle="light"
        showsPointsOfInterest={false}
        showsCompass={false}
        toolbarEnabled={false}
      >
        {shown.map((p) => {
          const on = U.mapSel === p.id;
          return (
            <Marker key={p.id + (on ? '-on' : '') + hereCount(p)} coordinate={coord(p)} onPress={() => A.mapSel(p.id)} zIndex={on ? 2 : 1} accessibilityLabel={`${p.name}, ${hereCount(p)} here now${welcoming(p) ? `, ${chatCount(p)} open to chat` : ''}`}>
              <View style={{ alignItems: 'center', padding: 4 }}>
                <View style={on ? { transform: [{ scale: 1.2 }] } : null}><Score v={shownScore(p)} size={40} /></View>
                {/* Green pill with a chat bubble = someone there is open to chat. Grey = nobody is right now. */}
                <View style={{ marginTop: -6, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: on ? C.ink : welcoming(p) ? C.live : C.line, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 1 }}>
                  {welcoming(p) ? <Icon name="chatbubbles" size={10} color={on ? '#fff' : C.ink} /> : null}
                  <Text style={{ color: on ? '#fff' : C.ink, fontSize: 10, fontWeight: '800' }}>{hereCount(p)}</Text>
                </View>
                <View style={{ marginTop: 2, maxWidth: 104, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 6, paddingHorizontal: 4, paddingVertical: 1 }}>
                  <Text numberOfLines={1} style={{ fontSize: 10, fontWeight: '600', color: C.ink }}>{p.name}</Text>
                </View>
              </View>
            </Marker>
          );
        })}
      </MapView>
      <View style={{ position: 'absolute', top: insets.top + 8, left: 18, right: 18 }}><FilterChips /></View>
      <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12 }}>
        {sel ? (
          <PlaceCard place={sel} score={shownScore(sel)} style={{ backgroundColor: C.surface, marginBottom: 0, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 }} />
        ) : (
          <View style={st.white}><Text style={st.small}><Text style={{ fontWeight: '800', color: C.ink }}>Live map. </Text>{U.filters.area === 'ucla' ? 'UCLA is a proposed expansion. No places there yet: tap the area chip to switch.' : !shown.length ? 'Nothing matches those filters. Tap a chip to turn it off.' : 'Each pin shows your score and how many people are there now. A yellow pill with a chat bubble means someone there is open to chat. Tap a pin.'}</Text></View>
        )}
      </View>
    </View>
  );
}

/* ---------- You ---------- */
const Stat3 = ({ items, style }) => (
  <View style={[{ flexDirection: 'row', gap: 8 }, style]}>
    {items.map(([n, l]) => (
      <View key={l} style={{ flex: 1, backgroundColor: C.card, borderRadius: R.sm, paddingVertical: 12, paddingHorizontal: 4, alignItems: 'center' }}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }}>{n}</Text>
        <Text style={{ fontSize: 12, color: C.ink2, textAlign: 'center' }}>{l}</Text>
      </View>
    ))}
  </View>
);

export function You() {
  const been = beenAll(), top = been.slice(0, 3).map(P);
  const types = {}; been.forEach((id) => { const t = TYPES[P(id).type].label; types[t] = (types[t] || 0) + 1; });
  const typeRows = Object.entries(types).sort((a, b) => b[1] - a[1]);
  const labelCounts = {}; been.forEach((id) => (S.labels[id] || []).forEach((l) => { labelCounts[l] = (labelCounts[l] || 0) + 1; }));
  const topLabels = Object.entries(labelCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const visits = [...S.visits].filter((v) => P(v.id)).sort((a, b) => b.at - a.at).slice(0, 3);
  const streak = weekStreak();
  return (
    <Screen>
      <View style={st.between}>
        <Text style={st.h1}>You</Text>
        <Tap style={[st.iconbtn, { backgroundColor: C.card, shadowOpacity: 0, elevation: 0 }]} onPress={() => A.open('settings')} label="Settings"><Icon name="settings-outline" /></Tap>
      </View>
      <Privacy style={{ marginTop: 14 }}>
        <Text style={{ fontWeight: '800', color: C.ink }}>Only you can see this page. </Text>
        There are no public profiles. Other people see your scores and check-ins only as part of a place's totals.
      </Privacy>
      <Stat3 style={{ marginTop: 14 }} items={[[been.length, 'places been'], [`${Math.min(visitsThisWeek(), S.goal)}/${S.goal}`, 'visits this week'], [streak, streak === 1 ? 'week streak' : 'weeks in a row']]} />

      <View style={{ marginTop: 8 }}>
        {[['checkmark-circle-outline', 'Been', been.length, 'been'], ['bookmark-outline', 'Want to go', S.want.length, 'want'], ['heart-outline', 'Picks for you', null, 'recs'], ['albums-outline', 'Collections', S.lists.length, 'lists']].map(([icon, label, n, k]) => (
          <Tap key={k} style={[st.line, st.row, { paddingVertical: 14, gap: 14 }]} onPress={() => A.goList(k)}>
            <Icon name={icon} /><Text style={[st.b, { flex: 1 }]}>{label}</Text>
            {n != null ? <Text style={[st.b, { fontWeight: '800' }]}>{n}</Text> : null}
            <Icon name="chevron-forward" size={18} color={C.ink2} />
          </Tap>
        ))}
      </View>

      <H2 action={top.length ? 'All' : null} onAction={() => A.tab('lists')}>Your top places</H2>
      {top.length
        ? top.map((p) => <PlaceCard key={p.id} place={p} score={myScore(p.id)} sub={<Text style={st.small} numberOfLines={2}>{S.notes[p.id] || p.hood}</Text>} />)
        : <View style={st.card}><Text style={st.small}>Nothing ranked yet. When you have been somewhere, tap the plus on its page to rank it.</Text></View>}

      {typeRows.length ? (
        <>
          <H2>Your taste</H2>
          <View style={st.card}>
            {typeRows.map(([t, n]) => (
              <View key={t} style={[st.row, { marginBottom: 8 }]}>
                <Text style={[st.small, { width: 110, color: C.ink }]}>{t}</Text>
                <Fill value={n / typeRows[0][1]} color={C.accent} style={{ flex: 1 }} />
                <Text style={[st.small, { width: 18, textAlign: 'right' }]}>{n}</Text>
              </View>
            ))}
            {topLabels.length ? <Text style={[st.small, { marginTop: 6 }]}>You look for: {topLabels.map(([l]) => l.toLowerCase()).join(', ')}.</Text> : null}
          </View>
        </>
      ) : null}

      <H2 action={S.visits.length ? 'All' : null} onAction={() => A.open('history')}>Recent visits</H2>
      {visits.length ? visits.map((v, i) => (
        <Tap key={v.at + '-' + i} style={[st.line, st.row, { paddingVertical: 12 }]} onPress={() => A.place(v.id)}>
          <View style={st.anon}><Icon name="location-outline" size={20} color={C.ink2} /></View>
          <View style={{ flex: 1 }}><Text style={st.b}>{P(v.id).name}</Text><Text style={st.small}>{ago(v.at)}</Text></View>
        </Tap>
      )) : <View style={st.card}><Text style={st.small}>No visits yet. Check in at a place to count one toward your week.</Text></View>}

      <H2>How social do you want it?</H2>
      {Object.entries(COMFORT).map(([k, c]) => {
        const on = S.prefs.comfort === k;
        return (
          <Tap key={k} role="radio" state={{ checked: on }} onPress={() => A.comfort(k)}
            style={[st.row, { padding: 14, borderRadius: R.sm, backgroundColor: on ? C.surface : C.card, borderWidth: 2, borderColor: on ? C.ink : 'transparent', marginBottom: 8 }]}>
            <View style={{ flex: 1 }}><Text style={st.b}>{c.t}</Text><Text style={st.small}>{c.d}</Text></View>
            {on ? <Icon name="checkmark" /> : null}
          </Tap>
        );
      })}

      <H2>Places you are into</H2>
      <ChipWrap>{Object.entries(TYPES).map(([k, t]) => <Chip key={k} label={t.label} on={S.prefs.interests.includes(k)} onPress={() => A.interest(k)} />)}</ChipWrap>
      <Text style={[st.small, { marginTop: 10 }]}>These shape "Picked for you". Nobody else sees them.</Text>
    </Screen>
  );
}

/* ---------- Place ---------- */
const Bars = ({ values, dim, label }) => {
  const max = Math.max(...values, 0.001);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 70 }} accessible accessibilityLabel={label}>
      {values.map((v, i) => <View key={i} style={{ flex: 1, height: Math.max(2, (v / max) * 70), backgroundColor: C.accent, opacity: dim && !dim(i) ? 0.3 : 0.85, borderTopLeftRadius: 3, borderTopRightRadius: 3 }} />)}
    </View>
  );
};
const Axis = ({ labels }) => (
  <View style={[st.between, { marginTop: 4 }]}>{labels.map((l) => <Text key={l} style={{ fontSize: 11, color: C.ink2 }}>{l}</Text>)}</View>
);

export function Place({ id }) {
  const insets = useSafeAreaInsets();
  const p = P(id);
  if (!p) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  const mine = myScore(id), saved = S.want.includes(id), here = amHere(p), going = amGoing(p), v = vibe(p), all = beenAll(), start = starter(p);
  const reviews = p.mine ? [] : REVIEWS[id] || GENERIC_REVIEWS.map((r, i) => ({ ...r, score: Math.min(10, p.avg + (i ? -0.5 : 0.4)) }));
  const myNote = S.notes[id], myTip = S.tips[id], myLabels = S.labels[id] || [];
  const inLists = S.lists.filter((l) => l.ids.includes(id));
  const hist = Array.from({ length: 20 }, (_, i) => Math.exp(-((i / 2 + 0.25 - (p.avg || 0)) ** 2) / 3.2) + ((p.n * (i + 3)) % 7) / 60);
  const nowH = new Date().getHours();
  const busy = Array.from({ length: 16 }, (_, i) => { const hr = 8 + i; return hr >= p.h[0] && hr < p.h[1] ? 0.15 + Math.exp(-((hr - p.peak) ** 2) / 14) : 0; });
  const peak = `${p.peak % 12 || 12}${p.peak < 12 ? 'am' : 'pm'}`;
  const share = () => Share.share({ message: `${p.name} in ${p.hood}: ${p.blurb} ${p.cost === 'Free' ? 'Free to sit.' : p.stay + '.'}` }).catch(() => {});
  const directions = () => { const c = coord(p); Linking.openURL(`http://maps.apple.com/?ll=${c.latitude},${c.longitude}&q=${encodeURIComponent(p.name)}`).catch(() => {}); };
  const confirmUnrank = () => confirm('Remove from Been?', `Your score, note and tip for ${p.name} will be deleted.`, [
    { text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => A.unrank(id) },
  ]);
  const confirmDelete = () => confirm('Delete this place?', `${p.name} will be removed from the app, along with your ranking and visits there.`, [
    { text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => A.deletePlace(id) },
  ]);
  const scores = [
    { v: mine, t: mine != null ? 'Your score' : 'Rank it', d: mine != null ? `#${all.indexOf(id) + 1} of your ${all.length}` : 'Been here? Tap to rank', onPress: () => A.rank(id) },
    { v: recScore(p), t: 'For you', d: 'How much we think you will like it' },
    { v: regScore(p), t: 'Regulars', d: p.mine ? 'No regulars yet' : 'People who keep coming back' },
    { v: p.avg, t: 'Community', d: p.n ? `${p.n + (mine != null ? 1 : 0)} rankings` : 'No rankings yet' },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Screen flush>
        <Art place={p} style={{ height: 190 + insets.top, borderRadius: 0 }} />
        <View style={{ padding: 18 }}>
          <Text style={st.h1}>{p.name}</Text>
          {p.tags.length ? <Text style={{ color: C.accent, fontWeight: '700', fontSize: 13, marginTop: 8 }}>{p.tags.join(' · ')}</Text> : null}
          <Text style={[st.body, { color: C.ink2, marginTop: 6 }]}>{p.cost} · {TYPES[p.type].one} · {p.hood}{p.mine ? ' · added by you' : ''}</Text>
          <Text style={[st.body, { marginTop: 10 }]}>{p.blurb}</Text>
          <ChipRow style={{ marginTop: 14 }}>
            <Chip icon="navigate-outline" label="Directions" onPress={directions} />
            <Chip icon="walk-outline" label={`${p.walk} min walk`} />
            <Chip label={hoursText(p)} />
            <Chip label={p.stay} />
          </ChipRow>

          <View style={[st.white, { marginTop: 18 }]}>
            <View style={st.between}>
              <Live text="Right now" />
              <Text style={st.small}>{v.mine ? 'includes your report' : v.none ? 'no reports yet' : `${v.n} reports in the last hour`}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 10 }}>
              <Text style={{ fontSize: 34, fontWeight: '800', color: C.ink, lineHeight: 38, fontVariant: ['tabular-nums'] }}>{hereCount(p)}</Text>
              <Text style={[st.body, { color: C.ink2, flex: 1, paddingBottom: 4 }]}>{here ? 'here, including you' : 'people here'} · {chatCount(p)} open to chat</Text>
            </View>
            {v.none
              ? <Text style={[st.small, { marginTop: 10 }]}>Nobody has said how it is yet. If you are there, be the first.</Text>
              : <ChipWrap style={{ marginTop: 12 }}><Chip label={v.mood} /><Chip label={v.seats} /><Chip label={v.talk} />{v.doing && v.doing !== 'Just hanging out' ? <Chip icon="sparkles-outline" label={v.doing} /> : null}</ChipWrap>}
            {here
              ? <Btn kind="on" icon="checkmark" label="You're here · Leave" onPress={A.leave} style={{ marginTop: 14 }} />
              : <Btn icon="location-outline" label="I'm here" onPress={() => A.checkinSheet(id)} style={{ marginTop: 14 }} />}
            {here ? <Text style={[st.small, { marginTop: 6, textAlign: 'center' }]}>Checked in {ago(S.checkin.at)}{S.checkin.open ? ' · open to chat' : ''}</Text> : null}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Btn kind="ghost" label="How is it?" onPress={() => A.reportSheet(id)} style={{ flex: 1, paddingHorizontal: 8 }} />
              {!here ? <Btn kind="ghost" icon={going ? 'checkmark' : undefined} label={going ? 'Going today' : 'Going later'} onPress={() => A.going(id)} style={{ flex: 1, paddingHorizontal: 8 }} /> : null}
            </View>
            <Text style={[st.small, { marginTop: 10 }]}>{goingCount(p)} planning to come today. People are counted, never named.</Text>
          </View>

          <H2>Scores</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {scores.map((b) => {
              const body = (<><Score v={b.v} /><View style={{ flex: 1 }}><Text style={{ fontSize: 14, fontWeight: '700', color: C.ink }}>{b.t}</Text><Text style={{ fontSize: 12, lineHeight: 15, color: C.ink2 }}>{b.d}</Text></View></>);
              const style = { width: '48%', flexGrow: 1, backgroundColor: C.card, borderRadius: R.sm, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 };
              return b.onPress ? <Tap key={b.t} style={style} onPress={b.onPress}>{body}</Tap> : <View key={b.t} style={style}>{body}</View>;
            })}
          </View>
          {!p.mine ? (
            <Stat3 style={{ marginTop: 8 }} items={[
              [(p.been + (mine != null ? 1 : 0)).toLocaleString(), 'people have been'],
              [Math.round(p.been * 0.31), 'regulars'],
              [Math.round(p.been * 0.18) + (saved ? 1 : 0), 'want to go'],
            ]} />
          ) : null}

          <Tap style={[st.card, st.row, { marginTop: 8, paddingVertical: 14 }]} onPress={() => A.listSheet(id)}>
            <Icon name="albums-outline" />
            <View style={{ flex: 1 }}>
              <Text style={st.b}>{inLists.length ? 'In your collections' : 'Add to a collection'}</Text>
              <Text style={st.small} numberOfLines={1}>{inLists.length ? inLists.map((l) => l.name).join(', ') : 'Private lists, like "rainy days" or "study spots"'}</Text>
            </View>
            <Icon name="chevron-forward" size={18} color={C.ink2} />
          </Tap>

          {mine != null ? (
            <>
              <H2 action="Rank again" onAction={() => A.rank(id)}>Your notes</H2>
              <View style={st.card}>
                {myLabels.length ? <ChipWrap style={{ marginBottom: 10 }}>{myLabels.map((l) => <Chip key={l} label={l} />)}</ChipWrap> : null}
                {myNote ? <Text style={st.body}>{myNote}</Text> : <Text style={st.small}>No private note. Rank again to add one.</Text>}
                <View style={[st.row6, { marginTop: 8 }]}><Icon name="lock-closed-outline" size={13} color={C.ink2} /><Text style={st.small}>Notes stay private.</Text></View>
                <Tap onPress={confirmUnrank} style={{ minHeight: 44, justifyContent: 'center', marginTop: 4 }}><Text style={{ color: C.bad, fontWeight: '700' }}>Remove from Been</Text></Tap>
              </View>
            </>
          ) : null}

          <H2>Say hello</H2>
          <View style={{ backgroundColor: C.accentSoft, borderRadius: R.lg, padding: 16 }}>
            <Text style={st.b}>Conversation starter</Text>
            <Text style={[st.body, { marginTop: 4 }]}>{start.text}</Text>
            <Text style={[st.small, { marginTop: 4 }]}>{start.why}</Text>
            <Text style={[st.small, { marginTop: 8 }]}>{chatCount(p) === 1 ? '1 person here marked themselves' : `${chatCount(p)} people here marked themselves`} open to chat.</Text>
          </View>

          {p.n ? (
            <>
              <H2>Rankings breakdown</H2>
              <View style={st.card}><Bars values={hist} label={`Most rankings are near ${fmt(p.avg)}`} /><Axis labels={['0', '5', '10']} /></View>
            </>
          ) : null}
          {!p.mine ? (
            <>
              <H2>When it is busy</H2>
              <View style={st.card}><Bars values={busy} dim={(i) => 8 + i === nowH} label={`Usually busiest around ${peak}`} /><Axis labels={['8am', 'noon', '4pm', '8pm', '11pm']} /></View>
            </>
          ) : null}

          <H2 action={mine != null ? (myTip ? 'Edit your tip' : 'Add a tip') : null} onAction={() => A.rank(id)}>What people say</H2>
          {myTip ? (
            <View style={[st.line, { paddingVertical: 14 }]}>
              <View style={st.row}>
                <View style={[st.anon, { backgroundColor: C.accentSoft }]}><Icon name="person-outline" size={20} color={C.accent} /></View>
                <View style={{ flex: 1 }}><Text style={st.b}>Your tip</Text><Text style={st.small}>Others see it unsigned, as "A visitor"</Text></View>
                <Score v={mine} />
              </View>
              <Text style={[st.body, { marginTop: 8 }]}>{myTip}</Text>
            </View>
          ) : null}
          {reviews.map((r, i) => (
            <View key={i} style={[st.line, { paddingVertical: 14 }]}>
              <View style={st.row}>
                <View style={st.anon}><Icon name="person-outline" size={20} color={C.ink2} /></View>
                <View style={{ flex: 1 }}><Text style={st.b}>{r.who}</Text><Text style={st.small}>{r.visits} visit{r.visits > 1 ? 's' : ''} · {r.when}</Text></View>
                <Score v={r.score} />
              </View>
              <Text style={[st.body, { marginTop: 8 }]}>{r.text}</Text>
            </View>
          ))}
          {!reviews.length && !myTip ? <View style={st.card}><Text style={st.small}>No tips yet. Rank this place to leave the first one.</Text></View> : null}

          {p.mine ? <Btn kind="ghost" icon="trash-outline" label="Delete this place" onPress={confirmDelete} style={{ marginTop: 28 }} /> : null}
        </View>
      </Screen>

      <View style={{ position: 'absolute', top: insets.top + 6, left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' }} pointerEvents="box-none">
        <Tap style={st.iconbtn} onPress={A.back} label="Back"><Icon name="chevron-back" /></Tap>
        <View style={st.row}>
          <Tap style={st.iconbtn} onPress={share} label="Share this place"><Icon name="share-outline" /></Tap>
          <Tap style={st.iconbtn} onPress={() => A.want(id)} label={saved ? 'Remove from Want to go' : 'Save to Want to go'} state={{ selected: saved }}>
            <Icon name={saved ? 'bookmark' : 'bookmark-outline'} color={saved ? C.accent : C.ink} />
          </Tap>
          <Tap style={st.iconbtn} onPress={() => A.rank(id)} label={mine != null ? 'Rank again' : 'Add to Been and rank'}>
            <Icon name={mine != null ? 'checkmark' : 'add'} color={mine != null ? C.accent : C.ink} />
          </Tap>
        </View>
      </View>
    </View>
  );
}
