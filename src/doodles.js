/* Hand-drawn bottom bar icons, in the style of the brand kit's ink doodles:
   one wobbly black line, ends that overshoot, nothing perfectly closed.
   Swap the paths for the team's own drawings when they're ready. */
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C } from './theme';

const PATHS = {
  home: ['M3.6 16.4 C7.5 12.5 11.8 8.8 16.2 4.7 C20.5 8.3 24.4 11.8 28.6 15.9', 'M7.5 13.2 C7.1 17.9 7.3 22.7 7.8 27.2 C13.2 27.7 19.2 26.9 24.6 27.4 C25 22.6 24.4 18.1 24.8 12.9', 'M13.1 27.3 C12.9 24 13 21.3 13.5 19.1 C15.3 18.5 17.4 18.6 18.9 19.2 C19.3 21.9 19 24.7 19.1 27.2', 'M21.3 9.1 C21.2 7.5 21.3 6.2 21.5 5.1 C22.6 4.9 23.7 5 24.5 5.2 C24.7 7.3 24.5 9.7 24.6 11.9'],
  lists: ['M8.4 5.9 C13.5 4.7 19.2 5.4 24.8 4.9 C25.6 11.9 24.8 19.7 25.3 26.9 C19.7 27.5 13.5 26.7 7.9 27.3 C7.3 20.2 8.5 12.7 8.2 5.4', 'M5.2 9.5 C6.8 8.5 9 8.7 10.4 9.7', 'M5.1 14.5 C6.8 13.5 8.9 13.7 10.5 14.7', 'M5.2 19.5 C6.7 18.5 9 18.7 10.4 19.7', 'M5.1 24.3 C6.8 23.4 8.9 23.5 10.5 24.5', 'M14.1 11.4 C16.7 10.7 19.3 11.2 21.6 10.8', 'M14 16.3 C16.5 15.7 18.7 16.1 21.2 15.8', 'M14.2 21.1 C15.9 20.7 17.6 20.9 19.2 20.7'],
  map: ['M16.2 25.9 C12.1 20.7 8 16.9 8.5 12.2 C8.9 7.6 12.2 4.6 16.4 4.9 C20.7 5.2 23.8 8.4 23.4 13 C23.1 17.3 19.7 21.2 15.8 26.2', 'M16.2 9.2 C18.3 9.3 19.7 10.8 19.5 12.9 C19.3 14.7 17.8 16 15.8 15.8 C14 15.7 12.7 14.2 12.9 12.3 C13 10.5 14.3 9.1 16.5 9.3', 'M10.4 26.2 C12.2 28.1 19.8 28.3 21.9 26.5 C22.7 25.3 21 24.5 19.5 24.3'],
  you: ['M16.4 4.7 C19.3 4.5 21.5 6.8 21.3 9.9 C21.1 12.9 18.8 15 15.8 14.7 C12.9 14.5 10.9 12.2 11.2 9.3 C11.4 6.8 13.4 5 16.8 4.9', 'M5.9 27.4 C6.1 22.1 10.3 18.8 16.2 19 C21.9 19.2 25.6 22.3 26.3 27.3'],
};

export function Doodle({ k, on }) {
  return (
    <View style={{ width: 46, height: 36, alignItems: 'center', justifyContent: 'center' }}>
      {on ? <View style={{ position: 'absolute', width: 44, height: 32, borderRadius: 16, backgroundColor: '#E9CB32', transform: [{ rotate: '-8deg' }] }} /> : null}
      {/* zIndex keeps the drawing above the highlight on web. */}
      <View style={{ zIndex: 1 }}>
        <Svg viewBox="0 0 32 32" width={34} height={34} fill="none" stroke={on ? C.ink : C.ink2} strokeWidth={on ? 2.3 : 2} strokeLinecap="round" strokeLinejoin="round">
          {PATHS[k].map((d, i) => <Path key={i} d={d} />)}
        </Svg>
      </View>
    </View>
  );
}

/* The centre "add" button: an uneven filled blob, a loose ink ring around it, and a hand-drawn plus. */
export function DoodlePlus() {
  return (
    <Svg viewBox="0 0 46 46" width={52} height={52} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M23 4.2 C33 3.6 41.7 11 41.9 22 C42.2 33.1 34 41.8 23.4 41.9 C12.4 42 4.2 34.3 4.1 23.2 C4 12.6 12.2 4.8 23 4.2 Z" fill={C.accent} />
      <Path d="M24.4 1.8 C35.9 2.5 44.5 11.7 44 23.6 C43.6 35.2 34.3 44.3 22.4 43.9 C10.8 43.5 1.8 34.4 2.2 22.4 C2.6 11.1 11.5 2.1 23.3 1.6" stroke={C.ink} strokeWidth={1.6} />
      <Path d="M23.3 13.2 C22.8 19.3 23.2 26.8 23.5 33" stroke={C.accentInk} strokeWidth={3.2} />
      <Path d="M13 23.5 C19.5 22.8 27 23.3 33.2 22.8" stroke={C.accentInk} strokeWidth={3.2} />
    </Svg>
  );
}
