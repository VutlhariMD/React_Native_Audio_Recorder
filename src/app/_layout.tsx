import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { NotesProvider } from '../NotesContext';
import { colors } from '../theme';

export default function RootLayout() {
  return (
    <NotesProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" />
        {/* No swipe-back while recording, so a recording can't be lost by accident */}
        <Stack.Screen name="record" options={{ gestureEnabled: false }} />
      </Stack>
    </NotesProvider>
  );
}