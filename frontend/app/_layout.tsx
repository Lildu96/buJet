import { Stack } from "expo-router";
import { useFonts, Geom_600SemiBold } from '@expo-google-fonts/geom';

import { AuthProvider } from "@/auth/AuthContext";


export default function RootLayout() {
  const [loaded] = useFonts({
    Geom_600SemiBold
})
  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right", animationDuration: 300, }}/>;
    </AuthProvider>
  );
}


