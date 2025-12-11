import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <PaperProvider>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.light.primary },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
          }}
        >
          <Stack.Screen
            name="(tabs)"
            options={{
              headerShown: false,
              // Apply global header styles if needed here, but usually setup per screen.
              // Since (tabs) hides header, we might want to check if there are other screens.
              // But user asked to "Ensure the header bar uses the Navy Blue color".
              headerStyle: { backgroundColor: Colors.light.primary },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
      </PaperProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
