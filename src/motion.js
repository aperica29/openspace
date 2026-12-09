/* Motion tokens and small animated pieces. All of it runs on the UI thread (Reanimated). */
import Animated, { Easing, cubicBezier, useReducedMotion } from 'react-native-reanimated';
import { View } from 'react-native';
import { C } from './theme';

/* Curves: strong ease-out for things entering, the iOS sheet curve for screens. */
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_SHEET = Easing.bezier(0.32, 0.72, 0, 1);
export const CSS_EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

export const DUR = { press: 120, state: 180, enter: 260, screen: 350 };

/* Something appearing once as a small reward: fades in while growing from 90%. Never from zero. */
const POP = {
  animationName: { from: { opacity: 0, transform: [{ scale: 0.9 }] }, to: { opacity: 1, transform: [{ scale: 1 }] } },
  animationDuration: 320,
  animationTimingFunction: CSS_EASE_OUT,
};
const FADE = { animationName: { from: { opacity: 0 }, to: { opacity: 1 } }, animationDuration: 200 };
export function Pop({ style, children }) {
  const reduced = useReducedMotion();
  return <Animated.View style={[style, reduced ? FADE : POP]}>{children}</Animated.View>;
}

/* A progress bar whose fill glides to its new width when the number changes. */
export function Fill({ value, color = C.good, height = 10, style, label }) {
  const pct = `${Math.max(0, Math.min(1, value)) * 100}%`;
  return (
    <View style={[{ height, borderRadius: height / 2, backgroundColor: C.line, overflow: 'hidden' }, style]} accessible={!!label} accessibilityLabel={label}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: pct, borderRadius: height / 2, backgroundColor: color, transitionProperty: 'width', transitionDuration: 400, transitionTimingFunction: CSS_EASE_OUT }} />
    </View>
  );
}

/* A block that eases between two colours, used for goal and step segments. */
export function Segment({ on, color = C.good, style }) {
  return <Animated.View style={[style, { backgroundColor: on ? color : C.line, transitionProperty: 'backgroundColor', transitionDuration: DUR.state }]} />;
}
