// Web stand-in for the native map: a plain canvas with each pin placed by its coordinates.
import { createContext, useContext } from 'react';
import { Pressable, View } from 'react-native';

const Region = createContext(null);

export function MapView({ style, initialRegion, children }) {
  return (
    <View style={[style, { overflow: 'hidden' }]}>
      <Region.Provider value={initialRegion}>{children}</Region.Provider>
    </View>
  );
}

export function Marker({ coordinate, onPress, zIndex, accessibilityLabel, children }) {
  const r = useContext(Region);
  if (!r) return null;
  // Slightly tighter than the native region so the pins fill the canvas.
  const spanX = r.longitudeDelta * 0.96, spanY = r.latitudeDelta * 0.81;
  const left = 50 + ((coordinate.longitude - r.longitude) / spanX) * 100;
  const top = 50 - ((coordinate.latitude - r.latitude) / spanY) * 100;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={{ position: 'absolute', left: `${left}%`, top: `${top}%`, zIndex, transform: [{ translateX: '-50%' }, { translateY: '-50%' }] }}>
      {children}
    </Pressable>
  );
}
