import { useColorScheme } from "react-native";
import { LightTheme, DarkTheme, Theme } from "@/constants/theme";

export function useTheme(): { theme: Theme; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return { theme: isDark ? DarkTheme : LightTheme, isDark };
}
