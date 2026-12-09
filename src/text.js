/* Brand type. Every Text in the app comes through here so the fonts are set in one place.
   Big headings use a fat rounded display face; everything else is monospace, as in the brand kit.
   Stand-ins until the team supplies the font files: Bagel Fat One for Piegraf, JetBrains Mono for the kit's mono. */
import * as React from 'react';
import { StyleSheet, Text as RNText, TextInput as RNTextInput } from 'react-native';

export const FONTS = {
  BagelFatOne_400Regular: require('@expo-google-fonts/bagel-fat-one/400Regular/BagelFatOne_400Regular.ttf'),
  JetBrainsMono_400Regular: require('@expo-google-fonts/jetbrains-mono/400Regular/JetBrainsMono_400Regular.ttf'),
  JetBrainsMono_500Medium: require('@expo-google-fonts/jetbrains-mono/500Medium/JetBrainsMono_500Medium.ttf'),
  JetBrainsMono_700Bold: require('@expo-google-fonts/jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf'),
  JetBrainsMono_800ExtraBold: require('@expo-google-fonts/jetbrains-mono/800ExtraBold/JetBrainsMono_800ExtraBold.ttf'),
};

// The display face only reads well large, so small bold labels stay in bold mono.
const face = (w, size) => (w >= 800 && size >= 17 ? 'BagelFatOne_400Regular' : w >= 800 ? 'JetBrainsMono_800ExtraBold' : w >= 700 ? 'JetBrainsMono_700Bold' : w >= 500 ? 'JetBrainsMono_500Medium' : 'JetBrainsMono_400Regular');
const weightOf = (v) => (v == null ? null : v === 'bold' ? 700 : v === 'normal' ? 400 : Number(v));

// Each weight is its own font file, so the weight is turned into a font name and then dropped.
// Leaving fontWeight on would make the system fake a second layer of bold on top.
const Nested = React.createContext(false);
export function Text({ style, ...props }) {
  const nested = React.useContext(Nested);
  const { fontWeight, ...rest } = StyleSheet.flatten(style) || {};
  const w = weightOf(fontWeight);
  // Text inside other Text with no weight of its own keeps its parent's font.
  const out = w == null && nested ? rest : { ...rest, fontFamily: face(w ?? 400, rest.fontSize || 14) };
  // Mono letters are wide: pull them in slightly so lines fit where the old body font did.
  if (!nested && rest.letterSpacing == null) out.letterSpacing = out.fontFamily === 'BagelFatOne_400Regular' ? 0 : -0.6;
  if (w >= 700 && !nested && rest.lineHeight == null) out.lineHeight = Math.round((rest.fontSize || 14) * 1.25);
  return <Nested.Provider value={true}><RNText {...props} style={out} /></Nested.Provider>;
}

export function TextInput({ style, ...props }) {
  return <RNTextInput {...props} style={[{ fontFamily: 'JetBrainsMono_400Regular', letterSpacing: -0.6 }, style]} />;
}
