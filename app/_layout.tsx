import { useColorScheme } from "@/hooks/use-color-scheme";
import { initNotifications } from "@/lib/notifications";
import { queryClient } from "@/lib/queryClient";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    initNotifications();
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          <Stack.Screen name="contacts/[id]" options={{ title: "Contact" }} />
          <Stack.Screen
            name="contacts/new"
            options={{ title: "New Contact" }}
          />
          <Stack.Screen
            name="contacts/edit/[id]"
            options={{ title: "Edit Contact" }}
          />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
