import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { useFonts } from "expo-font";
import { Stack, router, useSegments } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "Poppins-Regular": Poppins_400Regular,
    "Poppins-Medium": Poppins_500Medium,
    "Poppins-SemiBold": Poppins_600SemiBold,
    "Poppins-Bold": Poppins_700Bold,
  });

  const segments = useSegments();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const checkAuthToken = async () => {
      try {
        const token = await SecureStore.getItemAsync("auth_token");
        setHasToken(Boolean(token));
      } catch (error) {
        console.log("Error checking auth token:", error);
        setHasToken(false);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuthToken();
  }, []);

  useEffect(() => {
    if (!fontsLoaded) return;

    const refreshAuthToken = async () => {
      try {
        const token = await SecureStore.getItemAsync("auth_token");
        setHasToken(Boolean(token));
      } catch (error) {
        console.log("Error refreshing auth token:", error);
        setHasToken(false);
      }
    };

    refreshAuthToken();
  }, [fontsLoaded, segments]);

  useEffect(() => {
    if (!fontsLoaded || checkingAuth) return;

    const currentRoute = segments[0];
    const isAuthScreen =
      currentRoute === "login" || currentRoute === "create-account";

    // Agar token maujood hai aur user login/signup screen par hai, to home bhej dein
    if (hasToken && isAuthScreen) {
      router.replace("/tabs/home");
    }
  }, [fontsLoaded, checkingAuth, hasToken, segments]);

  if (!fontsLoaded || checkingAuth) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
