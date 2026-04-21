import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { ClerkProvider, ClerkLoaded, useAuth } from "@clerk/clerk-expo";
import * as SecureStore from "expo-secure-store";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_900Black,
} from "@expo-google-fonts/inter";
import * as SplashScreen from "expo-splash-screen";
import { useModelStore } from "@/store/modelStore";
import { useDownloadStore } from "@/store/downloadStore";
import { autoLoadLastModel } from "@/lib/inference";
import "../global.css";

SplashScreen.preventAutoHideAsync();

const tokenCache = {
  async getToken(key: string) {
    return SecureStore.getItemAsync(key);
  },
  async saveToken(key: string, value: string) {
    return SecureStore.setItemAsync(key, value);
  },
};

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

function AuthGate() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const reconcileWithDisk = useModelStore((s) => s.reconcileWithDisk);
  const clearStale = useDownloadStore((s) => s.clearStale);

  useEffect(() => {
    clearStale();
    reconcileWithDisk().then(() => {
      // Auto-load last model after disk reconciliation confirms file exists
      autoLoadLastModel();
    });
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    const inAuth = segments[0] === "(auth)";
    const inApp = segments[0] === "(app)";
    if (isSignedIn && !inApp) router.replace("/(app)");
    if (!isSignedIn && !inAuth) router.replace("/(auth)/login");
  }, [isLoaded, isSignedIn, segments]);

  return null;
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <ClerkLoaded>
        <AuthGate />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(app)" />
        </Stack>
      </ClerkLoaded>
    </ClerkProvider>
  );
}
