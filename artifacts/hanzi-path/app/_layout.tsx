import React, { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ErrorFallback } from '@/components/ErrorFallback';
import { installCrashGuard, onCaughtCrash } from '@/components/crashGuard';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

// Install before any screen code runs so a stray callback error cannot close the app.
installCrashGuard();

// Prevent the splash screen from auto-hiding before asset loading is complete.
// The promise can reject if the native splash is already gone; that is harmless.
SplashScreen.preventAutoHideAsync().catch(() => {});

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0d0908' } }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [caught, setCaught] = useState<Error | null>(null);
  const [generation, setGeneration] = useState(0);

  useEffect(() => onCaughtCrash(setCaught), []);

  useEffect(() => {
    if (fontsLoaded || fontError || caught) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError, caught]);

  // Never hold the splash forever if a fatal error arrives before fonts settle.
  if (!fontsLoaded && !fontError && !caught) return null;

  return (
    <SafeAreaProvider>
      {caught
        ? <ErrorFallback error={caught} resetError={() => { setCaught(null); setGeneration(value => value + 1); }} />
        : <ErrorBoundary key={generation}>
            <RootLayoutNav />
          </ErrorBoundary>}
    </SafeAreaProvider>
  );
}
