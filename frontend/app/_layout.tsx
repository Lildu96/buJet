import { Stack } from "expo-router";
import { useFonts, Geom_600SemiBold } from '@expo-google-fonts/geom';
import { Platform } from "react-native";

import { AuthProvider, useAuth } from "@/auth/AuthContext";

function AppStack() {
    const { accessToken, isLoading } = useAuth();

    let canAccessBudget = true;

    if (Platform.OS === "android") {
        canAccessBudget = !isLoading && accessToken !== null;
    }

    return (
        <Stack screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            animationDuration: 300
        }}>
            <Stack.Screen name="index" />

            <Stack.Protected guard={canAccessBudget} redirectTo="index">
                <Stack.Screen name="income" />
                <Stack.Screen name="add-expense" />
                <Stack.Screen name="overview" />
            </Stack.Protected>
        </Stack>
    );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Geom_600SemiBold
})
  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <AppStack/>
    </AuthProvider>
  );
}


