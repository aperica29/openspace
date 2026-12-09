// Alert.alert does nothing in a browser, so the web build falls back to the browser's own confirm box.
import { Alert, Platform } from 'react-native';

export function confirm(title, message, buttons) {
  if (Platform.OS !== 'web') return Alert.alert(title, message, buttons);
  const action = buttons.find((b) => b.style !== 'cancel');
  if (window.confirm(`${title}\n\n${message}`) && action && action.onPress) action.onPress();
}
