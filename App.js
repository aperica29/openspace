import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { useFonts } from 'expo-font';
import Animated, { FadeInUp, FadeOutUp, SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { DUR, EASE_OUT, EASE_SHEET } from './src/motion';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from './src/theme';
import { A, S, U, load, useStore } from './src/store';
import { Home, Lists, MapScreen, Place, Search, You } from './src/screens';
import { AddPlace, Collection, History, Recap, Settings, Updates } from './src/more';
import { Onboarding } from './src/onboarding';
import { Sheets } from './src/sheets';
import { Icon, Tap } from './src/ui';
import { FONTS, Text } from './src/text';
import { Doodle, DoodlePlus } from './src/doodles';

const TABS = [
  ['home', 'Home'],
  ['lists', 'Lists'],
  ['search', 'Search'],
  ['map', 'Map'],
  ['you', 'You'],
];
const ROUTES = { settings: Settings, add: AddPlace, history: History, recap: Recap, updates: Updates };
function Route({ route }) {
  if (!route.startsWith('@')) return <Place id={route} />;
  const name = route.slice(1);
  if (name.startsWith('list:')) return <Collection id={name.slice(5)} />;
  const Comp = ROUTES[name];
  return Comp ? <Comp /> : null;
}
const SCREENS = { home: Home, lists: Lists, search: Search, map: MapScreen, you: You };

function TabBar() {
  const insets = useSafeAreaInsets();
  const inPlace = U.stack.length > 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 8), paddingHorizontal: 6 }}>
      {TABS.map(([k, label]) => {
        const on = U.tab === k && !inPlace;
        if (k === 'search') {
          return (
            <Tap key={k} role="tab" state={{ selected: on }} label="Search and add" onPress={() => A.tab(k)} style={{ flex: 1, alignItems: 'center' }}>
              <DoodlePlus />
            </Tap>
          );
        }
        return (
          <Tap key={k} role="tab" state={{ selected: on }} onPress={() => A.tab(k)} style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 6, minHeight: 48 }}>
            <Doodle k={k} on={on} />
            <Text style={{ fontSize: 11, color: on ? C.ink : C.ink2, fontWeight: on ? '700' : '400' }}>{label}</Text>
          </Tap>
        );
      })}
    </View>
  );
}

function Toast() {
  const insets = useSafeAreaInsets();
  const t = U.toast;
  useEffect(() => {
    if (!t) return;
    const timer = setTimeout(() => A.clearToast(t.n), 2200);
    return () => clearTimeout(timer);
  }, [t && t.n]);
  if (!t) return null;
  return (
    <Animated.View key={t.n} pointerEvents="none" accessibilityLiveRegion="polite"
      entering={FadeInUp.duration(DUR.enter).easing(EASE_OUT)} exiting={FadeOutUp.duration(DUR.state)}
      style={{ position: 'absolute', left: 16, right: 16, top: insets.top + 6, backgroundColor: C.ink, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16 }}>
      <Text style={{ color: C.bg, fontWeight: '700', fontSize: 14 }}>{t.msg}</Text>
    </Animated.View>
  );
}

function Shell() {
  useStore();
  useEffect(() => { load(); }, []);
  if (!U.ready) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  if (!S.onboarded) return <><Onboarding /><StatusBar style="dark" /></>;
  const Tab = SCREENS[U.tab];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>
        {/* The tab stays mounted under a place page so its scroll position survives going back. */}
        <Tab key={U.tab} />
        {/* Each pushed screen slides in from the right and back out, like an iOS push. Screens below stay mounted. */}
        {U.stack.map((route, i) => (
          <Animated.View key={i + ':' + route} entering={SlideInRight.duration(DUR.screen).easing(EASE_SHEET)} exiting={SlideOutRight.duration(DUR.enter).easing(EASE_OUT)}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: C.bg }}>
            <Route route={route} />
          </Animated.View>
        ))}
      </View>
      <TabBar />
      <Sheets />
      <Toast />
      <StatusBar style="dark" />
    </View>
  );
}

export default function App() {
  // Hold the first frame until the brand fonts are in, so text never flashes in a system font.
  const [fontsReady, fontsError] = useFonts(FONTS);
  if (!fontsReady && !fontsError) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return (
    <SafeAreaProvider>
      {/* In a desktop browser the app sits in a phone-width column instead of stretching. */}
      {Platform.OS === 'web' ? (
        <View style={{ flex: 1, backgroundColor: C.card, alignItems: 'center' }}>
          <View style={{ flex: 1, width: '100%', maxWidth: 430, overflow: 'hidden' }}><Shell /></View>
        </View>
      ) : <Shell />}
    </SafeAreaProvider>
  );
}
